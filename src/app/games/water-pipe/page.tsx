'use client';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Route, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// Pipe tile types: 0=empty, 1=straight H, 2=straight V, 3=curve TL, 4=curve TR, 5=curve BL, 6=curve BR, 7=T-shape
// Each tile has connections: [top, right, bottom, left]
const PIPE_CONNECTIONS: Record<number, boolean[]> = {
  0: [false, false, false, false], // empty
  1: [false, true, false, true],   // straight H ─
  2: [true, false, true, false],   // straight V │
  3: [true, true, false, false],   // curve top-right ┘  (connects top and right)
  4: [true, false, false, true],   // curve top-left └  (connects top and left)
  5: [false, true, true, false],   // curve bot-right ┐  (connects right and bottom)
  6: [false, false, true, true],   // curve bot-left ┌  (connects bottom and left)
};

const PIPE_EMOJI: Record<number, string> = {
  0: '·', 1: '─', 2: '│', 3: '┘', 4: '└', 5: '┐', 6: '┌',
};

type Level = {
  grid: number[][];
  start: [number, number];
  end: [number, number];
  locked: [number, number][];
  title: string;
  hint: string;
};

const LEVELS: Level[] = [
  {
    title: 'The First Pipe',
    hint: 'Route water from the left reservoir ( 💧 ) to the right farm ( 🌾 ).',
    start: [2, 0],
    end: [2, 4],
    locked: [[2, 0], [2, 4]],
    grid: [
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [1, 1, 2, 0, 1],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
    ],
  },
  {
    title: 'Around the Bend',
    hint: 'The path must bend. Rotate tiles to guide the water to the farm.',
    start: [0, 0],
    end: [4, 4],
    locked: [[0, 0], [4, 4]],
    grid: [
      [5, 1, 1, 1, 6],
      [2, 0, 0, 0, 2],
      [2, 0, 0, 0, 2],
      [2, 0, 0, 0, 2],
      [3, 1, 1, 1, 4],
    ],
  },
];

function rotatePipe(type: number): number {
  const cycle: Record<number, number> = { 0: 0, 1: 2, 2: 1, 3: 5, 4: 3, 5: 6, 6: 4 };
  return cycle[type] ?? type;
}

function isConnected(grid: number[][], start: [number, number], end: [number, number]): boolean {
  const rows = grid.length;
  const cols = grid[0].length;
  const visited = new Set<string>();
  const queue: [number, number][] = [start];

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (r === end[0] && c === end[1]) return true;

    const conns = PIPE_CONNECTIONS[grid[r][c]];
    // top
    if (conns[0] && r > 0 && PIPE_CONNECTIONS[grid[r-1][c]][2]) queue.push([r-1, c]);
    // right
    if (conns[1] && c < cols-1 && PIPE_CONNECTIONS[grid[r][c+1]][3]) queue.push([r, c+1]);
    // bottom
    if (conns[2] && r < rows-1 && PIPE_CONNECTIONS[grid[r+1][c]][0]) queue.push([r+1, c]);
    // left
    if (conns[3] && c > 0 && PIPE_CONNECTIONS[grid[r][c-1]][1]) queue.push([r, c-1]);
  }
  return false;
}

export default function WaterPipePage() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [grid, setGrid] = useState<number[][]>(() => LEVELS[0].grid.map(r => [...r]));
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const level = LEVELS[levelIdx];

  const startGame = useCallback(() => {
    setLevelIdx(0);
    setGrid(LEVELS[0].grid.map(r => [...r]));
    setScore(0);
    setStarted(true);
    setCompleted(false);
  }, []);

  const clickTile = (r: number, c: number) => {
    const isLocked = level.locked.some(([lr, lc]) => lr === r && lc === c);
    if (isLocked) return;

    const newGrid = grid.map(row => [...row]);
    newGrid[r][c] = rotatePipe(newGrid[r][c]);
    setGrid(newGrid);

    if (isConnected(newGrid, level.start, level.end)) {
      const pts = 150;
      setScore(s => s + pts);

      setTimeout(() => {
        if (levelIdx + 1 < LEVELS.length) {
          setLevelIdx(i => i + 1);
          setGrid(LEVELS[levelIdx + 1].grid.map(row => [...row]));
        } else {
          setCompleted(true);
        }
      }, 800);
    }
  };

  const solved = isConnected(grid, level.start, level.end);

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Route className="h-6 w-6 text-blue-500" />
          <h1 className="text-2xl font-bold">Water Pipe Puzzle</h1>
        </div>
      </div>

      {!started && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">💧</div>
          <h2 className="text-3xl font-black mb-4">Route the Water!</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Click pipe tiles to rotate them and build an unbroken path from the reservoir to the farm. Every drop of water is precious — don't waste any!</p>
          <Button size="lg" className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-12 py-6 text-lg" onClick={startGame}>START PLUMBING</Button>
        </Card>
      )}

      {started && !completed && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="font-bold text-lg">{level.title}</h2>
              <p className="text-sm text-muted-foreground">{level.hint}</p>
            </div>
            <div className="text-xl font-black text-blue-500">{score} pts</div>
          </div>

          <div className={cn('rounded-2xl border-2 p-4 transition-colors mb-4', solved ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-border bg-muted')}>
            {grid.map((row, r) => (
              <div key={r} className="flex justify-center gap-1 mb-1">
                {row.map((tile, c) => {
                  const isStart = level.start[0] === r && level.start[1] === c;
                  const isEnd = level.end[0] === r && level.end[1] === c;
                  const isLocked = level.locked.some(([lr, lc]) => lr === r && lc === c);
                  return (
                    <button
                      key={c}
                      onClick={() => clickTile(r, c)}
                      className={cn(
                        'w-14 h-14 rounded-lg text-3xl font-mono flex items-center justify-center transition-all',
                        isLocked ? 'cursor-default' : 'cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/30 active:scale-95',
                        isStart ? 'bg-blue-200 dark:bg-blue-800' : isEnd ? 'bg-green-200 dark:bg-green-800' : 'bg-card border'
                      )}
                    >
                      {isStart ? '💧' : isEnd ? '🌾' : <span className="text-foreground/80">{PIPE_EMOJI[tile]}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {solved && (
            <div className="text-center p-4 bg-green-100 dark:bg-green-900/30 rounded-xl text-green-700 dark:text-green-300 font-bold text-xl">
              💧 Water flowing! Loading next puzzle...
            </div>
          )}
        </div>
      )}

      {completed && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🏆</div>
          <h2 className="text-4xl font-black mb-2">Master Plumber!</h2>
          <div className="text-5xl font-black text-blue-500 my-6">{score} pts</div>
          <Button onClick={startGame} size="lg" className="rounded-full px-12"><RefreshCw className="mr-2" /> Play Again</Button>
        </Card>
      )}
    </div>
  );
}
