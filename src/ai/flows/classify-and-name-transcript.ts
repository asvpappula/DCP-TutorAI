'use server';
/**
 * @fileOverview Genkit flow to classify a transcript into an existing course
 * or propose a new course, and generate a clean session name.
 *
 * Hardening included:
 * - Union output schema (existing course OR new course)
 * - Valid ID check against provided courses
 * - Clean, length-limited session titles
 * - Confidence + rationale for traceability
 * - Strict prompt requiring JSON-only output
 * - Retry with exponential backoff + jitter
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

/* ---------- Input Schemas ---------- */

const CourseSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
});

const ClassifyAndNameTranscriptInputSchema = z.object({
  transcript: z.string().describe('The full content of the transcript to classify.'),
  courses: z.array(CourseSchema).describe('The list of available courses to classify the transcript into.'),
});
export type ClassifyAndNameTranscriptInput = z.infer<typeof ClassifyAndNameTranscriptInputSchema>;

/* ---------- Output Schemas (Union) ---------- */

const ConfidenceEnum = z.enum(['high', 'medium', 'low']);

const ExistingCourseChoice = z.object({
  courseId: z.string().describe('ID of an existing course chosen from the provided list.'),
  sessionName: z.string().describe('Concise, descriptive session name (≤80 chars, Title Case).'),
  // For union exclusivity: these must be absent/undefined if using existing course
  newCourseName: z.undefined().optional(),
  newCourseDescription: z.undefined().optional(),
  rationale: z.string().optional().describe('Brief reason for the choice (≤40 words).'),
  confidence: ConfidenceEnum.optional(),
});

const NewCourseChoice = z.object({
  courseId: z.null().describe('Null when no existing course fits and a new course is proposed.'),
  newCourseName: z.string().describe('Concise, general course name (e.g., "SAT Math").'),
  newCourseDescription: z.string().describe('One-sentence description (≤140 chars).'),
  sessionName: z.string().describe('Concise, descriptive session name (≤80 chars, Title Case).'),
  rationale: z.string().optional().describe('Brief reason for the choice (≤40 words).'),
  confidence: ConfidenceEnum.optional(),
});

const ClassifyAndNameTranscriptOutputSchema = z.union([ExistingCourseChoice, NewCourseChoice]);
export type ClassifyAndNameTranscriptOutput = z.infer<typeof ClassifyAndNameTranscriptOutputSchema>;

/* ---------- Public API ---------- */

export async function classifyAndNameTranscript(
  input: ClassifyAndNameTranscriptInput
): Promise<ClassifyAndNameTranscriptOutput> {
  return classifyAndNameTranscriptFlow(input);
}

/* ---------- Prompt ---------- */

const prompt = ai.definePrompt({
  name: 'classifyAndNameTranscriptPrompt_v2',
  input: { schema: ClassifyAndNameTranscriptInputSchema },
  output: { schema: ClassifyAndNameTranscriptOutputSchema },
  prompt: `You are an administrative assistant. Classify ONE transcript into an existing course OR propose a new course.

OUTPUT FORMAT
- Output ONLY valid JSON that matches the schema. No prose, no Markdown, no comments.
- If selecting an existing course: 
  { "courseId": "<one of the IDs below>", "sessionName": "<title>", "rationale": "<≤40 words>", "confidence": "high|medium|low" }
- If proposing a new course:
  { "courseId": null, "newCourseName": "<name>", "newCourseDescription": "<one-sentence>", "sessionName": "<title>", "rationale": "<≤40 words>", "confidence": "high|medium|low" }

AVAILABLE COURSES:
{{#each courses}}
- {{id}} | {{name}} — {{description}}
{{/each}}

CONSTRAINTS
- courseId MUST be exactly one of the IDs listed above or null.
- sessionName: ≤ 80 chars, Title Case, no quotes, no angle brackets, no colons; concise and specific.
- If proposing a new course:
  - newCourseName: concise, general domain (e.g., "SAT Math"), not a single lecture/topic.
  - newCourseDescription: ≤ 140 chars, plain English.
- Prefer matching on subject/focus, not incidental words.
- If multiple courses could fit, choose the single BEST match.

RETURN FIELDS
- rationale: brief explanation (≤ 40 words).
- confidence: "high" | "medium" | "low".

TRANSCRIPT
---
{{{transcript}}}
---`,
});

/* ---------- Flow with Validation & Hardening ---------- */

const classifyAndNameTranscriptFlow = ai.defineFlow(
  {
    name: 'classifyAndNameTranscriptFlow_v2',
    inputSchema: ClassifyAndNameTranscriptInputSchema,
    outputSchema: ClassifyAndNameTranscriptOutputSchema,
  },
  async (input) => {
    const maxRetries = 3;
    let attempt = 0;

    // Helpers
    const validIds = new Set(input.courses.map((c) => c.id));

    function isUnionValid(o: any) {
      const existingOk =
        typeof o.courseId === 'string' &&
        validIds.has(o.courseId) &&
        typeof o.sessionName === 'string' &&
        o.newCourseName === undefined &&
        o.newCourseDescription === undefined;

      const newOk =
        o.courseId === null &&
        typeof o.newCourseName === 'string' &&
        typeof o.newCourseDescription === 'string' &&
        typeof o.sessionName === 'string';

      return existingOk || newOk;
    }

    function cleanSessionName(s: string) {
      const trimmed = (s || 'Session').trim();
      const sanitized = trimmed
        .replace(/["<>]/g, '')
        .replace(/:/g, ' - ')
        .replace(/\s+/g, ' ')
        .slice(0, 80);
      // Simple Title Case
      return sanitized.replace(/\b\w+\b/g, (w) => w[0] ? w[0].toUpperCase() + w.slice(1) : w);
    }

    while (attempt < maxRetries) {
      try {
        const { output } = await prompt(input);
        if (!output) throw new Error('Empty AI output');

        // Normalize & validate
        const normalized: any = { ...output };
        normalized.sessionName = cleanSessionName(normalized.sessionName);

        // Guard against hallucinated IDs: if courseId is a string but not in valid set, force null (new course path)
        if (typeof normalized.courseId === 'string' && !validIds.has(normalized.courseId)) {
          normalized.courseId = null;
        }

        // Enforce union validity
        if (!isUnionValid(normalized)) {
          throw new Error('AI output violates union constraints');
        }

        // Optional: trim rationale/description lengths
        if (typeof normalized.rationale === 'string') {
          normalized.rationale = normalized.rationale.trim().slice(0, 280); // ~40 words
        }
        if (typeof normalized.newCourseDescription === 'string') {
          normalized.newCourseDescription = normalized.newCourseDescription.trim().slice(0, 140);
        }

        // Optional: default confidence
        if (!normalized.confidence) normalized.confidence = 'medium';

        return normalized as ClassifyAndNameTranscriptOutput;
      } catch (err: any) {
        attempt++;
        const msg = typeof err?.message === 'string' ? err.message : String(err);
        const retryable = /(?:429|503|timeout|rate|AI output violates|Empty AI output)/i.test(msg);
        if (retryable && attempt < maxRetries) {
          const backoffMs = attempt * 2000 + Math.floor(Math.random() * 400); // jitter
          console.warn(`classifyAndNameTranscript retry ${attempt}/${maxRetries} in ${backoffMs}ms — ${msg}`);
          await new Promise((r) => setTimeout(r, backoffMs));
          continue;
        }
        throw err;
      }
    }

    throw new Error('Failed to process transcript after multiple retries.');
  }
);
