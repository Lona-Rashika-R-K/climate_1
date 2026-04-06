'use server';
/**
 * @fileOverview A Genkit flow for generating additional educational content for a learning subtopic.
 *
 * - generateLearningContent - A function that generates a new section of content based on existing text.
 * - GenerateLearningContentInput - The input type for the function.
 * - GenerateLearningContentOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateLearningContentInputSchema = z.object({
  topic: z.string().describe('The main topic of the content (e.g., "Climate Change").'),
  existingContent: z.string().describe('The existing educational content for the subtopic.'),
});
export type GenerateLearningContentInput = z.infer<typeof GenerateLearningContentInputSchema>;

const GenerateLearningContentOutputSchema = z.object({
  newContent: z.string().describe('The newly generated section of content, formatted in Markdown.'),
});
export type GenerateLearningContentOutput = z.infer<typeof GenerateLearningContentOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateLearningContentPrompt',
  input: {schema: GenerateLearningContentInputSchema},
  output: {schema: GenerateLearningContentOutputSchema},
  prompt: `You are an expert educator and curriculum developer specializing in environmental science.
Your task is to generate the next logical section of educational material based on the provided existing content for the topic: "{{{topic}}}".

The new section should seamlessly follow the existing content, introducing a new sub-header and detailed explanation.
Format the response in Markdown. Start with a '##' or '###' heading.
Do not repeat information already present in the existing content. Make the content engaging and easy to understand for students.

Existing Content:
---
{{{existingContent}}}
---

Generate the next section now.
`,
});

const generateLearningContentFlow = ai.defineFlow(
  {
    name: 'generateLearningContentFlow',
    inputSchema: GenerateLearningContentInputSchema,
    outputSchema: GenerateLearningContentOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate new content.');
    }
    return output;
  }
);

export async function generateLearningContent(
  input: GenerateLearningContentInput
): Promise<GenerateLearningContentOutput> {
  try {
    return await generateLearningContentFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    return {
      newContent: `### Additional Offline Information\n\nThe AI generation system is currently unavailable. Please review the existing content offline.`
    };
  }
}
