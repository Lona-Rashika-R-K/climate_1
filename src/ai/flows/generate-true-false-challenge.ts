'use server';
/**
 * @fileOverview This file implements a Genkit flow to generate true or false environmental statements
 * along with their explanations for the 'True or False Challenge' game.
 *
 * - generateTrueFalseChallenge - A function that handles the generation of true/false statements.
 * - GenerateTrueFalseChallengeInput - The input type for the generateTrueFalseChallenge function.
 * - GenerateTrueFalseChallengeOutput - The return type for the generateTrueFalseChallenge function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateTrueFalseChallengeInputSchema = z.object({
  numberOfQuestions: z
    .number()
    .int()
    .min(1)
    .max(5)
    .default(1)
    .describe('The number of true/false statements to generate.'),
  topic: z.string().optional().describe('An optional topic for the true/false statements.'),
});
export type GenerateTrueFalseChallengeInput = z.infer<
  typeof GenerateTrueFalseChallengeInputSchema
>;

const TrueFalseStatementSchema = z.object({
  statement: z.string().describe('An environmental statement.'),
  isTrue: z.boolean().describe('Whether the statement is true or false.'),
  explanation:
    z.string().describe('A comprehensive explanation for the correct answer.'),
});

const GenerateTrueFalseChallengeOutputSchema = z.object({
  statements:
    z.array(TrueFalseStatementSchema).describe('An array of generated true/false environmental statements with explanations.'),
});
export type GenerateTrueFalseChallengeOutput = z.infer<
  typeof GenerateTrueFalseChallengeOutputSchema
>;

export async function generateTrueFalseChallenge(
  input: GenerateTrueFalseChallengeInput
): Promise<GenerateTrueFalseChallengeOutput> {
  try {
    return await generateTrueFalseChallengeFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        statement: "Carbon dioxide makes up the majority of Earth's atmosphere.",
        isTrue: false,
        explanation: "False. Nitrogen makes up about 78%, while oxygen is 21%. CO2 is a trace gas, though highly impactful."
      },
      {
        statement: "Renewable energy sources never run out.",
        isTrue: true,
        explanation: "True. Sources like solar, wind, and hydro naturally replenish themselves continuously."
      },
      {
        statement: "Trees absorb carbon dioxide and release oxygen.",
        isTrue: true,
        explanation: "True. Through photosynthesis, trees act as powerful carbon sinks."
      },
      {
        statement: "The ozone layer protects us from global warming.",
        isTrue: false,
        explanation: "False. The ozone layer protects us from harmful UV radiation, while greenhouse gases cause global warming."
      },
      {
        statement: "Ocean acidification is caused by plastic pollution.",
        isTrue: false,
        explanation: "False. It is caused by the ocean absorbing excess CO2 from the atmosphere."
      }
    ];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, input.numberOfQuestions);

    return { statements: selected };
  }
}

const generateTrueFalseChallengePrompt = ai.definePrompt({
  name: 'generateTrueFalseChallengePrompt',
  input: {schema: GenerateTrueFalseChallengeInputSchema},
  output: {schema: GenerateTrueFalseChallengeOutputSchema},
  prompt: `You are an expert in environmental science and education. Your task is to generate a list of {{numberOfQuestions}} true or false statements about environmental topics, along with their correct answers and comprehensive explanations.

{{#if topic}}
Focus on statements related to: {{{topic}}}.
{{/if}}

Each item in the list must be an object with the following properties:
- 'statement': A clear and concise environmental statement.
- 'isTrue': A boolean (true or false) indicating whether the statement is correct.
- 'explanation': A comprehensive explanation for the correct answer, providing educational context and clarifying any misconceptions.

Ensure the statements are engaging, educational, and suitable for a gamified learning application.
The output should be a JSON array of these objects.`,
});

const generateTrueFalseChallengeFlow = ai.defineFlow(
  {
    name: 'generateTrueFalseChallengeFlow',
    inputSchema: GenerateTrueFalseChallengeInputSchema,
    outputSchema: GenerateTrueFalseChallengeOutputSchema,
  },
  async (input) => {
    const {output} = await generateTrueFalseChallengePrompt(input);
    return output!;
  }
);
