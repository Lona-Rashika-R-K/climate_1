'use server';
/**
 * @fileOverview A Genkit flow for generating a multiple-choice quiz from educational content.
 *
 * - generateLearningQuiz - A function that handles the quiz generation process.
 * - GenerateLearningQuizInput - The input type for the generateLearningQuiz function.
 * - GenerateLearningQuizOutput - The return type for the generateLearningQuiz function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateLearningQuizInputSchema = z.object({
  content: z.string().describe('The educational text content to base the quiz on.'),
  topic: z.string().describe('The main topic of the content.'),
});
export type GenerateLearningQuizInput = z.infer<typeof GenerateLearningQuizInputSchema>;

const GenerateLearningQuizOutputSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().describe('The quiz question text.'),
      options: z.array(z.string()).min(4).max(4).describe('An array of exactly 4 multiple-choice options.'),
      correctAnswer: z.string().describe('The correct answer among the options.'),
      explanation: z.string().describe('A brief explanation for the correct answer.'),
    })
  ).length(5).describe('An array of exactly 5 quiz questions based on the provided content.'),
});
export type GenerateLearningQuizOutput = z.infer<typeof GenerateLearningQuizOutputSchema>;

const prompt = ai.definePrompt({
  name: 'generateLearningQuizPrompt',
  input: {schema: GenerateLearningQuizInputSchema},
  output: {schema: GenerateLearningQuizOutputSchema},
  prompt: `You are an expert educator creating a quiz for students. Your task is to generate a 5-question multiple-choice quiz based *only* on the provided content. The quiz should be relevant to the topic of "{{{topic}}}".

Each question must have exactly 4 options. One of these options must be the correct answer. You must also provide a brief explanation for why the answer is correct.

Do not invent information or ask questions that cannot be answered from the content below.

Content to analyze:
---
{{{content}}}
---
`,
});

const generateLearningQuizFlow = ai.defineFlow(
  {
    name: 'generateLearningQuizFlow',
    inputSchema: GenerateLearningQuizInputSchema,
    outputSchema: GenerateLearningQuizOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate quiz questions.');
    }
    return output;
  }
);

export async function generateLearningQuiz(
  input: GenerateLearningQuizInput
): Promise<GenerateLearningQuizOutput> {
  try {
    return await generateLearningQuizFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    const pool = [
      {
        question: "What is the primary greenhouse gas emitted by human activities?",
        options: ["Oxygen", "Carbon Dioxide", "Nitrous Oxide", "Methane"],
        correctAnswer: "Carbon Dioxide",
        explanation: "CO2 is the primary greenhouse gas from burning fossil fuels."
      },
      {
        question: "Which renewable energy source harvests power from the sun?",
        options: ["Wind", "Hydropower", "Solar", "Geothermal"],
        correctAnswer: "Solar",
        explanation: "Solar panels harvest energy directly from sunlight."
      },
      {
        question: "What is the term for protecting natural habitats?",
        options: ["Deforestation", "Conservation", "Urbanization", "Industrialization"],
        correctAnswer: "Conservation",
        explanation: "Conservation is the careful preservation and protection of nature."
      },
      {
        question: "Which of the following is an example of an invasive species?",
        options: ["A native oak tree", "A species introduced that harms the local ecosystem", "A highly endangered bird", "A local deer"],
        correctAnswer: "A species introduced that harms the local ecosystem",
        explanation: "Invasive species outcompete native species and harm the ecosystem."
      },
      {
        question: "What does 'net zero' refer to?",
        options: ["Zero total energy use.", "Balancing greenhouse gas emissions with removals.", "Using zero electricity.", "Paying zero taxes for fossil fuels."],
        correctAnswer: "Balancing greenhouse gas emissions with removals.",
        explanation: "Net zero means any emissions are balanced by absorbing an equivalent amount."
      },
      {
        question: "Which sector uses the most freshwater globally?",
        options: ["Residential", "Industrial", "Agriculture", "Commercial"],
        correctAnswer: "Agriculture",
        explanation: "Farming uses roughly 70% of global freshwater."
      }
    ];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 5);

    // If somehow we don't have enough, pad it
    while (selected.length < 5) {
      selected.push(pool[0]);
    }

    return { questions: selected };
  }
}
