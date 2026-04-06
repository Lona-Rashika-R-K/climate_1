'use server';
/**
 * @fileOverview A Genkit flow for generating scenarios for the Water Allocation Puzzle game.
 *
 * - generateWaterAllocationScenarios - A function that generates multiple water management puzzles.
 * - GenerateWaterAllocationScenarioOutput - The return type for a single scenario.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateWaterAllocationScenarioInputSchema = z.object({
  count: z.number().int().min(1).max(5).default(5).describe('The number of scenarios to generate.'),
});
export type GenerateWaterAllocationScenarioInput = z.infer<typeof GenerateWaterAllocationScenarioInputSchema>;


const ScenarioSchema = z.object({
  scenario: z.string().describe('A scenario describing a challenge related to water resources.'),
  options: z.array(
    z.object({
      text: z.string().describe('The description of the water management decision.'),
      isCorrect: z.boolean().describe('Whether this is the most sustainable and balanced choice.'),
    })
  ).describe('An array of possible actions for the user.'),
  explanation: z.string().describe('An explanation of the consequences of the choices and why the correct one is best for long-term water security.'),
});
export type GenerateWaterAllocationScenarioOutput = z.infer<typeof ScenarioSchema>;

const GenerateWaterAllocationScenariosOutputSchema = z.object({
    scenarios: z.array(ScenarioSchema).describe('An array of generated scenarios.')
});
export type GenerateWaterAllocationScenariosOutput = z.infer<typeof GenerateWaterAllocationScenariosOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateWaterAllocationScenarioPrompt',
  input: { schema: GenerateWaterAllocationScenarioInputSchema },
  output: { schema: GenerateWaterAllocationScenariosOutputSchema },
  prompt: `You are a hydrologist and water resource manager creating puzzles for the "Water Allocation Puzzle" game.
Your task is to generate {{{count}}} unique and realistic scenarios where a community or region faces a water management challenge.

For each scenario, provide a few distinct management decisions the user can take. One option must be the most sustainable and equitable solution for the long-term.
Also provide a clear explanation discussing the pros and cons of each choice and why the correct action is the most beneficial.

Example Scenario: "A coastal city is facing saltwater intrusion into its main freshwater aquifer due to over-pumping."
Example Options: 
- "Build a large-scale desalination plant to create freshwater from the ocean." (isCorrect: false)
- "Implement strict water rationing for all residents and businesses." (isCorrect: false)
- "Invest in wastewater recycling and create a network of rain-water harvesting systems to reduce aquifer dependency." (isCorrect: true)
Example Explanation: "While a desalination plant provides water, it's incredibly energy-intensive. Rationing is a temporary fix that doesn't address the supply issue. Investing in recycling and harvesting diversifies water sources and reduces the strain on the aquifer, providing a resilient long-term solution."

Generate the scenarios now.
`,
});

const generateWaterAllocationScenariosFlow = ai.defineFlow(
  {
    name: 'generateWaterAllocationScenariosFlow',
    inputSchema: GenerateWaterAllocationScenarioInputSchema,
    outputSchema: GenerateWaterAllocationScenariosOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate water allocation scenarios.');
    }
    return output;
  }
);

export async function generateWaterAllocationScenarios(input: GenerateWaterAllocationScenarioInput): Promise<GenerateWaterAllocationScenariosOutput> {
  try {
    return await generateWaterAllocationScenariosFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        scenario: "Rising sea levels are causing saltwater to leak into your city's main freshwater aquifer.",
        options: [
          { text: "Pump more water out of the aquifer faster to beat the saltwater.", isCorrect: false },
          { text: "Invest in desalination plants and reduce groundwater pumping.", isCorrect: true },
          { text: "Add sugar to the water to balance the salt.", isCorrect: false }
        ],
        explanation: "Reducing pumping slows the intrusion, and desalination provides an alternative, albeit energy-intensive, freshwater source."
      },
      {
        scenario: "A prolonged multi-year drought has drastically lowered the regional reservoir.",
        options: [
          { text: "Restrict agricultural water use prioritizing urban drinking water.", isCorrect: true },
          { text: "Build a pipeline to another drought-stricken region.", isCorrect: false },
          { text: "Encourage residents to water their lawns.", isCorrect: false }
        ],
        explanation: "During extreme drought, prioritizing essential human needs (drinking water) over agriculture is often a necessary hard choice."
      },
      {
        scenario: "Agriculture accounts for 80% of local water use, but river levels are dropping.",
        options: [
          { text: "Flood the fields more often to keep soil wet.", isCorrect: false },
          { text: "Subsidize the transition to drip irrigation systems.", isCorrect: true },
          { text: "Switch to more water-intensive crops.", isCorrect: false }
        ],
        explanation: "Drip irrigation is vastly more efficient than flood or sprinkler irrigation, minimizing evaporation."
      },
      {
        scenario: "An aging city water infrastructure is losing 20% of its water to leaks.",
        options: [
          { text: "Pump 20% more water to compensate.", isCorrect: false },
          { text: "Conduct a massive infrastructure repair and replacement program.", isCorrect: true },
          { text: "Ignore it, it will seep back into the ground anyway.", isCorrect: false }
        ],
        explanation: "Repairing leaks is often the most cost-effective way to immediately 'increase' a city's available water supply."
      },
      {
        scenario: "A rapidly growing city needs more water, but nearby rivers are already tapped out.",
        options: [
          { text: "Implement large-scale wastewater recycling for non-potable uses.", isCorrect: true },
          { text: "Drain a nearby protected wetland, destroying the habitat.", isCorrect: false },
          { text: "Force residents to buy bottled water imported from overseas.", isCorrect: false }
        ],
        explanation: "Wastewater recycling (reclaimed water) is a sustainable way to water parks, flush toilets, and run industrial processes without tapping new freshwater."
      }
    ];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, input.count);

    return { scenarios: selected };
  }
}
