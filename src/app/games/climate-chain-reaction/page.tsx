'use client';

import { generateClimateChainReactionScenarios } from '@/ai/flows/generate-climate-chain-reaction-scenario';
import type { GenerateClimateChainReactionScenarioOutput as Scenario } from '@/ai/flows/generate-climate-chain-reaction-scenario';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, XCircle, Repeat, Trophy, CloudCog } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';

const TOTAL_ROUNDS = 5;

export default function ClimateChainReactionPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const { toast } = useToast();

  const loadScenarios = async () => {
    setIsLoading(true);
    try {
      const data = await generateClimateChainReactionScenarios({ count: TOTAL_ROUNDS });
      setScenarios(data.scenarios);
      setCurrentScenario(data.scenarios[0]);
      setCurrentRound(1);
    } catch (error) {
      console.error('Failed to load scenarios:', error);
      toast({
        title: 'Error',
        description: 'Failed to load new scenarios. Please try again.',
        variant: 'destructive',
      });
      setScenarios([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const startNewGame = () => {
    setIsFinished(false);
    setScore(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    loadScenarios();
  };

  useEffect(() => {
    startNewGame();
  }, []);

  const handleAnswerSubmit = () => {
    if (!selectedAnswer || !currentScenario) return;
    const selectedOption = currentScenario.options.find(opt => opt.text === selectedAnswer);
    if (selectedOption?.isCorrect) {
      setScore(score + 1);
    }
    setIsAnswered(true);
  };

  const handleNext = () => {
    if (currentRound < TOTAL_ROUNDS) {
      const nextRound = currentRound + 1;
      setCurrentRound(nextRound);
      setCurrentScenario(scenarios[nextRound - 1]);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
    }
  };

  if (isLoading && scenarios.length === 0) {
    return <GameLoadingSkeleton />;
  }

  if (isFinished) {
    return (
      <GameFinishedScreen
        score={score}
        total={TOTAL_ROUNDS}
        onPlayAgain={startNewGame}
      />
    );
  }
  
  if (!currentScenario) {
     return (
      <div className="text-center">
        <p>Could not load a scenario. Try reloading.</p>
        <Button onClick={startNewGame} className="mt-4">
          <Repeat className="mr-2 h-4 w-4" /> Try Again
        </Button>
      </div>
    );
  }

  const progress = (currentRound / TOTAL_ROUNDS) * 100;
  const correctAnswer = currentScenario.options.find(opt => opt.isCorrect)?.text;

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold flex items-center gap-2">
            <CloudCog /> Climate Chain Reaction
          </CardTitle>
          <CardDescription>
            Round {currentRound} of {TOTAL_ROUNDS}
          </CardDescription>
          <Progress value={progress} className="mt-2" />
        </CardHeader>
        <CardContent>
          <p className="text-lg font-semibold mb-6 text-center bg-secondary p-4 rounded-md">
            {currentScenario.scenario}
          </p>
          <RadioGroup
            value={selectedAnswer ?? ''}
            onValueChange={setSelectedAnswer}
            disabled={isAnswered}
          >
            {currentScenario.options.map((option, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-3 rounded-md border border-transparent has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/10"
              >
                <RadioGroupItem value={option.text} id={`option-${index}`} />
                <Label
                  htmlFor={`option-${index}`}
                  className="text-base cursor-pointer"
                >
                  {option.text}
                </Label>
              </div>
            ))}
          </RadioGroup>
          {isAnswered && (
            <Alert
              className="mt-6"
              variant={
                selectedAnswer === correctAnswer ? 'default' : 'destructive'
              }
            >
              {selectedAnswer === correctAnswer ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              <AlertTitle>
                {selectedAnswer === correctAnswer
                  ? 'Correct Deduction!'
                  : 'Not the most immediate effect...'}
              </AlertTitle>
              <AlertDescription>
                {currentScenario.explanation}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter>
          {isAnswered ? (
            <Button onClick={handleNext} className="w-full">
              {currentRound < TOTAL_ROUNDS ? 'Next Scenario' : 'Finish Game'}
            </Button>
          ) : (
            <Button
              onClick={handleAnswerSubmit}
              className="w-full"
              disabled={!selectedAnswer || isLoading}
            >
              Confirm Effect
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
          <Skeleton className="h-20 w-full mb-6" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-full" />
        </CardFooter>
      </Card>
    </div>
  );

const GameFinishedScreen = ({ score, total, onPlayAgain }: { score: number, total: number, onPlayAgain: () => void; }) => {
  const percentage = Math.round((score / total) * 100);
  return (
    <Card className="max-w-2xl mx-auto text-center">
      <CardHeader>
        <div className="flex justify-center mb-4">
          <Trophy className="h-16 w-16 text-yellow-400" />
        </div>
        <CardTitle className="text-3xl font-bold">Challenge Complete!</CardTitle>
        <CardDescription>
          You've analyzed the chain reactions. Here is your score.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold">
          {percentage}%
        </p>
        <p className="text-muted-foreground">
          You correctly identified the immediate effect in {score} out of {total} scenarios.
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
