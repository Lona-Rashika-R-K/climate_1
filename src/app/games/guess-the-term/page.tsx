'use client';

import {
  generateTermHints,
  type GenerateTermHintsOutput,
} from '@/ai/flows/generate-term-hints';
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
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Check, Lightbulb, Loader2, Repeat, Send, Trophy, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function GuessTheTermPage() {
  const [term, setTerm] = useState('');
  const [hints, setHints] = useState<string[]>([]);
  const [guess, setGuess] = useState('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isStarting, setIsStarting] = useState(true);
  const { toast } = useToast();

  const startNewGame = async () => {
    setIsStarting(true);
    setTerm('');
    setHints([]);
    setGuess('');
    setIsCorrect(null);
    setIsFinished(false);
    setIsSubmitting(false);
    setIsLoadingHint(false);

    try {
      const { terms } = await generateEnvironmentalTerms({ count: 1 });
      if (terms.length > 0) {
        setTerm(terms[0]);
      } else {
        throw new Error('AI did not return any terms.');
      }
    } catch (error) {
      console.error('Failed to fetch new term:', error);
      toast({
        title: 'Error',
        description: 'Could not fetch a new term. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsStarting(false);
    }
  };

  useEffect(() => {
    startNewGame();
  }, []);
  
  const getHint = async () => {
    if(isFinished) return;
    setIsLoadingHint(true);
    try {
      const response = await generateTermHints({ term, existingHints: hints });
      setHints(response.hints);
    } catch (error) {
      console.error('Failed to get hint:', error);
      toast({
        title: 'Error',
        description: 'Could not fetch a new hint. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingHint(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess || isFinished) return;
    
    setIsSubmitting(true);
    const correct = guess.trim().toLowerCase() === term.toLowerCase();
    setIsCorrect(correct);
    if (correct) {
      setIsFinished(true);
    } else {
      toast({
        title: "Not quite!",
        description: "That's not the right term. Try another guess or get a new hint.",
        variant: 'destructive'
      });
    }
    setIsSubmitting(false);
  };

  const handleReveal = () => {
    setIsCorrect(false);
    setIsFinished(true);
  }

  if (isStarting) {
    return (
      <div className="flex justify-center items-center h-48">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2 text-muted-foreground">Starting new game...</p>
      </div>
    );
  }

  if (isFinished) {
    return isCorrect 
      ? <GameWonScreen term={term} hintsUsed={hints.length} onPlayAgain={startNewGame} />
      : <GameLostScreen term={term} onPlayAgain={startNewGame} />;
  }

  if (!term && !isStarting) {
    return (
       <div className="flex flex-col justify-center items-center h-48 text-center">
        <p className="text-destructive font-semibold">Could not start game.</p>
        <p className="text-muted-foreground mb-4">There was an error fetching a new term.</p>
        <Button onClick={startNewGame}>
            <Repeat className="mr-2 h-4 w-4" /> Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Guess the Term</CardTitle>
          <CardDescription>
            Use the hints to guess the environmental term. Good luck!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Hints:</h3>
            {hints.length > 0 ? (
              <ul className="space-y-2 list-disc list-inside bg-secondary p-4 rounded-md">
                {hints.map((hint, index) => (
                  <li key={index} className="text-muted-foreground">{hint}</li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">Click "Get Hint" to start.</p>
            )}
            <Button onClick={getHint} disabled={isLoadingHint || isFinished}>
              {isLoadingHint ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Lightbulb className="mr-2 h-4 w-4" />
              )}
              Get Hint
            </Button>
          </div>
          <form onSubmit={handleSubmit} className="mt-8">
            <label htmlFor="guess-input" className="font-semibold text-lg">Your Guess:</label>
            <div className="flex w-full items-center space-x-2 mt-2">
              <Input
                id="guess-input"
                type="text"
                placeholder="Enter the term..."
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                disabled={isFinished}
              />
              <Button type="submit" disabled={isSubmitting || !guess || isFinished}>
                <Send className="mr-2 h-4 w-4" /> Submit
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col items-start !pt-6">
            <p className="text-sm text-muted-foreground">Score is based on the number of hints used. Fewer hints, better score!</p>
             <Button variant="link" className="p-0 h-auto mt-2 text-destructive" onClick={handleReveal}>
                I give up, reveal the answer
             </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

const GameWonScreen = ({ term, hintsUsed, onPlayAgain }: { term: string, hintsUsed: number, onPlayAgain: () => void }) => {
    const score = Math.max(100 - hintsUsed * 10, 10);
  return (
    <Card className="max-w-2xl mx-auto text-center">
      <CardHeader>
        <div className="flex justify-center mb-4">
          <Trophy className="h-16 w-16 text-yellow-400" />
        </div>
        <CardTitle className="text-3xl font-bold">You Guessed It!</CardTitle>
        <CardDescription>The correct term was indeed <span className="font-bold text-primary">{term}</span>.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold">{score} <span className="text-lg text-muted-foreground">points</span></p>
        <p className="text-muted-foreground">You used {hintsUsed} hint{hintsUsed !== 1 ? 's' : ''}.</p>
      </CardContent>
      <CardFooter>
        <Button onClick={onPlayAgain} className="w-full">
          <Repeat className="mr-2 h-4 w-4" /> Play Again
        </Button>
      </CardFooter>
    </Card>
  );
}

const GameLostScreen = ({ term, onPlayAgain }: { term: string; onPlayAgain: () => void }) => {
  return (
    <Card className="max-w-2xl mx-auto text-center">
      <CardHeader>
        <div className="flex justify-center mb-4">
          <XCircle className="h-16 w-16 text-destructive" />
        </div>
        <CardTitle className="text-3xl font-bold">Better Luck Next Time!</CardTitle>
        <CardDescription>
          The correct term was <span className="font-bold text-primary">{term}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Don't worry, keep learning and you'll get it next time!</p>
      </CardContent>
      <CardFooter>
        <Button onClick={onPlayAgain} className="w-full">
          <Repeat className="mr-2 h-4 w-4" /> Play Again
        </Button>
      </CardFooter>
    </Card>
  );
};
