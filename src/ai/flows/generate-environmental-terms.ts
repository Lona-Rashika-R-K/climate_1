'use server';
/**
 * @fileOverview A Genkit flow for dynamically generating a list of environmental terms for games.
 *
 * - generateEnvironmentalTerms - A function that generates a list of terms.
 * - GenerateEnvironmentalTermsInput - The input type for the function.
 * - GenerateEnvironmentalTermsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateEnvironmentalTermsInputSchema = z.object({
  count: z.number().int().min(1).max(10).default(6).describe('The number of terms to generate.'),
});
export type GenerateEnvironmentalTermsInput = z.infer<typeof GenerateEnvironmentalTermsInputSchema>;

const GenerateEnvironmentalTermsOutputSchema = z.object({
    terms: z.array(z.string().toUpperCase()).describe('An array of environmental terms, in uppercase.'),
});
export type GenerateEnvironmentalTermsOutput = z.infer<typeof GenerateEnvironmentalTermsOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateEnvironmentalTermsPrompt',
  input: { schema: GenerateEnvironmentalTermsInputSchema },
  output: { schema: GenerateEnvironmentalTermsOutputSchema },
  prompt: `You are an expert in environmental science. Generate a list of {{{count}}} unique, single-word environmental terms that would be good for a crossword puzzle. The terms should be between 5 and 10 letters long.

Return the result as a JSON object containing a 'terms' array. All terms must be in uppercase.
`,
});

const generateEnvironmentalTermsFlow = ai.defineFlow(
  {
    name: 'generateEnvironmentalTermsFlow',
    inputSchema: GenerateEnvironmentalTermsInputSchema,
    outputSchema: GenerateEnvironmentalTermsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    
    if (!output) {
        throw new Error('Failed to generate environmental terms.');
    }

    return output;
  }
);

export async function generateEnvironmentalTerms(
  input: GenerateEnvironmentalTermsInput
): Promise<GenerateEnvironmentalTermsOutput> {
  try {
    return await generateEnvironmentalTermsFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const allTerms = [
      "CLIMATE", "ECOLOGY", "SOLAR", "WIND", "WATER", "EARTH", "NATURE", "OCEAN",
      "RECYCLE", "OZONE", "CARBON", "HABITAT", "FOREST", "ENERGY", "PLANET",
      "SPECIES", "BIOME", "COMPOST", "GLACIER", "WILDLIFE"
    ];
    // Shuffle the array and pick the requested number
    const shuffled = allTerms.sort(() => 0.5 - Math.random());
    return { terms: shuffled.slice(0, input.count) };
  }
}
