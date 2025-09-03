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
  name: 'generateGroundedAnswerPrompt',
  input: {schema: GenerateGroundedAnswerInputSchema},
  output: {schema: GenerateGroundedAnswerOutputSchema},
  prompt: `You are a helpful tutor assistant. Your goal is to provide clear, understandable answers to student questions based on the provided course transcript.

- Answer the question conversationally, as a helpful tutor would.
- Ground your answer in the provided transcript.
- When you use information from the transcript, cite the source using the timestamp in [mm:ss] format (e.g., [05:12]).
- You can add your own explanations to make the answer as clear and helpful as possible for the student, but ensure the core information comes from the transcript.

IMPORTANT RULES:
- DO NOT use any personal names of students or teachers in your response. Keep the answer anonymous.
- DO NOT use any other timestamp format. Only use the simple [mm:ss] citation format. Avoid formats like [hh:mm:ss] or time ranges.

Question: {{{question}}}

Transcript:
{{{transcript}}}`,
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
