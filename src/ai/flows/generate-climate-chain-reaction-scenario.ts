'use server';
/**
 * @fileOverview A Genkit flow for generating scenarios for the Climate Chain Reaction game.
 *
 * - generateClimateChainReactionScenarios - A function that generates multiple climate logic puzzles.
 * - GenerateClimateChainReactionScenarioOutput - The return type for a single scenario.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateClimateChainReactionScenarioInputSchema = z.object({
  count: z.number().int().min(1).max(5).default(5).describe('The number of scenarios to generate.'),
});
export type GenerateClimateChainReactionScenarioInput = z.infer<typeof GenerateClimateChainReactionScenarioInputSchema>;


const ScenarioSchema = z.object({
  scenario: z.string().describe('A scenario describing an initial environmental event or change.'),
  options: z.array(
    z.object({
      text: z.string().describe('The description of a potential immediate effect.'),
      isCorrect: z.boolean().describe('Whether this is the most direct and logical consequence of the initial event.'),
    })
  ).describe('An array of possible consequences for the user to choose from.'),
  explanation: z.string().describe('An explanation of why the correct choice is the most direct effect, and what the other effects might be.'),
});
export type GenerateClimateChainReactionScenarioOutput = z.infer<typeof ScenarioSchema>;

const GenerateClimateChainReactionScenariosOutputSchema = z.object({
    scenarios: z.array(ScenarioSchema).describe('An array of generated scenarios.')
});
export type GenerateClimateChainReactionScenariosOutput = z.infer<typeof GenerateClimateChainReactionScenariosOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateClimateChainReactionScenarioPrompt',
  input: { schema: GenerateClimateChainReactionScenarioInputSchema },
  output: { schema: GenerateClimateChainReactionScenariosOutputSchema },
  prompt: `You are a climate scientist creating puzzles for the "Climate Chain Reaction" game.
Your task is to generate {{{count}}} unique and realistic scenarios where an initial environmental event triggers a series of consequences.

For each scenario, provide a starting event and then several possible immediate effects. One of these effects must be the most direct and logical consequence of the initial event.
Also provide a clear explanation detailing the chain reaction: why the correct answer is the most immediate effect, and how it leads to other long-term consequences.

Example Scenario: "A large wildfire burns through a vast area of the Amazon rainforest."
Example Options: 
- "Global sea levels rise by 5cm within a month." (isCorrect: false)
- "A significant, immediate release of stored carbon into the atmosphere." (isCorrect: true)
- "The local deer population immediately doubles." (isCorrect: false)
Example Explanation: "The immediate effect is a massive release of CO2 as the trees burn. This adds to greenhouse gases, which will contribute to long-term global warming and eventually, sea-level rise over many years. The loss of habitat would negatively impact animal populations, not cause them to double."

Generate the scenarios now.
`,
});

const generateClimateChainReactionScenariosFlow = ai.defineFlow(
  {
    name: 'generateClimateChainReactionScenariosFlow',
    inputSchema: GenerateClimateChainReactionScenarioInputSchema,
    outputSchema: GenerateClimateChainReactionScenariosOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate climate chain reaction scenarios.');
    }
    return output;
  }
);

export async function generateClimateChainReactionScenarios(input: GenerateClimateChainReactionScenarioInput): Promise<GenerateClimateChainReactionScenariosOutput> {
  try {
    return await generateClimateChainReactionScenariosFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        scenario: "A large wildfire burns through a vast area of the Amazon rainforest.",
        options: [
          { text: "Global sea levels rise by 5cm within a month.", isCorrect: false },
          { text: "A significant, immediate release of stored carbon into the atmosphere.", isCorrect: true },
          { text: "The local deer population immediately doubles.", isCorrect: false }
        ],
        explanation: "The immediate effect is a massive release of CO2 as the trees burn."
      },
      {
        scenario: "Arctic permafrost begins to melt rapidly due to rising summer temperatures.",
        options: [
          { text: "Large amounts of trapped methane gas are released into the atmosphere.", isCorrect: true },
          { text: "The ocean suddenly becomes much saltier.", isCorrect: false },
          { text: "Polar bears immediately go extinct.", isCorrect: false }
        ],
        explanation: "Permafrost holds massive amounts of frozen organic material. When it thaws, this material decomposes and releases methane, a potent greenhouse gas."
      },
      {
        scenario: "Ocean surface temperatures increase by 2 degrees.",
        options: [
          { text: "Widespread coral bleaching occurs.", isCorrect: true },
          { text: "Fish grow twice as large.", isCorrect: false },
          { text: "Sea ice expands at the equator.", isCorrect: false }
        ],
        explanation: "Corals are highly sensitive to temperature changes. Warmer waters cause them to expel the algae living in their tissues, causing bleaching and potential death."
      },
      {
        scenario: "Prolonged severe droughts affect the Midwest agricultural belt.",
        options: [
          { text: "Crop yields plummet leading to food shortages and price spikes.", isCorrect: true },
          { text: "Soil fertility naturally increases.", isCorrect: false },
          { text: "Local rivers overflow their banks.", isCorrect: false }
        ],
        explanation: "Drought reduces water available for irrigation, stalling crop growth and directly leading to economic and food supply chain issues."
      },
      {
        scenario: "Increased CO2 in the atmosphere leads to ocean acidification.",
        options: [
          { text: "Shell-forming marine organisms like oysters struggle to build their shells.", isCorrect: true },
          { text: "Sharks stop hunting.", isCorrect: false },
          { text: "The ocean turns physically green.", isCorrect: false }
        ],
        explanation: "Acidification reduces the carbonate ions available in seawater, which calcifying organisms urgently need to build and maintain their shells."
      }
    ];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, input.count);

    return { scenarios: selected };
  }
}
