'use server';
/**
 * @fileOverview A Genkit flow for the EcoBot AI assistant.
 *
 * - ecoAssistant - A function that responds to user queries.
 * - EcoAssistantInput - The input type for the ecoAssistant function.
 * - EcoAssistantOutput - The return type for the ecoAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const EcoAssistantInputSchema = z.object({
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        content: z.array(
          z.object({
            text: z.string(),
          })
        ),
      })
    )
    .describe('The conversation history.'),
});

export type EcoAssistantInput = z.infer<typeof EcoAssistantInputSchema>;
export type EcoAssistantOutput = string;

export async function ecoAssistant(
  input: EcoAssistantInput
): Promise<EcoAssistantOutput> {
  try {
    return await ecoAssistantFlow(input);
  } catch (error) {
    console.error("Genkit error:", error);
    return "Hello! I am currently offline and cannot process new requests, but I'm EcoBot, your environmental assistant. Please try again later!";
  }
}

const ecoAssistantFlow = ai.defineFlow(
  {
    name: 'ecoAssistantFlow',
    inputSchema: EcoAssistantInputSchema,
    outputSchema: z.string(),
  },
  async ({ history }) => {
    const prompt = history[history.length - 1]?.content[0]?.text || '';
    const conversationHistory = history.length > 1 ? history.slice(0, -1) : [];
    
    const response = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      system:
        "You are EcoBot, a helpful AI assistant for the EcoQuestIndia platform. Your goal is to answer user questions about environmental topics, the app's features, and sustainability. Be friendly, concise, and informative.",
      history: conversationHistory,
      prompt: prompt,
    });

    return response.text;
  }
);
