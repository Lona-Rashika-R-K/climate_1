import { useState, useEffect } from 'react';
import { textbooks } from '@/lib/learning-content';

export type LessonProgress = 'not-started' | 'in-progress' | 'completed';

export interface LessonProgressEntry {
  status: LessonProgress;
  lastAccessed: number;
  title: string;
  url: string;
}

export interface LearningProgressState {
  [lessonId: string]: LessonProgressEntry;
}

const STORAGE_KEY = 'ecoquest_learning_progress';

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgressState>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setProgress(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse learning progress', e);
      }
    }
    setIsLoaded(true);
  }, []);

  const saveProgress = (newProgress: LearningProgressState) => {
    setProgress(newProgress);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProgress));
  };

  const markLesson = (lessonId: string, status: LessonProgress, title: string, url: string) => {
    const newProgress = {
      ...progress,
      [lessonId]: {
        status,
        lastAccessed: Date.now(),
        title,
        url,
      },
    };
    saveProgress(newProgress);
  };

  const getLastAccessedLesson = () => {
    const lessons = Object.values(progress);
    if (lessons.length === 0) return null;
    return lessons.sort((a, b) => b.lastAccessed - a.lastAccessed)[0];
  };

  const getAnalytics = () => {
    const lessons = Object.values(progress);
    const completed = lessons.filter(l => l.status === 'completed').length;
    const total = textbooks.length;
    const progressPercent = Math.min((completed / total) * 100, 100);
    return { completed, total, progressPercent: Math.round(progressPercent) };
  };

  const getStatus = (lessonId: string): LessonProgress => {
    return progress[lessonId]?.status || 'not-started';
  };

  return { progress, isLoaded, markLesson, getLastAccessedLesson, getAnalytics, getStatus };
}
