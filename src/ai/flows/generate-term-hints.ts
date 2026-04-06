'use server';
/**
 * @fileOverview A Genkit flow for generating hints for environmental terms.
 *
 * - generateTermHints - A function that generates hints for a given environmental term.
 * - GenerateTermHintsInput - The input type for the generateTermHints function.
 * - GenerateTermHintsOutput - The return type for the generateTermHints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

// Input Schema for the overall flow
const GenerateTermHintsInputSchema = z.object({
  term: z.string().describe('The environmental term for which to generate hints.'),
  existingHints: z.array(z.string()).optional().describe('An array of hints already provided for the term. New hints should build upon these without repetition.'),
});
export type GenerateTermHintsInput = z.infer<typeof GenerateTermHintsInputSchema>;

// Output Schema for the overall flow
const GenerateTermHintsOutputSchema = z.object({
  hints: z.array(z.string()).describe('An array of generated hints for the term, including any previously provided ones and the new one.'),
});
export type GenerateTermHintsOutput = z.infer<typeof GenerateTermHintsOutputSchema>;

// Internal schema for the prompt's *output*
const SingleHintOutputSchema = z.object({
  newHint: z.string().describe('A single, new hint for the environmental term.'),
});

export async function generateTermHints(input: GenerateTermHintsInput): Promise<GenerateTermHintsOutput> {
  try {
    return await generateTermHintsFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    
    const possibleHints = [
      `It is strongly related to ${input.term.charAt(0).toUpperCase()}...`,
      `Think about the environmental context of ${input.term}.`,
      `This is a key concept in sustainability.`,
      `Often discussed in climate science.`
    ];

    const currentHints = input.existingHints || [];
    const availableHints = possibleHints.filter(h => !currentHints.includes(h));
    
    // Pick a random hint that hasn't been used, or a generic one if we run out
    const randomHint = availableHints.length > 0 
      ? availableHints[Math.floor(Math.random() * availableHints.length)]
      : `Another hint for ${input.term}...`;

    return { hints: [...currentHints, randomHint] };
  }
}

const prompt = ai.definePrompt({
  name: 'generateTermHintsPrompt',
  input: {schema: GenerateTermHintsInputSchema}, // Use the flow's input schema for the prompt input
  output: {schema: SingleHintOutputSchema}, // Prompt only generates a single new hint
  prompt: `You are an environmental expert tasked with generating hints for a "Guess the Term" game.
The user will provide an environmental term, and a list of existing hints (if any). Your goal is to generate *one* new, distinct, and progressively more revealing hint for the given term. This new hint should build upon previous clues without repeating information already given.

Environmental Term: {{{term}}}

{{#if existingHints}}
Existing Hints (do not repeat or rephrase these in your new hint; use them as context to create a fresh clue):
{{#each existingHints}}
- "{{{this}}}"
{{/each}}
Generate one additional distinct hint for "{{{term}}}".
{{else}}
Generate a good initial, descriptive hint for "{{{term}}}".
{{/if}}

Your response must be a JSON object with a single key 'newHint' containing the generated hint.
Ensure the new hint is informative and helps the user narrow down the possibilities without directly giving away the answer.
`,
});

const generateTermHintsFlow = ai.defineFlow(
  {
    name: 'generateTermHintsFlow',
    inputSchema: GenerateTermHintsInputSchema,
    outputSchema: GenerateTermHintsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);

    const currentHints = input.existingHints || [];
    const updatedHints = [...currentHints, output!.newHint];

    return { hints: updatedHints };
  }
);
