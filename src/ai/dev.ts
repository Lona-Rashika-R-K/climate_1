'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-crossword-clues.ts';
import '@/ai/flows/generate-flashcard-content.ts';
import '@/ai/flows/generate-quick-quiz-questions.ts';
import '@/ai/flows/generate-term-hints.ts';
import '@/ai/flows/generate-true-false-challenge.ts';
import '@/ai/flows/generate-learning-quiz.ts';
import '@/ai/flows/generate-learning-content.ts';
import '@/ai/flows/eco-assistant.ts';
import '@/ai/flows/generate-carbon-footprint-scenario.ts';
import '@/ai/flows/generate-ecosystem-scenario.ts';
import '@/ai/flows/generate-policy-scenario.ts';
import '@/ai/flows/generate-environmental-terms.ts';
import '@/ai/flows/generate-climate-chain-reaction-scenario.ts';
import '@/ai/flows/generate-water-allocation-scenario.ts';
import '@/ai/flows/generate-disaster-response-scenario.ts';
