'use client';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, ScanLine, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Activity {
  name: string;
  emoji: string;
  co2: number; // positive = emission, negative = sequestration
  category: string;
  explanation: string;
}

const ACTIVITIES: Activity[] = [
  { name: 'Drive a Car (1yr)', emoji: '🚗', co2: 4.6, category: 'Transport', explanation: 'The average car emits ~4.6 tonnes of CO2 per year.' },
  { name: 'Long-haul Flight', emoji: '✈️', co2: 2.9, category: 'Transport', explanation: 'A round-trip transatlantic flight emits ~2.9 tonnes CO2 equivalent per passenger.' },
  { name: 'Plant a Forest (1 acre)', emoji: '🌲', co2: -3.7, category: 'Nature', explanation: 'One acre of forest sequesters ~3.7 tonnes of CO2 per year.' },
  { name: 'Solar Panel (home)', emoji: '☀️', co2: -1.5, category: 'Energy', explanation: 'A typical home solar array offsets ~1.5 tonnes of CO2 per year.' },
  { name: 'Eat Beef (1yr)', emoji: '🥩', co2: 2.0, category: 'Food', explanation: 'A diet high in beef adds roughly 2 tonnes of CO2e per year.' },
  { name: 'Go Vegan (1yr)', emoji: '🥗', co2: -1.3, category: 'Food', explanation: 'Switching to a plant-based diet saves ~1.3 tonnes CO2e per year.' },
  { name: 'Coal Power (1yr home)', emoji: '⚫', co2: 7.2, category: 'Energy', explanation: 'Powering a home with coal generates ~7.2 tonnes of CO2 per year.' },
  { name: 'Wind Power (1yr home)', emoji: '💨', co2: -6.9, category: 'Energy', explanation: 'Wind power for a home avoids ~6.9 tonnes of CO2 vs coal.' },
  { name: 'Buy Fast Fashion (1yr)', emoji: '👕', co2: 0.7, category: 'Consumption', explanation: 'Fast fashion produces ~700kg CO2 per consumer per year globally.' },
  { name: 'Recycle & Compost', emoji: '♻️', co2: -0.5, category: 'Waste', explanation: 'Active recycling and composting saves ~500kg CO2e per year.' },
];

interface Level { title: string; target: number; activities: string[]; hint: string; }

const LEVELS: Level[] = [
  {
    title: 'Home Carbon Balance',
    target: 0,
    activities: ['Drive a Car (1yr)', 'Wind Power (1yr home)', 'Plant a Forest (1 acre)', 'Eat Beef (1yr)', 'Go Vegan (1yr)'],
    hint: 'Select exactly the combination of activities that adds to net-zero carbon (0.0 tonnes).',
  },
  {
    title: 'Lifestyle Net-Zero',
    target: 0,
    activities: ['Long-haul Flight', 'Solar Panel (home)', 'Plant a Forest (1 acre)', 'Eat Beef (1yr)', 'Go Vegan (1yr)', 'Recycle & Compost'],
    hint: 'A round-trip flight has a big carbon cost. Can you offset it fully?',
  },
  {
    title: 'National Policy Mix',
    target: 0,
    activities: ['Coal Power (1yr home)', 'Wind Power (1yr home)', 'Drive a Car (1yr)', 'Plant a Forest (1 acre)', 'Solar Panel (home)', 'Buy Fast Fashion (1yr)'],
    hint: 'Policy makers need to offset every tonne of coal power. Find the right combination!',
  },
];

export default function CarbonBudgetPage() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const level = LEVELS[levelIdx];

  const startGame = useCallback((idx = 0) => {
    setLevelIdx(idx);
    setSelected(new Set());
    setSubmitted(false);
    setStarted(true);
    setCompleted(false);
  }, []);

  const toggle = (name: string) => {
    if (submitted) return;
    setSelected(s => {
      const ns = new Set(s);
      ns.has(name) ? ns.delete(name) : ns.add(name);
      return ns;
    });
  };

  const getTotal = () => {
    let sum = 0;
    selected.forEach(name => { const a = ACTIVITIES.find(ac => ac.name === name); if (a) sum += a.co2; });
    return Math.round(sum * 10) / 10;
  };

  const total = getTotal();
  const isNetZero = total === 0;

  const submit = () => {
    setSubmitted(true);
    if (isNetZero) setScore(s => s + 150);
  };

  const next = () => {
    if (levelIdx + 1 < LEVELS.length) startGame(levelIdx + 1);
    else setCompleted(true);
  };

  const levelActivities = level.activities.map(name => ACTIVITIES.find(a => a.name === name)!).filter(Boolean);

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link>
        </Button>
        <div className="flex items-center gap-2">
          <ScanLine className="h-6 w-6 text-stone-500" />
          <h1 className="text-2xl font-bold">Carbon Budget Puzzle</h1>
        </div>
      </div>

      {!started && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">⚖️</div>
          <h2 className="text-3xl font-black mb-4">Achieve Net-Zero Carbon!</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Select a combination of human activities and solutions so the total CO2 balance is exactly 0.0 tonnes — net-zero! Green activities sequester carbon, red ones emit it.</p>
          <Button size="lg" className="bg-stone-600 hover:bg-stone-700 text-white rounded-full px-12 py-6 text-lg" onClick={() => startGame(0)}>BALANCE THE BUDGET</Button>
        </Card>
      )}

      {started && !completed && (
        <div>
          <div className="flex justify-between mb-4">
            <div><h2 className="font-bold text-lg">{level.title}</h2><p className="text-sm text-muted-foreground">{level.hint}</p></div>
            <span className="text-xl font-black text-stone-500">{score} pts</span>
          </div>

          {/* Carbon Meter */}
          <Card className="p-4 mb-6 flex items-center gap-4">
            <span className="text-muted-foreground text-sm font-bold">NET CO₂:</span>
            <div className={cn('text-3xl font-black flex-1 text-center', total > 0 ? 'text-red-500' : total < 0 ? 'text-blue-500' : 'text-green-600')}>
              {total > 0 ? '+' : ''}{total} tonnes
            </div>
            <span className={cn('text-sm font-bold', isNetZero ? 'text-green-600' : 'text-muted-foreground')}>{isNetZero ? '✅ Net-Zero!' : 'Keep adjusting'}</span>
          </Card>

          <div className="space-y-3 mb-6">
            {levelActivities.map(act => {
              const isSel = selected.has(act.name);
              const isEmit = act.co2 > 0;
              return (
                <button key={act.name} onClick={() => toggle(act.name)} disabled={submitted}
                  className={cn('w-full p-4 rounded-xl border-2 flex items-center gap-4 text-left transition-all',
                    isSel ? (isEmit ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-green-500 bg-green-50 dark:bg-green-900/20') : 'border-border bg-card hover:border-stone-400')}>
                  <span className="text-3xl">{act.emoji}</span>
                  <div className="flex-1">
                    <p className="font-bold">{act.name}</p>
                    <p className="text-xs text-muted-foreground">{act.explanation}</p>
                  </div>
                  <span className={cn('text-lg font-black', isEmit ? 'text-red-500' : 'text-green-600')}>
                    {act.co2 > 0 ? '+' : ''}{act.co2}t
                  </span>
                </button>
              );
            })}
          </div>

          {submitted && (
            <div className={cn('p-4 rounded-xl mb-4 font-bold text-lg flex items-center gap-2', isNetZero ? 'bg-green-100 dark:bg-green-900/30 text-green-700' : 'bg-red-100 dark:bg-red-900/30 text-red-700')}>
              {isNetZero ? <><CheckCircle /> Net-Zero! +150 pts</> : <><XCircle /> Total is {total}t, not 0. Try again!</>}
            </div>
          )}

          <div className="flex gap-3">
            {!submitted
              ? <Button className="w-full" onClick={submit} disabled={selected.size === 0}>SUBMIT</Button>
              : isNetZero
                ? <Button className="w-full" onClick={next}>{levelIdx + 1 < LEVELS.length ? 'Next Level →' : 'Finish'}</Button>
                : <Button variant="outline" className="w-full" onClick={() => { setSubmitted(false); setSelected(new Set()); }}>Try Again</Button>
            }
          </div>
        </div>
      )}

      {completed && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🌍</div>
          <h2 className="text-4xl font-black mb-2">Carbon Neutral Champion!</h2>
          <div className="text-5xl font-black text-green-600 my-6">{score} pts</div>
          <Button onClick={() => startGame(0)} size="lg" className="rounded-full px-12"><RefreshCw className="mr-2" /> Play Again</Button>
        </Card>
      )}
    </div>
  );
}
