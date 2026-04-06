'use client';

import { generateQuickQuizQuestions } from '@/ai/flows/generate-quick-quiz-questions';
import type { GenerateQuickQuizQuestionsOutput } from '@/ai/flows/generate-quick-quiz-questions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, XCircle, Repeat, Trophy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';

type Question = GenerateQuickQuizQuestionsOutput['questions'][0];

export default function QuickQuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const { toast } = useToast();

  const loadQuestions = async () => {
    setIsLoading(true);
    setIsFinished(false);
    setCurrentQuestionIndex(0);
    setScore(0);
    setIsAnswered(false);
    setSelectedAnswer(null);
    try {
      const data = await generateQuickQuizQuestions({});
      setQuestions(data.questions);
    } catch (error) {
      console.error('Failed to load questions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load quiz questions. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const handleAnswerSubmit = () => {
    if (!selectedAnswer) return;
    if (selectedAnswer === questions[currentQuestionIndex].correctAnswer) {
      setScore(score + 1);
    }
    setIsAnswered(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
    }
  };

  if (isLoading) {
    return <QuizLoadingSkeleton />;
  }

  if (isFinished) {
    return (
      <QuizFinishedScreen
        score={score}
        total={questions.length}
        onPlayAgain={loadQuestions}
      />
    );
  }

  if (questions.length === 0) {
    return (
      <div className="text-center">
        <p>No questions available. Try reloading.</p>
        <Button onClick={loadQuestions} className="mt-4">
          <Repeat className="mr-2 h-4 w-4" /> Try Again
        </Button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Quick Quiz</CardTitle>
          <CardDescription>
            Question {currentQuestionIndex + 1} of {questions.length}
          </CardDescription>
          <Progress value={progress} className="mt-2" />
        </CardHeader>
        <CardContent>
          <p className="text-lg font-semibold mb-4">
            {currentQuestion.question}
          </p>
          <RadioGroup
            value={selectedAnswer ?? ''}
            onValueChange={setSelectedAnswer}
            disabled={isAnswered}
          >
            {currentQuestion.options.map((option, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-3 rounded-md border border-transparent has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/10"
              >
                <RadioGroupItem value={option} id={`option-${index}`} />
                <Label
                  htmlFor={`option-${index}`}
                  className="text-base cursor-pointer"
                >
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
          {isAnswered && (
            <Alert
              className="mt-6"
              variant={
                selectedAnswer === currentQuestion.correctAnswer
                  ? 'default'
                  : 'destructive'
              }
            >
              {selectedAnswer === currentQuestion.correctAnswer ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              <AlertTitle>
                {selectedAnswer === currentQuestion.correctAnswer
                  ? 'Correct!'
                  : 'Incorrect'}
              </AlertTitle>
              <AlertDescription>
                {currentQuestion.explanation}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter>
          {isAnswered ? (
            <Button onClick={handleNextQuestion} className="w-full">
              Next Question
            </Button>
          ) : (
            <Button
              onClick={handleAnswerSubmit}
              className="w-full"
              disabled={!selectedAnswer}
            >
              Submit Answer
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

const QuizLoadingSkeleton = () => (
  <div className="max-w-2xl mx-auto">
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-full mt-2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-6 w-full mb-4" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-3/4" />
        </div>
      </CardContent>
      <CardFooter>
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  </div>
);

const QuizFinishedScreen = ({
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
        <CardTitle className="text-3xl font-bold">Quiz Complete!</CardTitle>
        <CardDescription>
          You've finished the quiz. Here's how you did.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold">
          {percentage}%
        </p>
        <p className="text-muted-foreground">
          You answered {score} out of {total} questions correctly.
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
