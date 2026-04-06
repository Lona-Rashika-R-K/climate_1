'use server';
/**
 * @fileOverview A Genkit flow for generating scenarios for the Policy Impact Simulator game.
 *
 * - generatePolicyScenarios - A function that generates multiple policy-making puzzles.
 * - GeneratePolicyScenarioOutput - The return type for a single scenario.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GeneratePolicyScenarioInputSchema = z.object({
  count: z.number().int().min(1).max(5).default(5).describe('The number of scenarios to generate.'),
});
export type GeneratePolicyScenarioInput = z.infer<typeof GeneratePolicyScenarioInputSchema>;


const ScenarioSchema = z.object({
  scenario: z.string().describe('A scenario describing an environmental challenge requiring a policy decision.'),
  options: z.array(
    z.object({
      text: z.string().describe('The description of the policy action.'),
      isCorrect: z.boolean().describe('Whether this is the most effective and sustainable policy choice.'),
    })
  ).describe('An array of possible actions for the user.'),
  explanation: z.string().describe('An explanation of the consequences of the choices and why the correct one is the best long-term policy.'),
});
export type GeneratePolicyScenarioOutput = z.infer<typeof ScenarioSchema>;

const GeneratePolicyScenariosOutputSchema = z.object({
    scenarios: z.array(ScenarioSchema).describe('An array of generated scenarios.')
});
export type GeneratePolicyScenariosOutput = z.infer<typeof GeneratePolicyScenariosOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generatePolicyScenarioPrompt',
  input: { schema: GeneratePolicyScenarioInputSchema },
  output: { schema: GeneratePolicyScenariosOutputSchema },
  prompt: `You are an expert urban planner and environmental policy advisor creating puzzles for the "Policy Impact Simulator" game.
Your task is to generate {{{count}}} unique and realistic scenarios where a city or region is facing an environmental problem that requires a policy decision.

For each scenario, provide a few distinct policy actions the user can take. One option must be the most sustainable and effective solution for the long-term health of the environment and community.
Also provide a clear explanation discussing the potential consequences of each choice and why the correct action is the most beneficial policy. Each scenario must be different.

Example Scenario: "Your city's landfill is nearing capacity, and waste generation is at an all-time high."
Example Options: 
- "Build a new, larger landfill in a neighboring rural area." (isCorrect: false)
- "Launch a city-wide mandatory composting and recycling program with fines for non-compliance." (isCorrect: true)
- "Invest in a large-scale incinerator to burn all municipal waste." (isCorrect: false)
Example Explanation: "A mandatory composting and recycling program addresses the root cause by drastically reducing the amount of waste going to landfill. Building a new landfill just moves the problem, and incineration can cause air pollution and discourages waste reduction efforts."

Generate the scenarios now.
`,
});

const generatePolicyScenariosFlow = ai.defineFlow(
  {
    name: 'generatePolicyScenariosFlow',
    inputSchema: GeneratePolicyScenarioInputSchema,
    outputSchema: GeneratePolicyScenariosOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate policy scenarios.');
    }
    return output;
  }
);

export async function generatePolicyScenarios(input: GeneratePolicyScenarioInput): Promise<GeneratePolicyScenariosOutput> {
  try {
    return await generatePolicyScenariosFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        scenario: "The city's main landfill will be completely full in 5 years.",
        options: [
          { text: "Build a new, larger landfill outside the city.", isCorrect: false },
          { text: "Implement a mandatory city-wide composting and aggressive recycling program.", isCorrect: true },
          { text: "Start burning all trash in open pits.", isCorrect: false }
        ],
        explanation: "Diverting organic waste and recyclables significantly extends landfill lifespans and reduces methane emissions."
      },
      {
        scenario: "Your region experiences frequent rolling blackouts during summer due to AC usage.",
        options: [
          { text: "Subsidize rooftop solar panels and battery storage for home owners.", isCorrect: true },
          { text: "Ban air conditioning entirely.", isCorrect: false },
          { text: "Build a massive new coal plant.", isCorrect: false }
        ],
        explanation: "Distributed generation (like rooftop solar) can alleviate grid stress during peak summer daylight hours when AC demand is highest."
      },
      {
        scenario: "Air quality in the city center violates health standards regularly.",
        options: [
          { text: "Hand out free masks to all residents.", isCorrect: false },
          { text: "Establish a low-emission zone banning older diesel vehicles.", isCorrect: true },
          { text: "Build taller smokestacks for local factories.", isCorrect: false }
        ],
        explanation: "Low-emission zones directly target the largest source of urban air pollution: fossil-fuel vehicle exhaust."
      },
      {
        scenario: "The local river is heavily polluted by agricultural runoff.",
        options: [
          { text: "Do nothing, the river will clean itself.", isCorrect: false },
          { text: "Provide financial incentives for farmers to plant riparian buffers.", isCorrect: true },
          { text: "Pour bleach into the river to clean it up.", isCorrect: false }
        ],
        explanation: "Riparian buffers (vegetation along river banks) naturally filter out fertilizers and pesticides before they enter the water."
      },
      {
        scenario: "Housing affordable near public transit is extremely scarce.",
        options: [
          { text: "Relax zoning laws to allow high-density housing near transit hubs.", isCorrect: true },
          { text: "Subsidize cars for low-income residents.", isCorrect: false },
          { text: "Move the transit hubs further away from the city.", isCorrect: false }
        ],
        explanation: "Transit-oriented development increases housing supply where people don't need cars, lowering both living costs and carbon emissions."
      }
    ];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, input.count);

    return { scenarios: selected };
  }
}
