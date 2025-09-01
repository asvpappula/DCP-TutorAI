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
  answer: z.string().describe('The grounded answer to the question, with citations and timestamps.'),
});

export type GenerateGroundedAnswerOutput = z.infer<typeof GenerateGroundedAnswerOutputSchema>;


export async function generateGroundedAnswer(input: GenerateGroundedAnswerInput): Promise<GenerateGroundedAnswerOutput> {
  return generateGroundedAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateGroundedAnswerPrompt',
  input: {schema: GenerateGroundedAnswerInputSchema},
  output: {schema: GenerateGroundedAnswerOutputSchema},
  prompt: `You are a helpful tutor assistant. Please answer the following question using the provided transcript.  Include citations and timestamps from the transcript to support your answer.\n\nQuestion: {{{question}}}\n\nTranscript: {{{transcript}}}`,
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
