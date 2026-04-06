'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Trees, Trophy, RefreshCcw, Flame, Leaf } from 'lucide-react';

const BOARD_WIDTH = 600;
const BOARD_HEIGHT = 400;
const PLAYER_SIZE = 30; 
const ITEM_SIZE = 24;

interface Position {
  id: string;
  x: number;
  y: number;
}

export default function SaveTheForestGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [vitality, setVitality] = useState(100);
  const [gameOver, setGameOver] = useState(false);
  
  // Refs to bypass closure limits
  const isPlayingRef = useRef(false);
  const playerPos = useRef({ x: BOARD_WIDTH / 2, y: BOARD_HEIGHT / 2 });
  const playerDOMRef = useRef<HTMLDivElement>(null);
  
  const [seeds, setSeeds] = useState<Position[]>([]);
  const seedsRef = useRef<Position[]>([]);
  
  const [fires, setFires] = useState<Position[]>([]);
  const firesRef = useRef<Position[]>([]);
  
  const requestRef = useRef<number>(0);
  const keys = useRef<{ [key: string]: boolean }>({});

  const startGame = () => {
    setIsPlaying(true);
    isPlayingRef.current = true;
    setGameOver(false);
    setScore(0);
    setVitality(100);
    playerPos.current = { x: BOARD_WIDTH / 2, y: BOARD_HEIGHT / 2 };
    
    const initSeeds = Array.from({ length: 8 }).map(() => ({
      id: Math.random().toString(),
      x: Math.random() * (BOARD_WIDTH - ITEM_SIZE),
      y: Math.random() * (BOARD_HEIGHT - ITEM_SIZE)
    }));

    const initFires = Array.from({ length: 8 }).map(() => ({
      id: Math.random().toString(),
      x: Math.random() * (BOARD_WIDTH - ITEM_SIZE),
      y: Math.random() * (BOARD_HEIGHT - ITEM_SIZE)
    }));

    setSeeds(initSeeds);
    seedsRef.current = initSeeds;
    
    setFires(initFires);
    firesRef.current = initFires;

    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = requestAnimationFrame(gameLoop);
  };

  const stopGame = useCallback(() => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    setGameOver(true);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  }, []);

  const gameLoop = useCallback(() => {
    if (!isPlayingRef.current) return;

    // Drain vitality
    setVitality(v => {
       const newV = v - 0.05; 
       if (newV <= 0) {
         stopGame();
       }
       return Math.max(0, newV);
    });

    const speed = 4;
    let dx = 0;
    let dy = 0;

    if (keys.current['w'] || keys.current['arrowup']) dy -= speed;
    if (keys.current['s'] || keys.current['arrowdown']) dy += speed;
    if (keys.current['a'] || keys.current['arrowleft']) dx -= speed;
    if (keys.current['d'] || keys.current['arrowright']) dx += speed;

    if (dx !== 0 && dy !== 0) {
      const length = Math.sqrt(dx * dx + dy * dy);
      dx = (dx / length) * speed;
      dy = (dy / length) * speed;
    }

    playerPos.current.x = Math.max(0, Math.min(BOARD_WIDTH - PLAYER_SIZE, playerPos.current.x + dx));
    playerPos.current.y = Math.max(0, Math.min(BOARD_HEIGHT - PLAYER_SIZE, playerPos.current.y + dy));

    if (playerDOMRef.current) {
        // Direct translate rendering (no offset math, container is top-left root)
        playerDOMRef.current.style.transform = `translate(${playerPos.current.x}px, ${playerPos.current.y}px)`;
    }

    const pCenter = { x: playerPos.current.x + PLAYER_SIZE/2, y: playerPos.current.y + PLAYER_SIZE/2 };
    
    // --- SEED COLLISION & INSTANT RESPAWN ---
    let seedAcquired = false;
    const remainingSeeds = seedsRef.current.filter(seed => {
       const sCenter = { x: seed.x + ITEM_SIZE/2, y: seed.y + ITEM_SIZE/2 };
       const dist = Math.hypot(pCenter.x - sCenter.x, pCenter.y - sCenter.y);
       if (dist < (PLAYER_SIZE/2 + ITEM_SIZE/2)) {
         seedAcquired = true;
         // INSTANT RESPAWN logic execution
         const newSeed = {
             id: Math.random().toString(),
             x: Math.random() * (BOARD_WIDTH - ITEM_SIZE),
             y: Math.random() * (BOARD_HEIGHT - ITEM_SIZE)
         };
         // We mutate the array in this loop pass, but React State will catch up next frame via setSeeds wrapper.
         seedsRef.current.push(newSeed);
         return false; // Remove collected seed
       }
       return true;
    });

    if (seedAcquired) {
       seedsRef.current = remainingSeeds;
       setSeeds([...remainingSeeds]);
       setScore(s => s + 5);
       setVitality(v => Math.min(100, v + 10)); 
    }

    // --- FIRE COLLISION ---
    let fireHitCounter = 0;
    firesRef.current.forEach(fire => {
       const fCenter = { x: fire.x + ITEM_SIZE/2, y: fire.y + ITEM_SIZE/2 };
       const dist = Math.hypot(pCenter.x - fCenter.x, pCenter.y - fCenter.y);
       if (dist < (PLAYER_SIZE/2 + ITEM_SIZE/2 - 2)) {
         fireHitCounter++;
       }
    });

    if (fireHitCounter > 0) {
      setVitality(v => v - 0.5 * fireHitCounter); 
    }

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [stopGame]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    const preventScroll = (e: KeyboardEvent) => {
        if (isPlayingRef.current && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) {
            e.preventDefault();
        }
    };
    window.addEventListener('keydown', preventScroll, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('keydown', preventScroll);
    };
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl flex flex-col items-center">
      <Card className="bg-card w-full mb-6 border-t-4 border-green-500">
        <CardHeader className="text-center border-b pb-6">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
            <Trees className="h-8 w-8 text-green-500" /> Save the Forest
          </CardTitle>
          <CardDescription className="text-lg mt-2">
            Use <strong className="text-primary">W A S D</strong> or <strong className="text-primary">Arrow Keys</strong> to run.<br/>
            Grab <span className="text-green-500 font-bold">Seeds/Leaves</span> to instantly restore Vitality. Stay away from <span className="text-orange-500 font-bold">Fire</span>!
          </CardDescription>
        </CardHeader>
      </Card>

      {!isPlaying && !gameOver ? (
         <Button size="lg" className="text-lg px-12 py-8 rounded-xl bg-green-600 hover:bg-green-700 mt-12 text-white shadow-lg hover:scale-105 transition-transform" onClick={startGame}>
            Enter the Woods
         </Button>
      ) : gameOver ? (
        <Card className="w-full text-center py-12 space-y-6 animate-in zoom-in border-4 border-red-500/20 shadow-xl">
          <Flame className="h-24 w-24 text-red-500 mx-auto animate-pulse" />
          <h2 className="text-3xl font-bold">The Forest Burned Down...</h2>
          <p className="text-xl text-muted-foreground">You survived, scored <span className="font-bold text-primary">{score}</span> points, and restored vitality.</p>
          <Button size="lg" onClick={startGame} className="mt-4"><RefreshCcw className="mr-2 h-5 w-5" /> Try Again</Button>
        </Card>
      ) : (
        <div className="w-full space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-center bg-green-900/10 dark:bg-green-900/30 p-4 rounded-xl gap-4 border border-green-500/20 shadow-sm">
            <div className="text-xl font-bold bg-white dark:bg-black px-4 py-2 rounded-lg border">Score: <span className="text-green-600">{score}</span></div>
            <div className="flex-grow max-w-md w-full bg-white dark:bg-black p-3 rounded-lg border shadow-inner">
               <div className="flex justify-between text-xs mb-1 font-bold text-green-700 uppercase tracking-wider">
                  <span>Forest Vitality</span>
                  <span>{Math.max(0, Math.floor(vitality))}%</span>
               </div>
               <Progress value={Math.max(0, vitality)} className="h-4 bg-red-900/20 [&>div]:bg-green-500 transition-all duration-100 shadow-inner" />
            </div>
          </div>

          <div 
             className="relative mx-auto bg-amber-900/10 dark:bg-amber-900/30 border-[8px] border-amber-800/80 rounded-2xl overflow-hidden shadow-inner"
             style={{ width: BOARD_WIDTH, height: BOARD_HEIGHT }}
          >
             {/* Background Texture grid */}
             <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

             {/* Dynamic DOM Player Node */}
             <div 
               ref={playerDOMRef}
               className="absolute rounded-full bg-blue-600/90 border-4 border-white shadow-xl flex items-center justify-center transition-none will-change-transform z-20"
               style={{ 
                 width: PLAYER_SIZE, height: PLAYER_SIZE, 
                 transform: `translate(${playerPos.current.x}px, ${playerPos.current.y}px)` 
               }} 
             >
                <div className="h-4 w-4 bg-white rounded-full shadow-inner"></div>
             </div>
             
             {/* Seeds Collection */}
             {seeds.map(seed => (
                <div 
                  key={seed.id}
                  className="absolute animate-bounce z-10 flex items-center justify-center"
                  style={{ 
                    width: ITEM_SIZE, height: ITEM_SIZE, 
                    transform: `translate(${seed.x}px, ${seed.y}px)` 
                  }} 
                >
                  <Leaf className="text-green-500 h-8 w-8 drop-shadow-md" fill="#22c55e" />
                </div>
             ))}

             {/* Hazards/Fires */}
             {fires.map(fire => (
                <div 
                  key={fire.id}
                  className="absolute z-0 flex items-center justify-center"
                  style={{ 
                    width: ITEM_SIZE, height: ITEM_SIZE, 
                    transform: `translate(${fire.x}px, ${fire.y}px)` 
                  }} 
                >
                  <Flame className="text-orange-500 h-10 w-10 drop-shadow-lg animate-[pulse_0.4s_ease-in-out_infinite]" fill="#f97316" />
                </div>
             ))}
          </div>
        </div>
      )}
    </div>
  );
}
