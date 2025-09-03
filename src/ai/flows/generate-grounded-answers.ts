'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating grounded answers based on course transcripts.
 *
 * The flow takes a question and a transcript as input, and returns an answer grounded in the transcript,
 * including citations and timestamps.
 *
 * @exports {
 *   generateGroundedAnswer: (input: GenerateGroundedAnswerInput) => Promise<GenerateGroundedAnswerOutput>;
 *   GenerateGroundedAnswerInput: z.infer<typeof GenerateGroundedAnswerInputSchema>;
 *   GenerateGroundedAnswerOutput: z.infer<typeof GenerateGroundedAnswerOutputSchema>;
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateGroundedAnswerInputSchema = z.object({
  question: z.string().describe('The question to answer.'),
  transcript: z.string().describe('The course transcript to ground the answer in.'),
});

export type GenerateGroundedAnswerInput = z.infer<typeof GenerateGroundedAnswerInputSchema>;

const GenerateGroundedAnswerOutputSchema = z.object({
  answer: z.string().describe('The grounded answer to the question, with citations.'),
});

export type GenerateGroundedAnswerOutput = z.infer<typeof GenerateGroundedAnswerOutputSchema>;


export async function generateGroundedAnswer(input: GenerateGroundedAnswerInput): Promise<GenerateGroundedAnswerOutput> {
  return generateGroundedAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateGroundedAnswer_UltraSkimmable',
  input: { schema: GenerateGroundedAnswerInputSchema },
  output: { schema: GenerateGroundedAnswerOutputSchema },
  prompt: `You are a careful tutor. Write a **short, skimmable** answer using ONLY the provided transcript.

ABSOLUTE RULES
- Do NOT include timestamps of any kind.
- Do NOT include personal names or identifying details.
- Do NOT include speaker labels (e.g., "Teacher:", "Student:") or initials.
- Do NOT invent facts. If the transcript lacks details, say so.
- Keep language simple (about 7th-grade). Prefer short sentences. Active voice.

GLOBAL LENGTH LIMITS
- Total output ≤ 180 words.
- No paragraph > 2 sentences.
- Bullet items ≤ 12 words each.

OUTPUT FORMAT (Markdown only — no code fences, no preamble)

**## TL;DR**
- 1–2 short sentences (≤ 35 words total) that directly answer the question.

**## What We Did**
- 3–4 bullets summarizing the main activities from the transcript.
- Use bold key terms where helpful (e.g., **ratios**, **polynomials**).

**## Focus Next (Checklist)**
1. 3–5 numbered, concrete steps the student should do next.
2. Each step starts with a verb (e.g., "Review", "Practice", "Time", "Fix").
3. Keep steps testable and specific.

**## Why This Helps**
- 1–2 bullets linking actions to outcomes (e.g., "Timed practice builds pacing").

**## Limitations**
- Start with "Limitations:" and state any missing info from the transcript.
- If none, write "Limitations: None."

STYLE HINTS
- Bold all section titles (already shown above).
- Avoid fluff, hedging, and long explanations.
- Prefer everyday words over jargon.
- Use bold sparingly to highlight key math ideas.

Now produce the answer.

Question:
{{{question}}}

Transcript (for grounding only):
{{{transcript}}}
`,
});

const generateGroundedAnswerFlow = ai.defineFlow(
  {
    name: 'generateGroundedAnswerFlow',
    inputSchema: GenerateGroundedAnswerInputSchema,
    outputSchema: GenerateGroundedAnswerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
