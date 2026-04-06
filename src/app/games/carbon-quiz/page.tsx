'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Footprints, CheckCircle2, XCircle, RefreshCcw, Leaf, AlertCircle } from 'lucide-react';

interface Answer {
  text: string;
  score: number;
  isCorrect: boolean;
}

interface Question {
  id: number;
  question: string;
  answers: Answer[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    question: "How do you primarily commute to work or school?",
    answers: [
      { text: "Walking / Biking", score: 0, isCorrect: true },
      { text: "Public Transit", score: 10, isCorrect: false },
      { text: "Carpool", score: 20, isCorrect: false },
      { text: "Drive alone (Gas car)", score: 40, isCorrect: false },
    ]
  },
  {
    id: 2,
    question: "How many times a week do you eat meat?",
    answers: [
      { text: "Never (Vegan/Vegetarian)", score: 0, isCorrect: true },
      { text: "1-2 times", score: 10, isCorrect: false },
      { text: "3-5 times", score: 25, isCorrect: false },
      { text: "Every day", score: 40, isCorrect: false },
    ]
  },
  {
    id: 3,
    question: "How long is your average daily shower?",
    answers: [
      { text: "Under 5 minutes", score: 5, isCorrect: true },
      { text: "5-10 minutes", score: 15, isCorrect: false },
      { text: "10-15 minutes", score: 25, isCorrect: false },
      { text: "Over 15 minutes", score: 35, isCorrect: false },
    ]
  },
  {
    id: 4,
    question: "How often do you fly for leisure per year?",
    answers: [
      { text: "Never", score: 0, isCorrect: true },
      { text: "Once (short haul)", score: 20, isCorrect: false },
      { text: "1-2 times (long haul)", score: 50, isCorrect: false },
      { text: "3+ times", score: 80, isCorrect: false },
    ]
  },
  {
    id: 5,
    question: "How energy efficient is your home?",
    answers: [
      { text: "Solar + high efficiency", score: 0, isCorrect: true },
      { text: "LEDs & smart thermostat", score: 10, isCorrect: false },
      { text: "Standard appliances", score: 25, isCorrect: false },
      { text: "Poor insulation & old lights", score: 40, isCorrect: false },
    ]
  }
];

export default function CarbonQuizGame() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);

  const startQuiz = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setIsFinished(false);
    setSelectedAnswerIndex(null);
  };

  const handleAnswer = (answerIndex: number) => {
    if (selectedAnswerIndex !== null) return; // Prevent double clicking

    setSelectedAnswerIndex(answerIndex);
    const selectedAnswer = QUESTIONS[currentQuestionIndex].answers[answerIndex];
    setScore(prev => prev + selectedAnswer.score);

    // Delay progression to show the feedback
    setTimeout(() => {
        if (currentQuestionIndex < QUESTIONS.length - 1) {
          setCurrentQuestionIndex(prev => prev + 1);
          setSelectedAnswerIndex(null);
        } else {
          setIsFinished(true);
        }
    }, 1500);
  };

  const currentQuestion = QUESTIONS[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / QUESTIONS.length) * 100;

  const getResult = () => {
    if (score < 50) return { category: 'Eco Champion', icon: Leaf, color: 'text-green-500', desc: "Amazing job! Your carbon footprint is exceptionally low. Keep leading the way." };
    if (score < 120) return { category: 'Average Footprint', icon: Footprints, color: 'text-yellow-500', desc: "You're doing okay, but there's room for improvement! Try reducing meat consumption or carpooling." };
    return { category: 'High Footprint', icon: AlertCircle, color: 'text-red-500', desc: "Your carbon footprint is quite high. Consider significant lifestyle changes like flying less and using public transit." };
  };

  const result = getResult();

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Card className="bg-card shadow-xl border-t-4 border-t-orange-500">
        <CardHeader className="text-center border-b pb-6">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
            <Footprints className="h-8 w-8 text-orange-500" /> Carbon Footprint Quiz
          </CardTitle>
          <CardDescription className="text-lg mt-2">
            Select the most eco-friendly answer to reduce your footprint score!
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          {!isFinished ? (
            <div>
              <div className="mb-6">
                <div className="flex justify-between text-sm text-muted-foreground mb-2 font-bold">
                  <span>Question {currentQuestionIndex + 1} of {QUESTIONS.length}</span>
                  <span>{Math.round(progress)}% Completed</span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>

              <h3 className="text-2xl font-bold mb-8 text-center">{currentQuestion.question}</h3>

              <div className="flex flex-col gap-4">
                {currentQuestion.answers.map((ans, i) => {
                  
                  // Calculate dynamic styling for the feedback states
                  const isSelected = selectedAnswerIndex === i;
                  const hasAnswered = selectedAnswerIndex !== null;
                  
                  let buttonStyle = "hover:bg-slate-100 dark:hover:bg-slate-800 border-border";
                  let Icon = null;

                  if (hasAnswered) {
                     if (ans.isCorrect) {
                        buttonStyle = "bg-green-500 text-white border-green-600 shadow-md scale-[1.02] ring-2 ring-green-300";
                        Icon = CheckCircle2;
                     } else if (isSelected && !ans.isCorrect) {
                        buttonStyle = "bg-red-500 text-white border-red-600 shadow-md";
                        Icon = XCircle;
                     } else {
                        buttonStyle = "opacity-40 grayscale";
                     }
                  }

                  return (
                      <Button 
                        key={i} 
                        variant="outline" 
                        disabled={hasAnswered}
                        className={`h-auto py-6 px-6 text-lg justify-between transition-all duration-300 text-left ${buttonStyle}`}
                        onClick={() => handleAnswer(i)}
                      >
                        <span className="font-semibold">{ans.text}</span>
                        {Icon && <Icon className="h-6 w-6 animate-in zoom-in" />}
                      </Button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 space-y-6 animate-in fade-in zoom-in duration-500">
              <result.icon className={`h-24 w-24 mx-auto ${result.color}`} />
              
              <h2 className={`text-4xl font-extrabold ${result.color}`}>{result.category}</h2>
              
               <div className="bg-secondary/50 p-6 rounded-3xl mx-auto max-w-md my-8 relative overflow-hidden border">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                   <Footprints className="h-32 w-32" />
                </div>
                <p className="text-muted-foreground text-sm uppercase font-bold tracking-wider mb-2">Total Carbon Score</p>
                <div className="text-6xl font-black text-primary">{score}</div>
                <p className="text-xs text-muted-foreground mt-2 font-semibold bg-primary/10 inline-block px-3 py-1 rounded-full">Lower score is better!</p>
              </div>

              <p className="text-xl leading-relaxed text-muted-foreground max-w-lg mx-auto">{result.desc}</p>
              
              <Button size="lg" onClick={startQuiz} className="mt-8 bg-orange-600 hover:bg-orange-700 text-white shadow-lg hover:scale-105 transition-transform">
                <RefreshCcw className="mr-2 h-5 w-5" /> Retake Quiz
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
