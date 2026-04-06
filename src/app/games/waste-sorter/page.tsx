'use client';
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, FlaskConical, RefreshCw, Trophy } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type BinType = 'toxic' | 'ewaste' | 'compost' | 'recycle';

interface WasteItem {
  emoji: string;
  name: string;
  correctBin: BinType;
  explanation: string;
}

const WASTE_ITEMS: WasteItem[] = [
  { emoji: '🔋', name: 'Battery', correctBin: 'ewaste', explanation: 'Batteries contain heavy metals like lead, cadmium, and lithium — they MUST go to E-Waste collection.' },
  { emoji: '🍌', name: 'Banana Peel', correctBin: 'compost', explanation: 'Organic matter like fruit peels break down naturally and are perfect for composting.' },
  { emoji: '💊', name: 'Medicine Bottle', correctBin: 'toxic', explanation: 'Expired medicines are classified as pharmaceutical waste and must be disposed as toxic at designated drop-offs.' },
  { emoji: '📱', name: 'Old Phone', correctBin: 'ewaste', explanation: 'Smartphones contain gold, cobalt, and rare earth metals. Always recycle at E-Waste centers.' },
  { emoji: '🥕', name: 'Carrot Scraps', correctBin: 'compost', explanation: 'Vegetable scraps are rich in nutrients and ideal for composting to create rich soil.' },
  { emoji: '🖨️', name: 'Printer Ink Cartridge', correctBin: 'toxic', explanation: 'Printer ink contains toxic chemicals and must not go into regular waste bins.' },
  { emoji: '📦', name: 'Cardboard Box', correctBin: 'recycle', explanation: 'Clean, dry cardboard is highly recyclable and can be turned into new paper products.' },
  { emoji: '🧴', name: 'Shampoo Bottle', correctBin: 'recycle', explanation: 'Most plastic shampoo bottles (#2 HDPE) are widely recyclable. Rinse before recycling.' },
  { emoji: '🌿', name: 'Garden Clippings', correctBin: 'compost', explanation: 'Grass clippings, leaves, and weeds are excellent compost greens that add nitrogen.' },
  { emoji: '💡', name: 'CFL Bulb', correctBin: 'ewaste', explanation: 'CFL bulbs contain mercury and must be taken to hazardous waste facilities, not regular bins.' },
  { emoji: '🥫', name: 'Steel Tin Can', correctBin: 'recycle', explanation: 'Metal cans are 100% recyclable and can be recycled endlessly without quality loss.' },
  { emoji: '🧪', name: 'Paint Can', correctBin: 'toxic', explanation: 'Leftover paint is hazardous household waste and must go to a toxic waste collection program.' },
  { emoji: '🍕', name: 'Pizza Box (greasy)', correctBin: 'compost', explanation: 'Greasy pizza boxes CANNOT be recycled (oil contaminates paper pulp). The greasy part goes to compost, or general waste.' },
  { emoji: '🔌', name: 'Extension Cord', correctBin: 'ewaste', explanation: 'Electrical cords contain copper and PVC. Take them to E-Waste collection for materials recovery.' },
  { emoji: '🥚', name: 'Egg Shells', correctBin: 'compost', explanation: 'Eggshells add calcium to compost, benefiting soil and plant health when they break down.' },
  { emoji: '🧊', name: 'Styrofoam Container', correctBin: 'toxic', explanation: 'Styrofoam (EPS) is not accepted by most recyclers and leaches styrene toxins. Minimize its use.' },
  { emoji: '📰', name: 'Newspaper', correctBin: 'recycle', explanation: 'Newspaper is one of the easiest and most commonly recycled materials in the world.' },
  { emoji: '☠️', name: 'Pesticide Bottle', correctBin: 'toxic', explanation: 'Pesticides are highly toxic chemicals and must be taken to hazardous materials facilities.' },
  { emoji: '🍂', name: 'Fallen Leaves', correctBin: 'compost', explanation: 'Dry leaves are a "brown" compost material, providing carbon balance to greens like food scraps.' },
  { emoji: '💻', name: 'Laptop', correctBin: 'ewaste', explanation: 'Laptops contain valuable and hazardous materials. Always return to manufacturer or E-Waste programs.' },
];

const BINS: { type: BinType; label: string; emoji: string; color: string; bg: string }[] = [
  { type: 'toxic', label: 'Toxic', emoji: '☠️', color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/40 hover:bg-red-200 dark:hover:bg-red-800/60 border-red-300' },
  { type: 'ewaste', label: 'E-Waste', emoji: '⚡', color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/40 hover:bg-yellow-200 dark:hover:bg-yellow-800/60 border-yellow-300' },
  { type: 'compost', label: 'Compost', emoji: '🌱', color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/40 hover:bg-green-200 dark:hover:bg-green-800/60 border-green-300' },
  { type: 'recycle', label: 'Recycle', emoji: '♻️', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/40 hover:bg-blue-200 dark:hover:bg-blue-800/60 border-blue-300' },
];

export default function WasteSorterPage() {
  const [queue, setQueue] = useState<WasteItem[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; correct: boolean; explanation: string } | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [started, setStarted] = useState(false);

  const shuffle = (arr: WasteItem[]) => [...arr].sort(() => Math.random() - 0.5);

  const startGame = useCallback(() => {
    setQueue(shuffle(WASTE_ITEMS));
    setScore(0);
    setStreak(0);
    setTotal(0);
    setFeedback(null);
    setGameOver(false);
    setTimeLeft(60);
    setStarted(true);
  }, []);

  useEffect(() => {
    if (!started || gameOver) return;
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { setGameOver(true); clearInterval(timer); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, gameOver]);

  const handleSort = (bin: BinType) => {
    if (!started || gameOver || queue.length === 0 || feedback) return;
    const item = queue[0];
    const correct = item.correctBin === bin;
    const pts = correct ? (10 + streak * 2) : 0;
    setScore(s => s + pts);
    setStreak(s => correct ? s + 1 : 0);
    setTotal(t => t + 1);
    setFeedback({ text: correct ? `+${pts} Correct!` : 'Wrong Bin!', correct, explanation: item.explanation });

    setTimeout(() => {
      setFeedback(null);
      setQueue(q => {
        const next = q.slice(1);
        if (next.length === 0) {
          setQueue(shuffle(WASTE_ITEMS));
        }
        return next.length === 0 ? shuffle(WASTE_ITEMS) : next;
      });
    }, 1500);
  };

  const currentItem = queue[0];
  const accuracy = total > 0 ? Math.round((score / (total * 10)) * 100) : 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Games</Link>
        </Button>
        <div className="flex items-center gap-2">
          <FlaskConical className="h-6 w-6 text-yellow-500" />
          <h1 className="text-2xl font-bold">Waste Sorter Pro</h1>
        </div>
      </div>

      {!started && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🗑️</div>
          <h2 className="text-3xl font-black mb-4">Are you a Waste Wizard?</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Items will appear on the conveyor belt. Sort each one into the correct bin as quickly as possible. Streaks give bonus points! You have 60 seconds.</p>
          <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-black rounded-full px-12 py-6 text-lg" onClick={startGame}>START SORTING</Button>
        </Card>
      )}

      {started && (
        <div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card className="p-4 text-center"><div className="text-xs font-bold uppercase text-muted-foreground">Score</div><div className="text-3xl font-black text-yellow-500">{score}</div></Card>
            <Card className="p-4 text-center border-2 border-red-400"><div className="text-xs font-bold uppercase text-muted-foreground">Time Left</div><div className={cn('text-3xl font-black', timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-foreground')}>{timeLeft}s</div></Card>
            <Card className="p-4 text-center"><div className="text-xs font-bold uppercase text-muted-foreground">Streak</div><div className="text-3xl font-black text-orange-500">🔥 {streak}</div></Card>
          </div>

          {!gameOver ? (
            <div>
              <div className="relative flex items-center justify-center mb-8 h-40">
                {feedback && (
                  <div className={cn('absolute inset-0 flex flex-col items-center justify-center rounded-2xl z-10 bg-opacity-95', feedback.correct ? 'bg-green-500 text-white' : 'bg-red-500 text-white')}>
                    <div className="text-4xl font-black mb-2">{feedback.text}</div>
                    <p className="text-sm text-center max-w-sm px-4 opacity-90">{feedback.explanation}</p>
                  </div>
                )}
                {currentItem && (
                  <div className="flex flex-col items-center">
                    <span className="text-9xl drop-shadow-lg">{currentItem.emoji}</span>
                    <span className="mt-2 text-xl font-bold">{currentItem.name}</span>
                  </div>
                )}
              </div>

              <p className="text-center text-muted-foreground mb-4 font-medium">Where does this go?</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {BINS.map(bin => (
                  <button
                    key={bin.type}
                    onClick={() => handleSort(bin.type)}
                    className={cn('p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 font-bold text-lg active:scale-95', bin.bg, bin.color)}
                  >
                    <span className="text-4xl">{bin.emoji}</span>
                    {bin.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Card className="p-10 text-center">
              <div className="text-7xl mb-6">🏆</div>
              <h2 className="text-4xl font-black mb-2">Time's Up!</h2>
              <div className="grid grid-cols-3 gap-6 my-8">
                <div><div className="text-3xl font-black text-yellow-500">{score}</div><div className="text-sm text-muted-foreground">Final Score</div></div>
                <div><div className="text-3xl font-black text-blue-500">{total}</div><div className="text-sm text-muted-foreground">Items Sorted</div></div>
                <div><div className="text-3xl font-black text-green-500">{accuracy}%</div><div className="text-sm text-muted-foreground">Accuracy</div></div>
              </div>
              <Button onClick={startGame} size="lg" className="rounded-full px-12">
                <RefreshCw className="mr-2" /> Play Again
              </Button>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
