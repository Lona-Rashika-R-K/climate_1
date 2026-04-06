'use client';

import {
  generateTrueFalseChallenge,
  type GenerateTrueFalseChallengeOutput,
} from '@/ai/flows/generate-true-false-challenge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Repeat, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';

type Statement = GenerateTrueFalseChallengeOutput['statements'][0];

export default function TrueFalsePage() {
  const [statements, setStatements] = useState<Statement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const { toast } = useToast();

  const isAnswered = userAnswer !== null;

  const loadStatements = async () => {
    setIsLoading(true);
    setIsFinished(false);
    setCurrentIndex(0);
    setScore(0);
    setUserAnswer(null);
    try {
      const data = await generateTrueFalseChallenge({ numberOfQuestions: 5 });
      setStatements(data.statements);
    } catch (error) {
      console.error('Failed to load statements:', error);
      toast({
        title: 'Error',
        description: 'Failed to load challenges. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStatements();
  }, []);

  const handleAnswer = (answer: boolean) => {
    if (isAnswered) return;
    setUserAnswer(answer);
    if (answer === statements[currentIndex].isTrue) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < statements.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setUserAnswer(null);
    } else {
      setIsFinished(true);
    }
  };

  if (isLoading) {
    return <GameLoadingSkeleton />;
  }

  if (isFinished) {
    return (
      <GameFinishedScreen
        score={score}
        total={statements.length}
        onPlayAgain={loadStatements}
      />
    );
  }

  if (statements.length === 0) {
    return (
      <div className="text-center">
        <p>No challenges available. Try reloading.</p>
        <Button onClick={loadStatements} className="mt-4">
          <Repeat className="mr-2 h-4 w-4" /> Try Again
        </Button>
      </div>
    );
  }

  const currentStatement = statements[currentIndex];
  const progress = ((currentIndex + 1) / statements.length) * 100;

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            True or False Challenge
          </CardTitle>
          <CardDescription>
            Statement {currentIndex + 1} of {statements.length}
          </CardDescription>
          <Progress value={progress} className="mt-2" />
        </CardHeader>
        <CardContent>
          <p className="text-xl font-medium text-center mb-8 bg-secondary p-6 rounded-lg">
            &quot;{currentStatement.statement}&quot;
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Button
              size="lg"
              className="h-16 text-lg bg-green-500 hover:bg-green-600"
              onClick={() => handleAnswer(true)}
              disabled={isAnswered}
            >
              <CheckCircle className="mr-2" /> True
            </Button>
            <Button
              size="lg"
              variant="destructive"
              className="h-16 text-lg"
              onClick={() => handleAnswer(false)}
              disabled={isAnswered}
            >
              <XCircle className="mr-2" /> False
            </Button>
          </div>
          {isAnswered && (
            <Alert
              className="mt-6"
              variant={
                userAnswer === currentStatement.isTrue ? 'default' : 'destructive'
              }
            >
              {userAnswer === currentStatement.isTrue ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              <AlertTitle>
                {userAnswer === currentStatement.isTrue ? 'Correct!' : 'Incorrect!'} The statement is{' '}
                {currentStatement.isTrue ? 'True' : 'False'}.
              </AlertTitle>
              <AlertDescription>
                {currentStatement.explanation}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter>
          {isAnswered && (
            <Button onClick={handleNext} className="w-full">
              Next Statement
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

const GameLoadingSkeleton = () => (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-full mt-2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24 w-full mb-8" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
  
const GameFinishedScreen = ({
  score,
  total,
  onPlayAgain,
}: {
  score: number;
  total: number;
  onPlayAgain: () => void;
}) => {
  const percentage = Math.round((score / total) * 100);
  return (
    <Card className="max-w-2xl mx-auto text-center">
      <CardHeader>
        <div className="flex justify-center mb-4">
          <Trophy className="h-16 w-16 text-yellow-400" />
        </div>
        <CardTitle className="text-3xl font-bold">Challenge Complete!</CardTitle>
        <CardDescription>
          You've finished the challenge. Here's how you did.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold">
          {percentage}%
        </p>
        <p className="text-muted-foreground">
          You got {score} out of {total} statements correct.
        </p>
      </CardContent>
      <CardFooter>
        <Button onClick={onPlayAgain} className="w-full">
          <Repeat className="mr-2 h-4 w-4" /> Play Again
        </Button>
      </CardFooter>
    </Card>
  );
};
