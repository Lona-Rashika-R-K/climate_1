export interface UserProfile {
  id: string;
  username: string;
  email: string;
  totalEcoPoints: number;
  level: number;
  currentStreak?: number;
  lastActionDate?: string; // YYYY-MM-DD
  createdAt: string;
  lastLoginAt?: string;
}

export type EcoActionType = 'Planting' | 'WaterSaving' | 'WasteReduction';

export interface EcoAction {
  id: string;
  userId: string;
  actionType: EcoActionType;
  description: string;
  pointsEarned: number;
  quantity: number;
  unit: string;
  loggedAt: string; // ISO String
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface LearningQuizAttempt {
  id: string;
  userId: string;
  subtopicId: string;
  startedAt: string;
  completedAt: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  quizDetails: string; // JSON string of the quiz with user answers
}

    