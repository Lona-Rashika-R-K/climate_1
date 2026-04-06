'use server';
/**
 * @fileOverview A Genkit flow for generating scenarios for the Carbon Footprint Optimizer game.
 *
 * - generateCarbonFootprintScenarios - A function that generates multiple lifestyle puzzles.
 * - GenerateCarbonFootprintScenarioOutput - The return type for a single scenario.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateCarbonFootprintScenarioInputSchema = z.object({
  count: z.number().int().min(1).max(5).default(5).describe('The number of scenarios to generate.'),
});
export type GenerateCarbonFootprintScenarioInput = z.infer<typeof GenerateCarbonFootprintScenarioInputSchema>;

const ScenarioSchema = z.object({
  scenario: z.string().describe('A daily lifestyle scenario where a choice needs to be made.'),
  options: z.array(
    z.object({
      text: z.string().describe('The description of the choice.'),
      isCorrect: z.boolean().describe('Whether this is the most carbon-efficient choice.'),
    })
  ).describe('An array of possible choices for the user.'),
  explanation: z.string().describe('An explanation of why the correct choice is the most eco-friendly.'),
});
export type GenerateCarbonFootprintScenarioOutput = z.infer<typeof ScenarioSchema>;

const GenerateCarbonFootprintScenariosOutputSchema = z.object({
    scenarios: z.array(ScenarioSchema).describe('An array of generated scenarios.')
});
export type GenerateCarbonFootprintScenariosOutput = z.infer<typeof GenerateCarbonFootprintScenariosOutputSchema>;


const prompt = ai.definePrompt({
  name: 'generateCarbonFootprintScenarioPrompt',
  input: { schema: GenerateCarbonFootprintScenarioInputSchema },
  output: { schema: GenerateCarbonFootprintScenariosOutputSchema },
  prompt: `You are an expert in environmental science, creating puzzles for the "Carbon Footprint Optimizer" game.
Your task is to generate {{{count}}} unique and realistic daily lifestyle scenarios where a user has to make a choice that impacts their carbon footprint.

For each scenario, provide a few distinct options for the user to choose from. One of these options must be the most carbon-efficient (the correct answer).
Also provide a clear explanation for why the correct choice is the best one from a carbon footprint perspective. Each scenario must be different.

Example Scenario: "You're buying groceries. Which bag do you choose?"
Example Options:
- "A single-use plastic bag." (isCorrect: false)
- "A paper bag." (isCorrect: false)
- "Your own reusable cloth bag." (isCorrect: true)
Example Explanation: "Reusable cloth bags have a much lower carbon footprint over their lifetime compared to single-use plastic or paper bags, as they reduce waste and the energy needed for manufacturing."

Generate the scenarios now.
`,
});

const generateCarbonFootprintScenariosFlow = ai.defineFlow(
  {
    name: 'generateCarbonFootprintScenariosFlow',
    inputSchema: GenerateCarbonFootprintScenarioInputSchema,
    outputSchema: GenerateCarbonFootprintScenariosOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate scenarios.');
    }
    return output;
  }
);

export async function generateCarbonFootprintScenarios(input: GenerateCarbonFootprintScenarioInput): Promise<GenerateCarbonFootprintScenariosOutput> {
  try {
    return await generateCarbonFootprintScenariosFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        scenario: "You're buying groceries. Which bag do you choose?",
        options: [
          { text: "A single-use plastic bag.", isCorrect: false },
          { text: "A paper bag.", isCorrect: false },
          { text: "Your own reusable cloth bag.", isCorrect: true }
        ],
        explanation: "Reusable cloth bags have a much lower carbon footprint over their lifetime compared to single-use plastic or paper bags, as they reduce waste and the energy needed for manufacturing."
      },
      {
        scenario: "You need to commute 5 miles to work. What is the best option?",
        options: [
          { text: "Drive alone in a gas-powered car.", isCorrect: false },
          { text: "Take the electric bus.", isCorrect: true },
          { text: "Call a ride-share service.", isCorrect: false }
        ],
        explanation: "Public transportation, especially electric buses, significantly reduces per-capita emissions compared to driving alone."
      },
      {
        scenario: "It is a hot summer day. How do you cool your home?",
        options: [
          { text: "Leave the AC running at 65F all day.", isCorrect: false },
          { text: "Use ceiling fans and open windows at night.", isCorrect: true },
          { text: "Use a portable AC unit in every room.", isCorrect: false }
        ],
        explanation: "Using passive cooling methods like fans and drafting reduces massive electricity consumption from AC."
      },
      {
        scenario: "You want a cup of coffee. What's the lowest carbon footprint choice?",
        options: [
          { text: "Buying coffee in a disposable cup.", isCorrect: false },
          { text: "Using a single-use coffee pod machine.", isCorrect: false },
          { text: "Brewing a pot at home and taking it in a thermos.", isCorrect: true }
        ],
        explanation: "Brewing coffee at home minimizes packaging waste and the energy used in transportation and processing of single-use pods."
      },
      {
        scenario: "You're upgrading your lighting. What bulbs should you buy?",
        options: [
          { text: "Incandescent bulbs because they are cheap.", isCorrect: false },
          { text: "LED bulbs.", isCorrect: true },
          { text: "Fluorescent tubes.", isCorrect: false }
        ],
        explanation: "LEDs use up to 90% less energy and last much longer than traditional incandescent bulbs, drastically cutting emissions."
      }
    ];

    // Shuffle and pick
    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, input.count);

    return { scenarios: selected };
  }
}
