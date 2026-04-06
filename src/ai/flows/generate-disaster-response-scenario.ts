'use server';
/**
 * @fileOverview A Genkit flow for generating scenarios for the Disaster Response Sim game.
 *
 * - generateDisasterResponseScenarios - A function that generates multiple disaster response puzzles.
 * - GenerateDisasterResponseScenarioOutput - The return type for a single scenario.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateDisasterResponseScenarioInputSchema = z.object({
  count: z.number().int().min(1).max(5).default(5).describe('The number of scenarios to generate.'),
});
export type GenerateDisasterResponseScenarioInput = z.infer<typeof GenerateDisasterResponseScenarioInputSchema>;


const ScenarioSchema = z.object({
  scenario: z.string().describe('A scenario describing an imminent or ongoing disaster.'),
  options: z.array(
    z.object({
      text: z.string().describe('The description of a potential response action.'),
      isCorrect: z.boolean().describe('Whether this is the most effective and life-saving immediate action.'),
    })
  ).describe('An array of possible actions for the user.'),
  explanation: z.string().describe('An explanation of why the correct choice is the priority action in a disaster situation.'),
});
export type GenerateDisasterResponseScenarioOutput = z.infer<typeof ScenarioSchema>;

const GenerateDisasterResponseScenariosOutputSchema = z.object({
    scenarios: z.array(ScenarioSchema).describe('An array of generated scenarios.')
});
export type GenerateDisasterResponseScenariosOutput = z.infer<typeof GenerateDisasterResponseScenariosOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateDisasterResponseScenarioPrompt',
  input: { schema: GenerateDisasterResponseScenarioInputSchema },
  output: { schema: GenerateDisasterResponseScenariosOutputSchema },
  prompt: `You are an emergency management expert creating simulations for the "Disaster Response Sim" game.
Your task is to generate {{{count}}} unique and realistic disaster scenarios that require immediate, critical decisions.

For each scenario, provide a few distinct response actions the user can take. One option must be the clear priority for saving lives or preventing the situation from escalating.
Also provide a clear explanation detailing why the correct action is the top priority and what the consequences of the other actions might be.

Example Scenario: "A powerful cyclone has just made landfall. Your team receives a report of a hospital that has lost power and its backup generators have failed."
Example Options: 
- "Send a team to begin clearing debris from major roads." (isCorrect: false)
- "Immediately dispatch a mobile power unit and an engineering team to the hospital." (isCorrect: true)
- "Airdrop food and water supplies to the general affected area." (isCorrect: false)
Example Explanation: "The hospital is the highest priority. Patients on life support are in immediate danger without power. Restoring power to the hospital is the most critical life-saving action. Road clearing and general supply drops are important, but secondary to the immediate crisis at the hospital."

Generate the scenarios now.
`,
});

const generateDisasterResponseScenariosFlow = ai.defineFlow(
  {
    name: 'generateDisasterResponseScenariosFlow',
    inputSchema: GenerateDisasterResponseScenarioInputSchema,
    outputSchema: GenerateDisasterResponseScenariosOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate disaster response scenarios.');
    }
    return output;
  }
);

export async function generateDisasterResponseScenarios(input: GenerateDisasterResponseScenarioInput): Promise<GenerateDisasterResponseScenariosOutput> {
  try {
    return await generateDisasterResponseScenariosFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        scenario: "A Category 4 hurricane has knocked out power to the city's main hospital.",
        options: [
          { text: "Wait for the power company to fix the grid.", isCorrect: false },
          { text: "Deploy emergency mobile solar microgrids and backup generators.", isCorrect: true },
          { text: "Evacuate all patients to another state immediately.", isCorrect: false }
        ],
        explanation: "Having localized, resilient backup power (like solar microgrids or generators) is critical for immediate life support during major outages."
      },
      {
        scenario: "Flash floods are suddenly inundating a river basin community.",
        options: [
          { text: "Tell everyone to climb onto their roofs and wait.", isCorrect: false },
          { text: "Activate the early warning siren system and coordinate high-ground evacuations.", isCorrect: true },
          { text: "Attempt to build a dam out of sandbags.", isCorrect: false }
        ],
        explanation: "Early warning and pre-planned evacuation routes are the most effective ways to save lives during fast-moving flash floods."
      },
      {
        scenario: "A massive wildfire is spreading rapidly towards a suburban neighborhood.",
        options: [
          { text: "Order an immediate mandatory evacuation using multiple escape routes.", isCorrect: true },
          { text: "Tell residents to stay inside and close their windows.", isCorrect: false },
          { text: "Send all firefighters to protect a single, large mansion.", isCorrect: false }
        ],
        explanation: "Evacuation is the top priority when rapid wildfires threaten homes; relying on sheltering in place is extremely dangerous."
      },
      {
        scenario: "An extreme heatwave is causing rolling blackouts and threatening vulnerable populations.",
        options: [
          { text: "Open public cooling centers powered by reliable local microgrids.", isCorrect: true },
          { text: "Give out free ice cream in the park.", isCorrect: false },
          { text: "Advise everyone to turn on their ovens to reverse the heat.", isCorrect: false }
        ],
        explanation: "Cooling centers provide a safe, air-conditioned refuge for those who lack AC or lose power during dangerous heat events."
      },
      {
        scenario: "A severe drought has depleted the town's primary drinking water reservoir.",
        options: [
          { text: "Truck in emergency water supplies and implement severe rationing.", isCorrect: true },
          { text: "Tell people to drink soda instead.", isCorrect: false },
          { text: "Host a rain dance festival.", isCorrect: false }
        ],
        explanation: "Immediate emergency rationing and securing alternative short-term sources (like trucked-in water) are critical first steps."
      }
    ];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, input.count);

    return { scenarios: selected };
  }
}
