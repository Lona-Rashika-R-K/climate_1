'use client';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Zap, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface GridCell { source: string | null; demand: number; }
interface EnergySource { name: string; emoji: string; output: number; color: string; }

const SOURCES: EnergySource[] = [
  { name: 'Solar', emoji: '☀️', output: 4, color: 'bg-yellow-400' },
  { name: 'Wind', emoji: '💨', output: 6, color: 'bg-sky-400' },
  { name: 'Hydro', emoji: '💧', output: 8, color: 'bg-blue-500' },
  { name: 'Biomass', emoji: '🌿', output: 3, color: 'bg-green-500' },
];

type Level = { grid: (number | null)[][]; title: string; target: number; hint: string; };

const LEVELS: Level[] = [
  {
    title: 'Village Grid', target: 20,
    hint: 'Place renewable sources so the total output equals exactly 20 MW for the village.',
    grid: [[null, null, null], [null, null, null], [null, null, null]],
  },
  {
    title: 'Medium City', target: 50,
    hint: 'Balance the city\'s 50 MW demand. Be precise — overproduction wastes resources too!',
    grid: Array(4).fill(null).map(() => Array(4).fill(null)),
  },
  {
    title: 'Smart Metropolis', target: 100,
    hint: 'Power the metropolis with exactly 100 MW. Mix sources wisely!',
    grid: Array(5).fill(null).map(() => Array(5).fill(null)),
  },
];

export default function EnergyGridPage() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [grid, setGrid] = useState<(string | null)[][]>(() => LEVELS[0].grid.map(r => [...r]));
  const [selectedSource, setSelectedSource] = useState<string | null>(SOURCES[0].name);
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [levelDone, setLevelDone] = useState(false);

  const level = LEVELS[levelIdx];

  const getTotalOutput = (g: (string | null)[][]) => {
    let total = 0;
    g.forEach(row => row.forEach(cell => {
      const src = SOURCES.find(s => s.name === cell);
      if (src) total += src.output;
    }));
    return total;
  };

  const current = getTotalOutput(grid);
  const diff = level.target - current;
  const perfect = diff === 0;

  const startGame = useCallback((idx = 0) => {
    setLevelIdx(idx);
    setGrid(LEVELS[idx].grid.map(r => [...r]));
    setSelectedSource(SOURCES[0].name);
    setStarted(true);
    setLevelDone(false);
  }, []);

  const clickCell = (r: number, c: number) => {
    if (levelDone) return;
    const newGrid = grid.map(row => [...row]);
    if (newGrid[r][c] === selectedSource) {
      newGrid[r][c] = null; // toggle off
    } else {
      newGrid[r][c] = selectedSource;
    }
    setGrid(newGrid);
  };

  const submit = () => {
    if (perfect) {
      setScore(s => s + 150);
      setLevelDone(true);
    }
  };

  const next = () => {
    if (levelIdx + 1 < LEVELS.length) {
      startGame(levelIdx + 1);
    } else {
      setStarted(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Zap className="h-6 w-6 text-amber-500" />
          <h1 className="text-2xl font-bold">Energy Grid Balancer</h1>
        </div>
      </div>

      {!started && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">⚡</div>
          <h2 className="text-3xl font-black mb-4">Balance the Renewable Grid!</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">Place renewable energy sources on grid slots. Each source contributes a fixed MW output. Match the city's demand target exactly — no more, no less!</p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {SOURCES.map(s => <span key={s.name} className="text-sm font-bold bg-muted rounded-lg px-3 py-2">{s.emoji} {s.name}: {s.output}MW</span>)}
          </div>
          <Button size="lg" className="bg-amber-500 hover:bg-amber-600 text-black rounded-full px-12 py-6 text-lg" onClick={() => startGame(0)}>START BALANCING</Button>
        </Card>
      )}

      {started && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="font-bold text-lg">{level.title}</h2>
              <p className="text-sm text-muted-foreground">{level.hint}</p>
            </div>
            <span className="text-xl font-black text-amber-500">{score} pts</span>
          </div>

          {/* Power meter */}
          <Card className="p-4 mb-4 flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between text-sm font-bold mb-1">
                <span>Output: {current} MW</span>
                <span>Target: {level.target} MW</span>
              </div>
              <div className="h-4 rounded-full bg-muted overflow-hidden">
                <div className={cn('h-full rounded-full transition-all', perfect ? 'bg-green-500' : current > level.target ? 'bg-red-500' : 'bg-amber-400')}
                  style={{ width: `${Math.min((current / level.target) * 100, 100)}%` }} />
              </div>
            </div>
            <div className={cn('text-xl font-black', perfect ? 'text-green-500' : diff > 0 ? 'text-amber-500' : 'text-red-500')}>
              {diff > 0 ? `+${diff} needed` : diff < 0 ? `${Math.abs(diff)} over` : '✓ Perfect'}
            </div>
          </Card>

          {/* Source Selector */}
          <div className="flex gap-2 mb-4">
            {SOURCES.map(src => (
              <button key={src.name} onClick={() => setSelectedSource(src.name)}
                className={cn('flex-1 p-3 rounded-xl border-2 flex flex-col items-center text-sm font-bold transition-all',
                  selectedSource === src.name ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30' : 'border-border bg-card hover:border-amber-300')}>
                <span className="text-2xl">{src.emoji}</span>
                <span>{src.output}MW</span>
              </button>
            ))}
            <button onClick={() => setSelectedSource(null)}
              className={cn('flex-1 p-3 rounded-xl border-2 flex flex-col items-center text-sm font-bold transition-all',
                selectedSource === null ? 'border-red-500 bg-red-50 dark:bg-red-900/30' : 'border-border bg-card hover:border-red-300')}>
              <span className="text-2xl">🗑️</span>
              <span>Erase</span>
            </button>
          </div>

          {/* Grid */}
          <div className="mb-4">
            {grid.map((row, r) => (
              <div key={r} className="flex gap-2 mb-2 justify-center">
                {row.map((cell, c) => {
                  const src = SOURCES.find(s => s.name === cell);
                  return (
                    <button key={c} onClick={() => clickCell(r, c)}
                      className={cn('w-16 h-16 rounded-xl border-2 flex items-center justify-center text-3xl transition-all active:scale-90 hover:border-amber-400',
                        cell ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300' : 'bg-muted border-border')}>
                      {src?.emoji || ''}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {levelDone ? (
            <div className="p-4 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-700 font-bold flex items-center justify-between">
              <div className="flex items-center gap-2"><CheckCircle /> Level Complete! +150 pts</div>
              <Button onClick={next}>{levelIdx + 1 < LEVELS.length ? 'Next Level →' : 'Done!'}</Button>
            </div>
          ) : (
            <Button className="w-full bg-amber-500 hover:bg-amber-600 text-black" disabled={!perfect} onClick={submit}>
              {perfect ? '✓ Submit Perfect Solution' : `Need ${diff > 0 ? diff + ' more MW' : Math.abs(diff) + ' MW less'}`}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
