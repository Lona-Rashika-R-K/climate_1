'use client';

import { generateCrosswordClues } from '@/ai/flows/generate-crossword-clues';
import type { GenerateCrosswordCluesOutput } from '@/ai/flows/generate-crossword-clues';
import { generateEnvironmentalTerms } from '@/ai/flows/generate-environmental-terms';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Check, Loader2, Repeat, Trophy } from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';

type ClueWithAnswer = GenerateCrosswordCluesOutput['clues'][0] & {
  userAnswer: string;
  isCorrect: boolean | null;
};

export default function CrosswordPage() {
  const [clues, setClues] = useState<ClueWithAnswer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const { toast } = useToast();

  const score = useMemo(() => {
    return clues.filter((c) => c.isCorrect).length;
  }, [clues]);

  const loadClues = async () => {
    setIsLoading(true);
    setIsFinished(false);
    setClues([]);
    try {
      const { terms } = await generateEnvironmentalTerms({ count: 6 });
      const data = await generateCrosswordClues({
        terms: terms,
      });
      const cluesWithState = data.clues.map((clue) => ({
        ...clue,
        userAnswer: '',
        isCorrect: null,
      }));
      setClues(cluesWithState);
    } catch (error) {
      console.error('Failed to load clues:', error);
      toast({
        title: 'Error',
        description: 'Failed to load crossword clues. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadClues();
  }, []);

  const handleInputChange = (index: number, value: string) => {
    const newClues = [...clues];
    newClues[index].userAnswer = value;
    setClues(newClues);
  };

  const checkAnswers = () => {
    const checkedClues = clues.map((clue) => ({
      ...clue,
      isCorrect:
        clue.userAnswer.toUpperCase().trim() === clue.term.toUpperCase(),
    }));
    setClues(checkedClues);
    setIsFinished(true);
  };

  if (isLoading) {
    return <CrosswordLoadingSkeleton />;
  }
  
  if (isFinished) {
    return <CrosswordFinishedScreen score={score} total={clues.length} onPlayAgain={loadClues} />
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Eco Crossword</CardTitle>
          <CardDescription>
            Fill in the answers based on the clues provided.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-4 text-primary">Clues</h3>
              <ul className="space-y-4">
                {clues.map((c, index) => (
                  <li key={index}>
                    <p className="font-semibold">
                      {index + 1}. {c.clue} ({c.term.length} letters)
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4 text-primary">Answers</h3>
              <div className="space-y-2">
                {clues.map((c, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="font-semibold w-6">{index + 1}.</span>
                    <Input
                      value={c.userAnswer}
                      onChange={(e) => handleInputChange(index, e.target.value)}
                      maxLength={c.term.length}
                      className="font-mono uppercase"
                      style={{
                        width: `${c.term.length * 1.5}ch`,
                        minWidth: '100px',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={checkAnswers} className="w-full md:w-auto ml-auto">
            <Check className="mr-2 h-4 w-4" />
            Check Answers
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

const CrosswordLoadingSkeleton = () => (
  <div className="max-w-4xl mx-auto">
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-5/6" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-4/5" />
          <Skeleton className="h-6 w-5/6" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-3/4" />
        </div>
      </CardContent>
      <CardFooter>
        <Skeleton className="h-10 w-40 ml-auto" />
      </CardFooter>
    </Card>
  </div>
);

const CrosswordFinishedScreen = ({ score, total, onPlayAgain }: { score: number, total: number, onPlayAgain: () => void }) => {
  const percentage = Math.round((score / total) * 100);
  return (
    <Card className="max-w-2xl mx-auto text-center">
      <CardHeader>
        <div className="flex justify-center mb-4">
          <Trophy className="h-16 w-16 text-yellow-400" />
        </div>
        <CardTitle className="text-3xl font-bold">Puzzle Complete!</CardTitle>
        <CardDescription>You've finished the crossword. Here's your score.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold">{percentage}%</p>
        <p className="text-muted-foreground">You answered {score} out of {total} clues correctly.</p>
      </CardContent>
      <CardFooter>
        <Button onClick={onPlayAgain} className="w-full">
          <Repeat className="mr-2 h-4 w-4" /> Play Again
        </Button>
      </CardFooter>
    </Card>
  );
};
