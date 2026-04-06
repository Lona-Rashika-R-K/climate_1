'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Droplets, Trophy, RefreshCcw, Timer, Droplet, Wrench } from 'lucide-react';

interface Tile {
  id: number;
  isLeaking: boolean;
}

export default function WaterSaverGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [waterLevel, setWaterLevel] = useState(100);
  const [timeLeft, setTimeLeft] = useState(45);
  const [gameOver, setGameOver] = useState(false);
  
  const [tiles, setTiles] = useState<Tile[]>(Array.from({ length: 16 }).map((_, i) => ({ id: i, isLeaking: false })));
  
  const isPlayingRef = useRef(false);
  const tilesRef = useRef<Tile[]>([]);

  useEffect(() => {
    tilesRef.current = tiles;
  }, [tiles]);

  const stopGame = useCallback(() => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    setGameOver(true);
  }, []);

  const spawnLeak = useCallback(() => {
    if (!isPlayingRef.current) return;
    setTiles(prev => {
      const inactive = prev.filter(t => !t.isLeaking);
      if (inactive.length === 0) return prev;
      
      const randomTile = inactive[Math.floor(Math.random() * inactive.length)];
      return prev.map(t => 
        t.id === randomTile.id ? { ...t, isLeaking: true } : t
      );
    });
  }, []);

  // Leak Generation Timer
  useEffect(() => {
    let leakSpawnInterval: NodeJS.Timeout;
    if (isPlaying && waterLevel > 0 && timeLeft > 0) {
      leakSpawnInterval = setInterval(spawnLeak, Math.max(400, 1500 - (score * 15))); 
    }
    return () => clearInterval(leakSpawnInterval);
  }, [isPlaying, waterLevel, timeLeft, score, spawnLeak]);

  // Water Draining Loop
  useEffect(() => {
     let waterDrainInterval: NodeJS.Timeout;
     if (isPlaying) {
        waterDrainInterval = setInterval(() => {
            const leakingCount = tilesRef.current.filter(t => t.isLeaking).length;
            if (leakingCount > 0) {
              setWaterLevel(prev => {
                const newLevel = prev - (leakingCount * 0.5); 
                if (newLevel <= 0) {
                   stopGame();
                   return 0;
                }
                return newLevel;
              });
            }
        }, 100);
     }
     return () => clearInterval(waterDrainInterval);
  }, [isPlaying, stopGame]);

  // Clock Timer
  useEffect(() => {
    let timerInterval: NodeJS.Timeout;
    if (isPlaying && timeLeft > 0 && waterLevel > 0) {
      timerInterval = setInterval(() => {
         setTimeLeft(t => {
           if (t <= 1) {
             stopGame();
             return 0;
           }
           return t - 1;
         });
      }, 1000);
    }
    return () => clearInterval(timerInterval);
  }, [isPlaying, waterLevel, stopGame]);

  const startGame = () => {
    setIsPlaying(true);
    isPlayingRef.current = true;
    setScore(0);
    setWaterLevel(100);
    setTimeLeft(45);
    setGameOver(false);
    
    const initTiles = Array.from({ length: 16 }).map((_, i) => ({ id: i, isLeaking: false }));
    setTiles(initTiles);
    tilesRef.current = initTiles;
  };

  const fixLeak = useCallback((id: number, e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (!isPlayingRef.current) return;
    
    const tile = tilesRef.current.find(t => t.id === id);
    if (tile && tile.isLeaking) {
      setScore(s => s + 5);
      setWaterLevel(w => Math.min(100, w + 1));
      setTiles(prev => prev.map(t => t.id === id ? { ...t, isLeaking: false } : t));
    }
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl flex flex-col items-center">
      <Card className="bg-card w-full mb-6 border-t-4 border-cyan-500 shadow-lg">
        <CardHeader className="text-center border-b pb-6">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
            <Droplets className="h-8 w-8 text-cyan-500" /> Water Saver
          </CardTitle>
          <CardDescription className="text-lg mt-2">
            The grid is leaking! Tap the broken pipes quickly to plug the holes before the tank empties.
          </CardDescription>
        </CardHeader>
      </Card>

      {!isPlaying && !gameOver ? (
         <Button size="lg" className="text-xl px-12 py-8 rounded-xl bg-cyan-600 hover:bg-cyan-700 mt-12 text-white shadow-xl hover:scale-105 transition-transform" onClick={startGame}>
            <Wrench className="mr-3 h-6 w-6" /> Start Fixing
         </Button>
      ) : gameOver ? (
        <Card className="w-full text-center py-12 space-y-6 animate-in fade-in zoom-in border-4 border-cyan-500/20 shadow-2xl">
          <Trophy className="h-24 w-24 text-cyan-500 mx-auto drop-shadow-md" />
          <h2 className="text-4xl font-black">{waterLevel <= 0 ? 'Tank Empty!' : 'Time Survived!'}</h2>
          <p className="text-xl text-muted-foreground">You fixed leaks and scored <span className="font-bold text-cyan-600 text-2xl">{score}</span> points.</p>
          <Button size="lg" onClick={startGame} className="mt-4 bg-cyan-600 hover:bg-cyan-700 text-white shadow-md"><RefreshCcw className="mr-2 h-5 w-5" /> Play Again</Button>
        </Card>
      ) : (
        <div className="w-full space-y-8 animate-in fade-in duration-500">
          <div className="flex justify-between items-center bg-cyan-900/10 dark:bg-cyan-900/30 p-4 rounded-xl border border-cyan-500/20 shadow-sm">
            <div className="text-xl font-bold bg-white dark:bg-black px-4 py-2 rounded-lg border">Score: <span className="text-cyan-600">{score}</span></div>
            <div className="flex-grow max-w-[250px] mx-4 bg-white dark:bg-black p-3 rounded-lg border shadow-inner">
               <div className="flex justify-between text-xs mb-1 font-bold text-cyan-700 uppercase tracking-wider">
                 <span>Water Tank</span>
                 <span>{Math.max(0, Math.floor(waterLevel))}%</span>
               </div>
               <Progress value={waterLevel} className="h-4 bg-cyan-950/20 [&>div]:bg-cyan-500 transition-all duration-300 shadow-inner" />
            </div>
            <div className="text-xl font-bold flex items-center gap-2 text-red-500 bg-white dark:bg-black px-4 py-2 rounded-lg border">
              <Timer className="h-6 w-6" /> {timeLeft}s
            </div>
          </div>

          <div className="relative p-6 bg-slate-200 dark:bg-slate-800 rounded-3xl border-[12px] border-slate-300 dark:border-slate-700 shadow-[inset_0_10px_30px_rgba(0,0,0,0.3)] mx-auto max-w-lg">
             {/* Pipe Grid background texture logic */}
             <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(45deg, transparent 48%, rgba(0,0,0,0.05) 49%, rgba(0,0,0,0.05) 51%, transparent 52%)', backgroundSize: '20px 20px' }}></div>
             
             <div className="grid grid-cols-4 gap-3 relative z-10">
               {tiles.map(tile => (
                  <button
                     key={tile.id}
                     onClick={(e) => fixLeak(tile.id, e)}
                     className={`
                       aspect-square rounded-full transition-all duration-300 flex items-center justify-center relative overflow-hidden
                       ${tile.isLeaking 
                          ? 'cursor-pointer scale-100 shadow-[0_0_20px_rgba(6,182,212,0.8)] border-4 border-cyan-400 bg-blue-900' 
                          : 'cursor-default border-4 border-slate-400 dark:border-slate-600 bg-slate-300 dark:bg-slate-700 scale-95 opacity-90 shadow-inner'
                       }
                     `}
                  >
                     {/* Non-leaking visual: a simple bolt/pipe connector */}
                     {!tile.isLeaking && (
                         <div className="w-1/2 h-1/2 bg-slate-400 dark:bg-slate-600 rounded-full shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"></div>
                     )}

                     {/* Leaking visual: Animated water flow inside the pipe node */}
                     {tile.isLeaking && (
                        <>
                          <div className="absolute inset-0 bg-cyan-500 animate-[pulse_0.5s_ease-in-out_infinite] opacity-50"></div>
                          <div className="absolute top-0 animate-[bounce_1s_ease-in-out_infinite]">
                             <Droplet className="h-10 w-10 text-cyan-200 fill-cyan-400 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                          </div>
                        </>
                     )}
                  </button>
               ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
