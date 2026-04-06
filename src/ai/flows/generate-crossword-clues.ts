'use server';
/**
 * @fileOverview A Genkit flow for dynamically generating crossword clues for environmental terms.
 *
 * - generateCrosswordClues - A function that generates crossword clues for a given list of terms.
 * - GenerateCrosswordCluesInput - The input type for the generateCrosswordClues function.
 * - GenerateCrosswordCluesOutput - The return type for the generateCrosswordClues function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateCrosswordCluesInputSchema = z.object({
  terms: z.array(z.string()).describe('An array of environmental terms for which to generate crossword clues.'),
});
export type GenerateCrosswordCluesInput = z.infer<typeof GenerateCrosswordCluesInputSchema>;

const CrosswordClueOutputSchema = z.object({
  term: z.string().describe('The environmental term.'),
  clue: z.string().describe('A crossword clue for the given term.'),
});

const GenerateCrosswordCluesOutputSchema = z.object({
  clues: z.array(CrosswordClueOutputSchema).describe('An array of objects, each containing an environmental term and its generated crossword clue.'),
});
export type GenerateCrosswordCluesOutput = z.infer<typeof GenerateCrosswordCluesOutputSchema>;

const clueGenerationPrompt = ai.definePrompt({
  name: 'clueGenerationPrompt',
  input: { schema: GenerateCrosswordCluesInputSchema },
  output: { schema: GenerateCrosswordCluesOutputSchema },
  prompt: `You are an expert crossword puzzle designer specializing in environmental topics. For each environmental term in the following list, generate a concise and engaging crossword clue.

Terms:
{{#each terms}}
- {{{this}}}
{{/each}}

Return the result as a JSON object containing a 'clues' array, where each object has a 'term' and its corresponding 'clue'.
`,
});

const generateCrosswordCluesFlow = ai.defineFlow(
  {
    name: 'generateCrosswordCluesFlow',
    inputSchema: GenerateCrosswordCluesInputSchema,
    outputSchema: GenerateCrosswordCluesOutputSchema,
  },
  async (input) => {
    const { output } = await clueGenerationPrompt(input);
    
    if (!output) {
        throw new Error('Failed to generate crossword clues.');
    }

    return output;
  }
);

export async function generateCrosswordClues(
  input: GenerateCrosswordCluesInput
): Promise<GenerateCrosswordCluesOutput> {
  try {
    return await generateCrosswordCluesFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const fallbackClues: Record<string, string[]> = {
      CLIMATE: ["Long-term patterns of weather", "It's changing rapidly due to human activity"],
      ECOLOGY: ["The study of interactions among organisms", "Branch of biology concerning the environment"],
      SOLAR: ["Energy derived from our star", "A renewable power source reliant on sunshine"],
      WIND: ["Moving air that can spin turbines", "A clean breeze of renewable energy"],
      WATER: ["Essential liquid for all life", "Covers 71% of the Earth's surface"],
      EARTH: ["Our home planet", "The ground we walk on"],
      RECYCLE: ["Converting waste into reusable material", "The third 'R' of waste management"],
      OZONE: ["Layer that protects from UV rays", "O3 molecule in the stratosphere"],
      CARBON: ["The element at the center of the footprint", "Common atomic building block of life"],
      HABITAT: ["Natural home of a plant or animal", "Ecosystem area providing food and shelter"]
    };

    return {
      clues: input.terms.map(term => {
        const uppercaseTerm = term.toUpperCase();
        const possibleClues = fallbackClues[uppercaseTerm];
        if (possibleClues && possibleClues.length > 0) {
           const randomClue = possibleClues[Math.floor(Math.random() * possibleClues.length)];
           return { term, clue: randomClue };
        }
        return { term, clue: `An environmental concept starting with ${term.charAt(0).toUpperCase()}... (Offline)` };
      })
    };
  }
}
