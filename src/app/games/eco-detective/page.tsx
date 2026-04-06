'use client';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Microscope, RefreshCw, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface DetectivePuzzle {
  id: string;
  title: string;
  story: string;
  categories: { name: string; options: string[] }[];
  solution: string[]; // solution[i] = index into options[i] for the CORRECT item
  clues: string[];
}

const PUZZLES: DetectivePuzzle[] = [
  {
    id: 'river',
    title: 'The Poisoned River',
    story: 'Three factories border the Crystal River. Each releases a different chemical, and one is responsible for the ecological collapse. Use the clues to identify: Which Factory? Which Chemical? Which River Section?',
    categories: [
      { name: 'Factory', options: ['EcoPrint', 'MetalCo', 'AgriMax'] },
      { name: 'Chemical', options: ['Mercury', 'Nitrates', 'Benzene'] },
      { name: 'River Section', options: ['Upstream', 'Midstream', 'Downstream'] }
    ],
    solution: [1, 0, 0], // MetalCo, Mercury, Upstream
    clues: [
      'Mercury was found in the Upstream section.',
      'EcoPrint does not use Mercury in its production process.',
      'AgriMax is located in the Downstream section, and primarily releases Nitrates.',
      'MetalCo is not in the Downstream section.',
      'The factory in the Upstream section is the primary polluter.',
    ]
  },
  {
    id: 'air',
    title: 'City Air Crisis',
    story: 'Three industrial plants are under investigation for dangerous air quality on three different days. Identify: Which Plant? Which Pollutant? Which Day?',
    categories: [
      { name: 'Plant', options: ['SteelWorks', 'ChemPlex', 'PowerGen'] },
      { name: 'Pollutant', options: ['PM2.5', 'SO₂', 'NOₓ'] },
      { name: 'Day', options: ['Monday', 'Wednesday', 'Friday'] },
    ],
    solution: [2, 2, 1], // PowerGen, NOx, Wednesday
    clues: [
      'SteelWorks was operational on Monday and released PM2.5.',
      'ChemPlex released SO₂ on Friday.',
      'NOₓ levels spiked on Wednesday.',
      'PowerGen was not operational on Monday.',
      'The plant that released NOₓ is not SteelWorks or ChemPlex.',
    ]
  },
];

export default function EcoDetectivePage() {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [selections, setSelections] = useState<number[]>([0, 0, 0]);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const puzzle = PUZZLES[puzzleIdx];

  const startGame = useCallback(() => {
    setPuzzleIdx(0);
    setSelections([0, 0, 0]);
    setSubmitted(false);
    setScore(0);
    setStarted(true);
    setCompleted(false);
  }, []);

  const select = (catIdx: number, optIdx: number) => {
    if (submitted) return;
    setSelections(s => s.map((v, i) => i === catIdx ? optIdx : v));
  };

  const check = () => setSubmitted(true);

  const isCorrect = () => JSON.stringify(selections) === JSON.stringify(puzzle.solution);

  const next = () => {
    if (isCorrect()) setScore(s => s + 200);
    if (puzzleIdx + 1 >= PUZZLES.length) {
      setCompleted(true);
    } else {
      setPuzzleIdx(i => i + 1);
      setSelections([0, 0, 0]);
      setSubmitted(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Microscope className="h-6 w-6 text-rose-500" />
          <h1 className="text-2xl font-bold">Eco Detective</h1>
        </div>
      </div>

      {!started && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🔍</div>
          <h2 className="text-3xl font-black mb-4">Crack the Environmental Crime</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Read the clues carefully. Use logic deduction to match the correct factory, chemical, and location together. One wrong guess means you've got the wrong culprit!</p>
          <Button size="lg" className="bg-rose-500 hover:bg-rose-600 text-white rounded-full px-12 py-6 text-lg" onClick={startGame}>START INVESTIGATION</Button>
        </Card>
      )}

      {started && !completed && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-muted-foreground font-bold">Case {puzzleIdx + 1} / {PUZZLES.length}</span>
            <span className="text-xl font-black text-rose-500">{score} pts</span>
          </div>

          <Card className="p-5 mb-6">
            <h2 className="text-xl font-bold mb-2">🗂️ Case File: {puzzle.title}</h2>
            <p className="text-muted-foreground text-sm">{puzzle.story}</p>
          </Card>

          <Card className="p-5 mb-6">
            <h3 className="font-bold mb-3 text-sm uppercase text-muted-foreground">Evidence & Clues</h3>
            <ul className="space-y-2">
              {puzzle.clues.map((clue, i) => (
                <li key={i} className="flex gap-2 text-sm"><span className="text-rose-500 font-bold">{i + 1}.</span> {clue}</li>
              ))}
            </ul>
          </Card>

          <h3 className="font-bold text-sm uppercase text-muted-foreground mb-3">Your Conclusion:</h3>
          <div className="space-y-4 mb-6">
            {puzzle.categories.map((cat, catIdx) => (
              <div key={catIdx}>
                <p className="font-semibold mb-2">{cat.name}:</p>
                <div className="flex flex-wrap gap-2">
                  {cat.options.map((opt, optIdx) => (
                    <button key={optIdx} onClick={() => select(catIdx, optIdx)} disabled={submitted}
                      className={cn('px-4 py-2 rounded-lg border-2 font-semibold text-sm transition-all',
                        selections[catIdx] === optIdx ? 'bg-rose-500 text-white border-rose-500' : 'bg-card border-border hover:border-rose-300'
                      )}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {submitted && (
            <div className={cn('p-4 rounded-xl mb-4', isCorrect() ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300')}>
              <p className="font-bold flex items-center gap-2">
                {isCorrect() ? <><CheckCircle className="h-5 w-5" /> Case Solved! +200 pts</> : <>❌ Incorrect! Review the clues again.</>}
              </p>
              {!isCorrect() && (
                <p className="text-sm mt-2">Correct answer: {puzzle.categories.map((cat, i) => cat.options[puzzle.solution[i]]).join(' + ')}</p>
              )}
            </div>
          )}

          <div className="flex gap-3">
            {!submitted
              ? <Button className="w-full bg-rose-500 hover:bg-rose-600" onClick={check}>SUBMIT CONCLUSION</Button>
              : <Button className="w-full" onClick={next}>{puzzleIdx + 1 >= PUZZLES.length ? 'SEE RESULTS' : 'NEXT CASE →'}</Button>
            }
          </div>
        </div>
      )}

      {completed && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🏆</div>
          <h2 className="text-4xl font-black mb-2">Case Closed!</h2>
          <div className="text-5xl font-black text-rose-500 my-6">{score} pts</div>
          <Button onClick={startGame} size="lg" className="rounded-full px-12"><RefreshCw className="mr-2" /> New Investigation</Button>
        </Card>
      )}
    </div>
  );
}
