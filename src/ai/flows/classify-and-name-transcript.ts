'use server';
/**
 * @fileOverview This file defines a Genkit flow for classifying a transcript into an existing course
 * and generating a descriptive name for the session.
 *
 * @exports {
 *   classifyAndNameTranscript: (input: ClassifyAndNameTranscriptInput) => Promise<ClassifyAndNameTranscriptOutput>;
 *   ClassifyAndNameTranscriptInput: z.infer<typeof ClassifyAndNameTranscriptInputSchema>;
 *   ClassifyAndNameTranscriptOutput: z.infer<typeof ClassifyAndNameTranscriptOutputSchema>;
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CourseSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
});

export const ClassifyAndNameTranscriptInputSchema = z.object({
  transcript: z.string().describe('The full content of the transcript to classify.'),
  courses: z.array(CourseSchema).describe('The list of available courses to classify the transcript into.'),
});
export type ClassifyAndNameTranscriptInput = z.infer<typeof ClassifyAndNameTranscriptInputSchema>;


const ClassifyAndNameTranscriptOutputSchema = z.object({
  courseId: z.string().describe('The ID of the course that best matches the transcript content.'),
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
    prompt: `You are an intelligent administrative assistant for a tutoring service. Your task is to analyze a new transcript and determine which course it belongs to and give the session a name.

    Here are the available courses:
    {{#each courses}}
    - Course ID: {{id}}, Name: {{name}}, Description: {{description}}
    {{/each}}
    
    Here is the transcript content:
    ---
    {{{transcript}}}
    ---
    
    Please perform the following actions:
    1.  **Analyze the Transcript:** Read the transcript carefully to understand its main topics and keywords.
    2.  **Match to Course:** Compare the transcript's content to the provided list of courses and their descriptions. Choose the course that is the most relevant match.
    3.  **Generate Session Name:** Based on the transcript's content, create a concise and descriptive name for this specific session. For example, if the transcript discusses factoring polynomials, a good session name would be "Factoring Polynomials".
    
    Return your answer in the specified JSON format, providing the courseId of the best match and the generated sessionName.
    `,
});


const classifyAndNameTranscriptFlow = ai.defineFlow(
  {
    name: 'classifyAndNameTranscriptFlow',
    inputSchema: ClassifyAndNameTranscriptInputSchema,
    outputSchema: ClassifyAndNameTranscriptOutputSchema,
  },
  async input => {
    if (input.courses.length === 0) {
        throw new Error('Cannot classify transcript: No courses available.');
    }
    const {output} = await prompt(input);
    return output!;
  }
);
