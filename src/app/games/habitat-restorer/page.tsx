'use client';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Bug, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const ROWS = 8;
const COLS = 10;
const HABITAT_COUNT = 12; // habitats (like mines in minesweeper)

type CellState = 'hidden' | 'revealed' | 'flagged';

interface Cell {
  isHabitat: boolean;
  adjacentCount: number;
  state: CellState;
}

function generateGrid(rows: number, cols: number, habitats: number, firstR: number, firstC: number): Cell[][] {
  const grid: Cell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ isHabitat: false, adjacentCount: 0, state: 'hidden' as CellState }))
  );

  // Place habitats (avoid first click)
  let placed = 0;
  while (placed < habitats) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (!grid[r][c].isHabitat && !(Math.abs(r - firstR) <= 1 && Math.abs(c - firstC) <= 1)) {
      grid[r][c].isHabitat = true;
      placed++;
    }
  }

  // Calculate adjacency counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c].isHabitat) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].isHabitat) count++;
          }
        }
        grid[r][c].adjacentCount = count;
      }
    }
  }

  return grid;
}

function revealCells(grid: Cell[][], startR: number, startC: number): Cell[][] {
  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  const queue: [number, number][] = [[startR, startC]];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);

    if (newGrid[r][c].state === 'flagged' || newGrid[r][c].isHabitat) continue;
    newGrid[r][c].state = 'revealed';

    if (newGrid[r][c].adjacentCount === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && newGrid[nr][nc].state === 'hidden') {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }
  return newGrid;
}

const ADJ_COLORS = ['', 'text-blue-500', 'text-green-600', 'text-red-500', 'text-purple-500', 'text-rose-700', 'text-cyan-500', 'text-black', 'text-gray-500'];

export default function HabitatRestorerPage() {
  const [grid, setGrid] = useState<Cell[][] | null>(null);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won' | 'lost'>('idle');
  const [flagsLeft, setFlagsLeft] = useState(HABITAT_COUNT);
  const [time, setTime] = useState(0);
  const [timerRef, setTimerRef] = useState<NodeJS.Timeout | null>(null);

  const startGame = useCallback(() => {
    if (timerRef) clearInterval(timerRef);
    setGrid(null);
    setGameState('playing');
    setFlagsLeft(HABITAT_COUNT);
    setTime(0);
  }, [timerRef]);

  const handleFirstClick = (r: number, c: number) => {
    const newGrid = generateGrid(ROWS, COLS, HABITAT_COUNT, r, c);
    const revealed = revealCells(newGrid, r, c);
    setGrid(revealed);
    const ref = setInterval(() => setTime(t => t + 1), 1000);
    setTimerRef(ref);
  };

  const handleClick = (r: number, c: number) => {
    if (gameState !== 'playing' || !grid || grid[r][c].state !== 'hidden') return;

    if (!grid) {
      handleFirstClick(r, c);
      return;
    }

    if (grid[r][c].isHabitat) {
      // Reveal all habitats
      const lose = grid.map(row => row.map(cell => ({ ...cell, state: cell.isHabitat ? 'revealed' as CellState : cell.state })));
      setGrid(lose);
      setGameState('lost');
      if (timerRef) clearInterval(timerRef);
      return;
    }

    const revealed = revealCells(grid, r, c);
    setGrid(revealed);
    checkWin(revealed);
  };

  const handleRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameState !== 'playing' || !grid || grid[r][c].state === 'revealed') return;
    const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
    if (newGrid[r][c].state === 'hidden') {
      newGrid[r][c].state = 'flagged';
      setFlagsLeft(f => f - 1);
    } else {
      newGrid[r][c].state = 'hidden';
      setFlagsLeft(f => f + 1);
    }
    setGrid(newGrid);
    checkWin(newGrid);
  };

  const checkWin = (g: Cell[][]) => {
    const allNonHabitatsRevealed = g.every(row => row.every(cell => cell.isHabitat || cell.state === 'revealed'));
    if (allNonHabitatsRevealed) {
      setGameState('won');
      if (timerRef) clearInterval(timerRef);
    }
  };

  const handleCellClick = (r: number, c: number) => {
    if (!grid) {
      handleFirstClick(r, c);
    } else {
      handleClick(r, c);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Bug className="h-6 w-6 text-green-600" />
          <h1 className="text-2xl font-bold">Habitat Restorer</h1>
        </div>
      </div>

      {gameState === 'idle' && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🐾</div>
          <h2 className="text-3xl font-black mb-4">Protect the Habitats!</h2>
          <p className="text-muted-foreground mb-4 max-w-md mx-auto">Like Minesweeper, but with a purpose! Dig up pollution tiles safely. The numbers show how many endangered animal habitats are in adjacent squares. Flag all {HABITAT_COUNT} habitats to win!</p>
          <p className="text-sm text-muted-foreground mb-8"><strong>Left-click</strong> to reveal a tile. <strong>Right-click</strong> to flag a habitat.</p>
          <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white rounded-full px-12 py-6 text-lg" onClick={startGame}>START DIGGING</Button>
        </Card>
      )}

      {(gameState === 'playing' || gameState === 'won' || gameState === 'lost') && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2 text-lg font-bold">
              <span>🐾 Habitats left: {flagsLeft}</span>
            </div>
            <div className="text-lg font-bold">⏱️ {time}s</div>
            <Button size="sm" variant="outline" onClick={startGame}><RefreshCw className="h-4 w-4 mr-1" /> Reset</Button>
          </div>

          {(gameState === 'won' || gameState === 'lost') && (
            <div className={cn('p-4 rounded-xl mb-4 text-center font-bold text-xl', gameState === 'won' ? 'bg-green-100 dark:bg-green-900/40 text-green-700' : 'bg-red-100 dark:bg-red-900/40 text-red-700')}>
              {gameState === 'won' ? `🎉 You protected all habitats in ${time} seconds!` : '💥 You disturbed an endangered habitat! Game Over.'}
            </div>
          )}

          <div className="border rounded-2xl overflow-hidden bg-muted/30">
            {(grid || Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ({ isHabitat: false, adjacentCount: 0, state: 'hidden' as CellState })))).map((row, r) => (
              <div key={r} className="flex">
                {row.map((cell, c) => (
                  <button
                    key={c}
                    onClick={() => handleCellClick(r, c)}
                    onContextMenu={(e) => handleRightClick(e, r, c)}
                    className={cn(
                      'w-10 h-10 text-sm font-black border flex items-center justify-center transition-all select-none',
                      cell.state === 'revealed'
                        ? (cell.isHabitat ? 'bg-red-400 dark:bg-red-700' : 'bg-white dark:bg-gray-800')
                        : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 active:scale-90',
                      cell.state === 'flagged' && 'bg-emerald-300 dark:bg-emerald-700'
                    )}
                  >
                    {cell.state === 'flagged' ? '🐾' :
                      cell.state === 'revealed' && cell.isHabitat ? '🦁' :
                        cell.state === 'revealed' && cell.adjacentCount > 0 ? (
                          <span className={ADJ_COLORS[cell.adjacentCount]}>{cell.adjacentCount}</span>
                        ) : null}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
