'use server';
/**
 * @fileOverview A Genkit flow for generating quick quiz questions on environmental topics.
 *
 * - generateQuickQuizQuestions - A function that handles the generation of quiz questions.
 * - GenerateQuickQuizQuestionsInput - The input type for the generateQuickQuizQuestions function.
 * - GenerateQuickQuizQuestionsOutput - The return type for the generateQuickQuizQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateQuickQuizQuestionsInputSchema = z.object({
  topic: z.string().optional().describe('An optional topic for the quiz. If not provided, diverse environmental topics will be chosen.'),
});
export type GenerateQuickQuizQuestionsInput = z.infer<typeof GenerateQuickQuizQuestionsInputSchema>;

const GenerateQuickQuizQuestionsOutputSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().describe('The quiz question text.'),
      options: z.array(z.string()).describe('An array of multiple-choice options for the question.'),
      correctAnswer: z.string().describe('The correct answer among the options.'),
      explanation: z.string().describe('A detailed explanation for the correct answer.'),
    })
  ).length(5).describe('An array of exactly 5 quiz questions on environmental topics.'),
});
export type GenerateQuickQuizQuestionsOutput = z.infer<typeof GenerateQuickQuizQuestionsOutputSchema>;

export async function generateQuickQuizQuestions(
  input: GenerateQuickQuizQuestionsInput
): Promise<GenerateQuickQuizQuestionsOutput> {
  try {
    return await generateQuickQuizQuestionsFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        question: "What percentage of the Earth's surface is covered by oceans?",
        options: ["50%", "61%", "71%", "85%"],
        correctAnswer: "71%",
        explanation: "Oceans cover roughly 71% of the Earth's surface and hold about 96.5% of all water."
      },
      {
        question: "Which of these is the most abundant greenhouse gas in the atmosphere?",
        options: ["Carbon dioxide", "Methane", "Water vapor", "Nitrous oxide"],
        correctAnswer: "Water vapor",
        explanation: "Water vapor is the most abundant greenhouse gas; however, human activities have radically increased CO2 and methane."
      },
      {
        question: "What is the term for cutting down trees faster than they can grow back?",
        options: ["Afforestation", "Deforestation", "Desertification", "Evapotranspiration"],
        correctAnswer: "Deforestation",
        explanation: "Deforestation is the mass removal of trees, leading to habitat loss and massive carbon release."
      },
      {
        question: "Which layer of the atmosphere protects us from the sun's harmful UV rays?",
        options: ["Troposphere", "Mesosphere", "Ozone Layer", "Exosphere"],
        correctAnswer: "Ozone Layer",
        explanation: "The ozone layer (stratosphere) acts as a shield, absorbing most of the sun's ultraviolet radiation."
      },
      {
        question: "What is the primary cause of modern ocean acidification?",
        options: ["Acid rain", "Plastic pollution", "Excess atmospheric CO2", "Agricultural runoff"],
        correctAnswer: "Excess atmospheric CO2",
        explanation: "The oceans absorb roughly 30% of human-emitted CO2, which reacts with seawater to form carbonic acid."
      },
      {
        question: "Which consumer habit has the highest impact on a personal carbon footprint?",
        options: ["Using plastic straws", "Leaving lights on", "Meat consumption and flying", "Not recycling paper"],
        correctAnswer: "Meat consumption and flying",
        explanation: "A high-meat diet (especially beef) and frequent air travel are typically the largest components of an individual's carbon footprint."
      }
    ];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 5);
    while (selected.length < 5) selected.push(pool[0]);

    return { questions: selected };
  }
}

const prompt = ai.definePrompt({
  name: 'generateQuickQuizQuestionsPrompt',
  input: {schema: GenerateQuickQuizQuestionsInputSchema},
  output: {schema: GenerateQuickQuizQuestionsOutputSchema},
  prompt: `You are an expert in environmental education and quiz creation.
Your task is to generate a quick quiz round consisting of exactly 5 multiple-choice questions about environmental topics.
Each question should be engaging and test the user's knowledge.
For each question, provide at least 4 options, the correct answer, and a concise explanation.
Ensure the questions cover diverse aspects of environmental science, sustainability, or conservation.

{{#if topic}}
The quiz should focus on the topic: "{{{topic}}}".
{{else}}
Choose a diverse set of environmental topics for the questions.
{{/if}}

Please format the output as a JSON array of objects, with each object containing 'question', 'options', 'correctAnswer', and 'explanation' fields, exactly as described in the output schema.
`,
});

const generateQuickQuizQuestionsFlow = ai.defineFlow(
  {
    name: 'generateQuickQuizQuestionsFlow',
    inputSchema: GenerateQuickQuizQuestionsInputSchema,
    outputSchema: GenerateQuickQuizQuestionsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate quiz questions.');
    }
    return output;
  }
);
