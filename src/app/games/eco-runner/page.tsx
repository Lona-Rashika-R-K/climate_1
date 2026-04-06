'use client';
import { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, RefreshCw, ArrowLeft, Gamepad2 } from 'lucide-react';
import Link from 'next/link';

export default function EcoRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    if (!gameStarted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId: number;
    let frame = 0;

    const player = {
      x: 50,
      y: 200,
      w: 40,
      h: 40,
      dy: 0,
      jumpForce: -12,
      gravity: 0.6,
      grounded: true,
    };

    const obstacles: any[] = [];
    const collectibles: any[] = [];
    const particles: any[] = [];

    const spawnObstacle = () => {
      obstacles.push({
        x: canvas.width,
        y: canvas.height - 50,
        w: 40,
        h: 50,
        speed: 5 + Math.random() * 3,
      });
    };

    const spawnCollectible = () => {
      collectibles.push({
        x: canvas.width,
        y: canvas.height - 100 - Math.random() * 80,
        w: 30,
        h: 30,
        speed: 5 + Math.random() * 3,
        type: Math.random() > 0.5 ? '♻️' : '💧'
      });
    };

    // Input handling
    const handleJump = () => {
      if (player.grounded) {
        player.dy = player.jumpForce;
        player.grounded = false;

        // jump particles
        for (let i = 0; i < 5; i++) {
          particles.push({
            x: player.x + player.w / 2,
            y: player.y + player.h,
            dx: (Math.random() - 0.5) * 5,
            dy: Math.random() * 3,
            life: 20
          })
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') handleJump();
    };
    window.addEventListener('keydown', onKeyDown);

    // Background
    let bgScroll = 0;

    const gameLoop = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      skyGrad.addColorStop(0, '#4fc3f7');
      skyGrad.addColorStop(1, '#e1f5fe');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Sun
      ctx.fillStyle = '#fff59d';
      ctx.beginPath();
      ctx.arc(canvas.width - 100, 80, 40, 0, Math.PI * 2);
      ctx.fill();

      // Ground
      ctx.fillStyle = '#81c784';
      ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

      // Moving ground pattern
      bgScroll -= 5;
      if (bgScroll <= -40) bgScroll = 0;
      ctx.fillStyle = '#66bb6a';
      for (let i = 0; i < canvas.width / 40 + 2; i++) {
        ctx.fillRect(bgScroll + (i * 40), canvas.height - 20, 20, 20);
      }

      // Player physics
      player.y += player.dy;
      player.dy += player.gravity;

      // Ground collision
      if (player.y + player.h >= canvas.height - 20) {
        player.y = canvas.height - 20 - player.h;
        player.dy = 0;
        player.grounded = true;
      }

      // Draw Player
      ctx.font = '40px Arial';
      ctx.fillText('🏃‍➡️', player.x, player.y + 35); // Adjust Y for emoji baseline

      // Spawn Logic
      if (frame % 90 === 0) spawnObstacle();
      if (frame % 130 === 0) spawnCollectible();

      // Obstacles (Pollution barrels)
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.x -= obs.speed;

        ctx.font = '40px Arial';
        ctx.fillText('🛢️', obs.x, obs.y + 40);

        // Collision -> Game Over
        if (
          player.x < obs.x + obs.w - 10 &&
          player.x + player.w - 10 > obs.x &&
          player.y < obs.y + obs.h - 10 &&
          player.y + player.h - 10 > obs.y
        ) {
          setGameOver(true);
          return; // stop drawing
        }

        if (obs.x + obs.w < 0) obstacles.splice(i, 1);
      }

      // Collectibles
      for (let i = collectibles.length - 1; i >= 0; i--) {
        const col = collectibles[i];
        col.x -= col.speed;

        ctx.font = '30px Arial';
        ctx.fillText(col.type, col.x, col.y + 25);

        // Collect Collision
        if (
          player.x < col.x + col.w &&
          player.x + player.w > col.x &&
          player.y < col.y + col.h &&
          player.y + player.h > col.y
        ) {
          setScore((s) => s + 10);
          collectibles.splice(i, 1);

          // Collection particles
          for (let p = 0; p < 10; p++) {
            particles.push({
              x: player.x + player.w / 2,
              y: player.y + player.h / 2,
              dx: (Math.random() - 0.5) * 8,
              dy: (Math.random() - 0.5) * 8,
              life: 30,
              col: '#ffd54f'
            });
          }
          continue;
        }

        if (col.x + col.w < 0) collectibles.splice(i, 1);
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.dx;
        pt.y += pt.dy;
        pt.life--;
        ctx.fillStyle = pt.col || '#eeeeee';
        ctx.globalAlpha = pt.life / 30;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      animFrameId = requestAnimationFrame(gameLoop);
    };

    animFrameId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [gameStarted]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Games
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-6 w-6 text-indigo-500" />
          <h1 className="text-3xl font-bold">Eco Runner</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto flex flex-col items-center">
        <Card className="p-6 bg-card w-full mb-6 flex justify-between items-center shadow-lg border border-indigo-500/20">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Score</span>
            <div className="text-4xl font-black text-indigo-600 flex items-center gap-2">
              {score} <Trophy className="h-6 w-6 text-yellow-500" />
            </div>
          </div>

          <div className="text-right max-w-sm">
            <p className="font-semibold text-lg text-foreground">Dodge Toxic Sludge! 🛢️</p>
            <p className="text-sm text-muted-foreground">Press <kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">Space</kbd> or <kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">↑</kbd> to jump and collect recyclables ♻️.</p>
          </div>
        </Card>

        <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-4 ring-indigo-500/20">
          {!gameStarted && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-white p-8 text-center">
              <Gamepad2 className="h-20 w-20 text-indigo-400 mb-6 drop-shadow-lg" />
              <h2 className="text-4xl font-black mb-4 tracking-tight">Eco Runner</h2>
              <p className="mb-8 text-indigo-100 max-w-md">Our environment is filled with toxic sludge barrels! Run as fast as you can to clean up the recyclables and avoid getting covered.</p>
              <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-lg px-12 py-6 rounded-full" onClick={() => setGameStarted(true)}>
                START RUN
              </Button>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 bg-red-900/80 backdrop-blur-md z-10 flex flex-col items-center justify-center text-white">
              <h2 className="text-6xl font-black mb-2 text-red-100 drop-shadow-md">GAME OVER</h2>
              <p className="text-2xl mb-8 font-semibold text-red-200">You collected {score} Eco-Points!</p>
              <Button
                size="lg"
                variant="secondary"
                className="rounded-full px-8 text-lg hover:scale-105 transition-transform"
                onClick={() => {
                  setScore(0);
                  setGameOver(false);
                  setGameStarted(false);
                  setTimeout(() => setGameStarted(true), 100);
                }}
              >
                <RefreshCw className="mr-2 h-5 w-5" /> Play Again
              </Button>
            </div>
          )}

          <canvas
            ref={canvasRef}
            width={800}
            height={400}
            className="bg-sky-100 block"
            onClick={() => {
              if (gameStarted && !gameOver) {
                const evt = new KeyboardEvent('keydown', { code: 'Space' });
                window.dispatchEvent(evt);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
