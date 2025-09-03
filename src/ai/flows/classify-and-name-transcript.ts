
'use server';
/**
 * @fileOverview This file defines a Genkit flow for classifying a transcript into an existing course
 * or creating a new one, and generating a descriptive name for the session.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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


const ClassifyAndNameTranscriptOutputSchema = z.object({
  courseId: z.string().nullable().describe('The ID of the course that best matches the transcript content. If no suitable course is found, this will be null.'),
  newCourseName: z.string().optional().describe('The suggested name for a new course if no existing course is a good match.'),
  newCourseDescription: z.string().optional().describe('A brief description for the new course.'),
  sessionName: z.string().describe('A short, descriptive name for the session based on the transcript content (e.g., "Lecture on Kinematics").'),
});
export type ClassifyAndNameTranscriptOutput = z.infer<typeof ClassifyAndNameTranscriptOutputSchema>;


export async function classifyAndNameTranscript(input: ClassifyAndNameTranscriptInput): Promise<ClassifyAndNameTranscriptOutput> {
    return classifyAndNameTranscriptFlow(input);
}


const prompt = ai.definePrompt({
    name: 'classifyAndNameTranscriptPrompt',
    input: { schema: ClassifyAndNameTranscriptInputSchema },
    output: { schema: ClassifyAndNameTranscriptOutputSchema },
    prompt: `You are an intelligent administrative assistant for a tutoring service. Your task is to analyze a new transcript and determine which course it belongs to. If no suitable course exists, you will suggest creating a new one.

    Here are the available courses:
    {{#each courses}}
    - Course ID: {{id}}, Name: {{name}}, Description: {{description}}
    {{/each}}
    
    Here is the transcript content:
    ---
    {{{transcript}}}
    ---
    
    Please perform the following actions:
    1.  **Analyze the Transcript:** Read the transcript carefully to understand its main topics and keywords (e.g., "Trigonometry", "Quadratic Equations", "US History").
    2.  **Match to Existing Course:** Compare the transcript's content to the provided list of courses. If the topics in the transcript are a strong match for an existing course's name and description, set the 'courseId' to the ID of that course.
    3.  **Propose a New Course:** If the transcript's topics are substantially different from all existing courses, you MUST propose a new course. Set 'courseId' to null and instead provide a 'newCourseName' and a concise 'newCourseDescription'. For example, if the transcript is about "The Civil War" and the only existing course is "Calculus I", you should propose a new course named "American History".
    4.  **Generate Session Name:** Regardless of the course decision, create a concise and descriptive name for this specific session based on its content. For example, if the transcript discusses factoring polynomials, a good session name would be "Factoring Polynomials".
    
    Return your answer in the specified JSON format. Your response must contain either a valid 'courseId' from the list OR a 'newCourseName' and 'newCourseDescription'.
    `,
});


const classifyAndNameTranscriptFlow = ai.defineFlow(
  {
    name: 'classifyAndNameTranscriptFlow',
    inputSchema: ClassifyAndNameTranscriptInputSchema,
    outputSchema: ClassifyAndNameTranscriptOutputSchema,
  },
  async (input) => {
    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const {output} = await prompt(input);
        
        // Validate that the output is logical
        if (output && (output.courseId || (output.newCourseName && output.newCourseDescription))) {
            return output;
        }
        
        // If logic is flawed, treat as a retryable error
        throw new Error("AI response did not follow instructions. Retrying.");

      } catch (error: any) {
        attempt++;
        const isRetryable = error.message.includes('503') || error.message.includes('AI response did not follow instructions');
        if (isRetryable && attempt < maxRetries) {
          console.log(`Attempt ${attempt} failed. Retrying in ${attempt * 2} seconds...`, error.message);
          await new Promise(resolve => setTimeout(resolve, attempt * 2000));
        } else {
          // For non-retryable errors or after the last retry, rethrow the error.
          throw error;
        }
      }
    }

    // This part should not be reachable if the loop logic is correct,
    // but returning a default or throwing an error is good practice.
    throw new Error('Failed to process transcript after multiple retries.');
  }
);
