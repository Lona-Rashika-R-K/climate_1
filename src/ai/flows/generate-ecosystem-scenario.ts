'use server';
/**
 * @fileOverview A Genkit flow for generating scenarios for the Ecosystem Balance game.
 *
 * - generateEcosystemScenarios - A function that generates multiple ecosystem management puzzles.
 * - GenerateEcosystemScenarioOutput - The return type for a single scenario.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateEcosystemScenarioInputSchema = z.object({
  count: z.number().int().min(1).max(5).default(5).describe('The number of scenarios to generate.'),
});
export type GenerateEcosystemScenarioInput = z.infer<typeof GenerateEcosystemScenarioInputSchema>;


const ScenarioSchema = z.object({
  scenario: z.string().describe('A scenario describing a challenge within an ecosystem.'),
  options: z.array(
    z.object({
      text: z.string().describe('The description of the management action.'),
      isCorrect: z.boolean().describe('Whether this is the most balanced and sustainable choice.'),
    })
  ).describe('An array of possible actions for the user.'),
  explanation: z.string().describe('An explanation of the consequences of the choices and why the correct one is best for ecosystem balance.'),
});
export type GenerateEcosystemScenarioOutput = z.infer<typeof ScenarioSchema>;

const GenerateEcosystemScenariosOutputSchema = z.object({
    scenarios: z.array(ScenarioSchema).describe('An array of generated scenarios.')
});
export type GenerateEcosystemScenariosOutput = z.infer<typeof GenerateEcosystemScenariosOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateEcosystemScenarioPrompt',
  input: { schema: GenerateEcosystemScenarioInputSchema },
  output: { schema: GenerateEcosystemScenariosOutputSchema },
  prompt: `You are a conservation biologist creating puzzles for the "Ecosystem Balance" game.
Your task is to generate {{{count}}} unique and realistic scenarios where a local ecosystem is facing a threat or imbalance.

For each scenario, provide a few distinct management actions the user can take. One option must be the most sustainable and balanced solution for the long-term health of the ecosystem.
Also provide a clear explanation discussing the potential consequences of each choice and why the correct action is the most beneficial. Each scenario must be different.

Example Scenario: "A local pond is experiencing a massive algae bloom, turning the water green and killing fish."
Example Options: 
- "Introduce a large number of algae-eating fish from another region." (isCorrect: false)
- "Treat the pond with a strong chemical algaecide." (isCorrect: false)
- "Plant native vegetation buffers around the pond to absorb nutrient runoff." (isCorrect: true)
Example Explanation: "Introducing non-native fish can disrupt the existing food web. Algaecides can harm other aquatic life. Planting native vegetation addresses the root cause—excess nutrient runoff from surrounding land—providing a long-term, natural solution that also creates habitat."

Generate the scenarios now.
`,
});

const generateEcosystemScenariosFlow = ai.defineFlow(
  {
    name: 'generateEcosystemScenariosFlow',
    inputSchema: GenerateEcosystemScenarioInputSchema,
    outputSchema: GenerateEcosystemScenariosOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate ecosystem scenarios.');
    }
    return output;
  }
);

export async function generateEcosystemScenarios(input: GenerateEcosystemScenarioInput): Promise<GenerateEcosystemScenariosOutput> {
  try {
    return await generateEcosystemScenariosFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        scenario: "A local pond is experiencing a massive algae bloom...",
        options: [
          { text: "Introduce non-native fish.", isCorrect: false },
          { text: "Treat the pond with chemical algaecide.", isCorrect: false },
          { text: "Plant native vegetation buffers around the pond.", isCorrect: true }
        ],
        explanation: "Planting native vegetation addresses the root cause..."
      },
      {
        scenario: "An invasive weed species is taking over a native grassland.",
        options: [
          { text: "Spray broad-spectrum herbicides over the entire area.", isCorrect: false },
          { text: "Introduce a natural predator insect from the weed's home country after testing.", isCorrect: true },
          { text: "Pave the area to stop the weed from spreading.", isCorrect: false }
        ],
        explanation: "Biological control (using a tested natural predator) can manage invasive species without the collateral damage of chemicals."
      },
      {
        scenario: "A forest ecosystem is losing its top predators.",
        options: [
          { text: "Do nothing, the ecosystem will stabilize.", isCorrect: false },
          { text: "Introduce more herbivores to compensate.", isCorrect: false },
          { text: "Implement hunting regulations and reintroduction programs.", isCorrect: true }
        ],
        explanation: "Top predators keep herbivore populations in check to prevent overgrazing. Restoring them brings the ecosystem back into balance."
      },
      {
        scenario: "Urban development is isolating animal populations.",
        options: [
          { text: "Build wildlife corridors connecting fragmented habitats.", isCorrect: true },
          { text: "Capture the animals and put them in zoos.", isCorrect: false },
          { text: "Feed the animals in their isolated spots.", isCorrect: false }
        ],
        explanation: "Wildlife corridors allow animals to migrate safely across developed areas, maintaining genetic diversity."
      },
      {
        scenario: "A coral reef is suffering from overfishing.",
        options: [
          { text: "Only allow fishing of herbivorous fish.", isCorrect: false },
          { text: "Establish a no-take Marine Protected Area (MPA).", isCorrect: true },
          { text: "Feed the remaining fish.", isCorrect: false }
        ],
        explanation: "Marine Protected Areas allow ecosystems to recover naturally and provide spillover benefits to nearby fisheries."
      }
    ];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, input.count);

    return { scenarios: selected };
  }
}
