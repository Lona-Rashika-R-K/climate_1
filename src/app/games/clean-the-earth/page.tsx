'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, Trophy, RefreshCcw, Timer, AlertTriangle } from 'lucide-react';

const BOARD_WIDTH = 600;
const BOARD_HEIGHT = 400;
const PLAYER_SIZE = 30; 
const ITEM_SIZE = 20;

interface Position {
  id: string;
  x: number;
  y: number;
}

interface MovingObstacle extends Position {
  dx: number;
  dy: number;
}

export default function CleanTheEarthGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameOver, setGameOver] = useState(false);
  
  // Ref tracking to bypass stale closures in animation loop
  const isPlayingRef = useRef(false);
  const playerPos = useRef({ x: BOARD_WIDTH / 2, y: BOARD_HEIGHT / 2 });
  const playerDOMRef = useRef<HTMLDivElement>(null);
  const obstacleDOMRefs = useRef<{ [id: string]: HTMLDivElement | null }>({});
  
  const requestRef = useRef<number>(0);
  
  const [wasteItems, setWasteItems] = useState<Position[]>([]);
  const [obstacles, setObstacles] = useState<MovingObstacle[]>([]);
  
  const wasteRef = useRef<Position[]>([]);
  const obstaclesRef = useRef<MovingObstacle[]>([]);

  const keys = useRef<{ [key: string]: boolean }>({});

  const startGame = () => {
    setIsPlaying(true);
    isPlayingRef.current = true;
    setGameOver(false);
    setScore(0);
    setTimeLeft(30);
    playerPos.current = { x: BOARD_WIDTH / 2, y: BOARD_HEIGHT / 2 };
    obstacleDOMRefs.current = {};
    
    const initialWaste = Array.from({ length: 15 }).map(() => ({
      id: Math.random().toString(),
      x: Math.random() * (BOARD_WIDTH - ITEM_SIZE),
      y: Math.random() * (BOARD_HEIGHT - ITEM_SIZE)
    }));

    const initialObstacles = Array.from({ length: 5 }).map(() => ({
      id: Math.random().toString(),
      x: Math.random() * (BOARD_WIDTH - ITEM_SIZE),
      y: Math.random() * (BOARD_HEIGHT - ITEM_SIZE),
      dx: (Math.random() - 0.5) * 6, // Random speed
      dy: (Math.random() - 0.5) * 6
    }));

    setWasteItems(initialWaste);
    setObstacles(initialObstacles);
    wasteRef.current = initialWaste;
    obstaclesRef.current = initialObstacles;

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

    // --- PLAYER MOVEMENT ---
    const speed = 5;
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
        playerDOMRef.current.style.transform = `translate(${playerPos.current.x}px, ${playerPos.current.y}px)`;
    }

    const pCenter = { x: playerPos.current.x + PLAYER_SIZE/2, y: playerPos.current.y + PLAYER_SIZE/2 };
    
    // --- WASTE COLLISION ---
    let wasteEaten = false;
    const remainingWaste = wasteRef.current.filter(waste => {
       const wCenter = { x: waste.x + ITEM_SIZE/2, y: waste.y + ITEM_SIZE/2 };
       const dist = Math.hypot(pCenter.x - wCenter.x, pCenter.y - wCenter.y);
       if (dist < (PLAYER_SIZE/2 + ITEM_SIZE/2)) {
         wasteEaten = true;
         setTimeout(() => {
           if (isPlayingRef.current) {
               const newW = {
                 id: Math.random().toString(),
                 x: Math.random() * (BOARD_WIDTH - ITEM_SIZE),
                 y: Math.random() * (BOARD_HEIGHT - ITEM_SIZE)
               };
               wasteRef.current.push(newW);
               setWasteItems(prev => [...prev, newW]);
           }
         }, 800);
         return false;
       }
       return true;
    });

    if (wasteEaten) {
       wasteRef.current = remainingWaste;
       setScore(s => s + 10);
       setWasteItems(remainingWaste); 
    }

    // --- OBSTACLE MOVEMENT & COLLISION ---
    let hitObstacle = false;
    
    for (let i = 0; i < obstaclesRef.current.length; i++) {
        const obs = obstaclesRef.current[i];
        
        // Move
        obs.x += obs.dx;
        obs.y += obs.dy;

        // Bounce off walls
        if (obs.x <= 0) { obs.x = 0; obs.dx *= -1; }
        if (obs.x >= BOARD_WIDTH - ITEM_SIZE) { obs.x = BOARD_WIDTH - ITEM_SIZE; obs.dx *= -1; }
        if (obs.y <= 0) { obs.y = 0; obs.dy *= -1; }
        if (obs.y >= BOARD_HEIGHT - ITEM_SIZE) { obs.y = BOARD_HEIGHT - ITEM_SIZE; obs.dy *= -1; }
        
        // Slight homing behavior (towards player)
        if (Math.random() < 0.02) {
           const dxToPlayer = pCenter.x - obs.x;
           const dyToPlayer = pCenter.y - obs.y;
           const mag = Math.sqrt(dxToPlayer * dxToPlayer + dyToPlayer * dyToPlayer);
           if (mag > 0) {
               obs.dx += (dxToPlayer / mag) * 0.2;
               obs.dy += (dyToPlayer / mag) * 0.2;
               // normalize speed
               const currSpeed = Math.sqrt(obs.dx*obs.dx + obs.dy*obs.dy);
               const targetSpeed = 4;
               obs.dx = (obs.dx / currSpeed) * targetSpeed;
               obs.dy = (obs.dy / currSpeed) * targetSpeed;
           }
        }

        // Apply DOM updates directly
        const node = obstacleDOMRefs.current[obs.id];
        if (node) {
           node.style.transform = `translate(${obs.x}px, ${obs.y}px) rotate(45deg)`;
        }

        // Collision Check
        const oCenter = { x: obs.x + ITEM_SIZE/2, y: obs.y + ITEM_SIZE/2 };
        const dist = Math.hypot(pCenter.x - oCenter.x, pCenter.y - oCenter.y);
        if (dist < (PLAYER_SIZE/2 + ITEM_SIZE/2 - 4)) {
          hitObstacle = true;
        }
    }

    if (hitObstacle) {
        stopGame();
        return;
    }

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [stopGame]);

  // Input listeners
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

  // Timer
  useEffect(() => {
    let timerInterval: NodeJS.Timeout;
    if (isPlaying && timeLeft > 0) {
      timerInterval = setInterval(() => {
         setTimeLeft(t => {
            if (t <= 1) { stopGame(); return 0; }
            return t - 1;
         });
      }, 1000);
    }
    return () => clearInterval(timerInterval);
  }, [isPlaying, timeLeft, stopGame]);


  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl flex flex-col items-center">
      <Card className="bg-card w-full mb-6">
        <CardHeader className="text-center border-b pb-6">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
            <Activity className="h-8 w-8 text-blue-500" /> Clean the Earth
          </CardTitle>
          <CardDescription className="text-lg mt-2">
            Use <strong className="text-primary">W A S D</strong> or <strong className="text-primary">Arrow Keys</strong> to move.<br/>
            Collect <span className="text-yellow-500 font-bold">Yellow Waste</span>. Dodge the bounding <span className="text-red-500 font-bold">Red Obstacles</span>!
          </CardDescription>
        </CardHeader>
      </Card>

      {!isPlaying && !gameOver ? (
         <Button size="lg" className="text-lg px-12 py-8 rounded-xl bg-blue-600 hover:bg-blue-700 mt-12" onClick={startGame}>
            Start Cleaning
         </Button>
      ) : gameOver ? (
        <Card className="w-full text-center py-12 space-y-6 animate-in fade-in zoom-in">
          <Trophy className="h-24 w-24 text-yellow-500 mx-auto" />
          <h2 className="text-3xl font-bold">{timeLeft > 0 ? 'Crash!' : "Time's Up!"}</h2>
          <p className="text-xl text-muted-foreground">You collected waste and scored <span className="font-bold text-primary">{score}</span> points.</p>
          <Button size="lg" onClick={startGame} className="mt-4"><RefreshCcw className="mr-2 h-5 w-5" /> Play Again</Button>
        </Card>
      ) : (
        <div className="w-full space-y-4">
          <div className="flex justify-between items-center bg-secondary/50 p-4 rounded-xl">
            <div className="text-xl font-bold">Score: <span className="text-primary">{score}</span></div>
            <div className="text-xl font-bold flex items-center gap-2">
              <Timer className="h-6 w-6 text-red-500" /> {timeLeft}s
            </div>
          </div>

          <div 
             className="relative mx-auto bg-green-200/50 dark:bg-green-900/30 border-4 border-green-500 rounded-lg overflow-hidden shadow-inner"
             style={{ width: BOARD_WIDTH, height: BOARD_HEIGHT }}
          >
             {/* Player */}
             <div 
               ref={playerDOMRef}
               className="absolute rounded-full bg-blue-500 border-2 border-white shadow-lg transition-none will-change-transform z-10"
               style={{ 
                 width: PLAYER_SIZE, height: PLAYER_SIZE, 
                 transform: `translate(${playerPos.current.x}px, ${playerPos.current.y}px)` 
               }} 
             />
             
             {/* Waste Items */}
             {wasteItems.map(item => (
                <div 
                  key={item.id}
                  className="absolute bg-yellow-400 rounded-sm shadow-sm animate-pulse z-0"
                  style={{ 
                    width: ITEM_SIZE, height: ITEM_SIZE, 
                    transform: `translate(${item.x}px, ${item.y}px)` 
                  }} 
                />
             ))}

             {/* Moving Obstacles */}
             {obstacles.map(obs => (
                <div 
                  key={obs.id}
                  ref={(el) => {
                      if (el) obstacleDOMRefs.current[obs.id] = el;
                  }}
                  className="absolute bg-red-600 rounded-sm shadow-sm rotate-45 flex items-center justify-center z-0 transition-none will-change-transform"
                  style={{ 
                    width: ITEM_SIZE, height: ITEM_SIZE, 
                    transform: `translate(${obs.x}px, ${obs.y}px) rotate(45deg)` 
                  }} 
                >
                  <AlertTriangle className="h-3 w-3 text-white -rotate-45" />
                </div>
             ))}
          </div>
        </div>
      )}
    </div>
  );
}
