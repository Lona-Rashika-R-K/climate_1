'use client';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Fish, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface FoodChain {
  id: string;
  title: string;
  ecosystem: string;
  description: string;
  organisms: string[];
  correctOrder: number[];
  fact: string;
}

const FOOD_CHAINS: FoodChain[] = [
  {
    id: 'coral-reef',
    title: 'Coral Reef Chain',
    ecosystem: '🐠 Coral Reef',
    description: 'Arrange these coral reef organisms from producer to apex predator.',
    organisms: ['🦈 Shark', '🦐 Shrimp', '🌿 Phytoplankton', '🐠 Clownfish', '🐙 Octopus'],
    correctOrder: [2, 1, 3, 4, 0], // Phytoplankton → Shrimp → Clownfish → Octopus → Shark
    fact: 'Phytoplankton produce over 50% of the world\'s oxygen through photosynthesis, despite living in the ocean.'
  },
  {
    id: 'arctic',
    title: 'Arctic Tundra Chain',
    ecosystem: '❄️ Arctic',
    description: 'Order these Arctic species from the primary producer up to the top predator.',
    organisms: ['🐺 Arctic Wolf', '🌾 Arctic Grass', '🐭 Lemming', '🦊 Arctic Fox'],
    correctOrder: [1, 2, 3, 0], // Grass → Lemming → Arctic Fox → Wolf
    fact: 'Lemmings are a keystone prey species. Their population cycles directly control the populations of Arctic foxes and wolves.'
  },
  {
    id: 'savanna',
    title: 'African Savanna Chain',
    ecosystem: '🌅 Savanna',
    description: 'Reconstruct the African savanna food chain in the correct order.',
    organisms: ['🌿 Savanna Grass', '🦓 Zebra', '🦁 Lion', '🦟 Grasshopper', '🐸 Frog'],
    correctOrder: [0, 3, 4, 1, 2], // Grass → Grasshopper → Frog → Zebra → Lion
    fact: 'Lions are apex predators that regulate herbivore populations — without them, overgrazing would destroy the savanna ecosystem.'
  },
  {
    id: 'deep-ocean',
    title: 'Deep Ocean Chain',
    ecosystem: '🌊 Deep Ocean',
    description: 'Arrange these deep ocean creatures from smallest primary producer to apex predator.',
    organisms: ['🐋 Sperm Whale', '🦑 Giant Squid', '🦐 Krill', '🐟 Lanternfish', '🌿 Algae'],
    correctOrder: [4, 2, 3, 1, 0], // Algae → Krill → Lanternfish → Giant Squid → Sperm Whale
    fact: 'Sperm Whales dive up to 3km deep to hunt Giant Squid, making them the deepest-diving toothed whale species.'
  },
  {
    id: 'rainforest',
    title: 'Amazon Rainforest Chain',
    ecosystem: '🌴 Rainforest',
    description: 'Put the Amazon rainforest ecosystem in order from the sun\'s energy producer to the top of the chain.',
    organisms: ['🦅 Harpy Eagle', '🐊 Caiman', '🍃 Leaves', '🦜 Parrot', '🐍 Anaconda'],
    correctOrder: [2, 3, 4, 1, 0], // Leaves → Parrot → Anaconda → Caiman → Harpy Eagle
    fact: 'Harpy Eagles have the largest talons of any living eagle, strong enough to crush a monkey\'s skull — they are the rainforest\'s apex avian predator.'
  },
];

export default function FoodWebPage() {
  const [currentChainIdx, setCurrentChainIdx] = useState(0);
  const [userOrder, setUserOrder] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const chain = FOOD_CHAINS[currentChainIdx];

  const startGame = useCallback(() => {
    setCurrentChainIdx(0);
    setUserOrder([]);
    setSubmitted(false);
    setScore(0);
    setStarted(true);
    setCompleted(false);
  }, []);

  const selectOrganism = (idx: number) => {
    if (submitted) return;
    if (userOrder.includes(idx)) {
      setUserOrder(o => o.filter(i => i !== idx));
    } else {
      setUserOrder(o => [...o, idx]);
    }
  };

  const checkAnswer = () => {
    if (userOrder.length !== chain.organisms.length) return;
    setSubmitted(true);
  };

  const isCorrect = () => JSON.stringify(userOrder) === JSON.stringify(chain.correctOrder);

  const nextChain = () => {
    if (isCorrect()) setScore(s => s + 100);
    if (currentChainIdx + 1 >= FOOD_CHAINS.length) {
      setCompleted(true);
    } else {
      setCurrentChainIdx(i => i + 1);
      setUserOrder([]);
      setSubmitted(false);
    }
  };

  const selectedSet = new Set(userOrder);

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Fish className="h-6 w-6 text-cyan-500" />
          <h1 className="text-2xl font-bold">Food Web Weaver</h1>
        </div>
      </div>

      {!started && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🌊</div>
          <h2 className="text-3xl font-black mb-4">Reconstruct the Food Web</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Click organisms in the correct order from the primary producer at the base up to the apex predator at the top. Master {FOOD_CHAINS.length} different ecosystems.</p>
          <Button size="lg" className="bg-cyan-500 hover:bg-cyan-600 text-white rounded-full px-12 py-6 text-lg" onClick={startGame}>WEAVE THE WEB</Button>
        </Card>
      )}

      {started && !completed && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <div className="text-sm font-bold text-muted-foreground">Chain {currentChainIdx + 1} / {FOOD_CHAINS.length}</div>
            <div className="text-xl font-black text-cyan-500">{score} pts</div>
          </div>

          <Card className="p-6 mb-6">
            <div className="text-2xl mb-1">{chain.ecosystem}</div>
            <h2 className="text-xl font-bold mb-1">{chain.title}</h2>
            <p className="text-muted-foreground">{chain.description}</p>
          </Card>

          {/* Selected Order Display */}
          <div className="mb-4">
            <p className="text-sm font-bold text-muted-foreground uppercase mb-2">Your Chain (click to deselect):</p>
            <div className="flex items-center flex-wrap gap-2 min-h-12 p-3 rounded-lg bg-muted">
              {userOrder.map((idx, pos) => (
                <button key={pos} onClick={() => selectOrganism(idx)}
                  className="flex items-center gap-1 bg-background rounded-lg px-3 py-2 border text-lg font-semibold hover:bg-destructive/10 transition-colors">
                  {pos > 0 && <span className="text-muted-foreground mr-1">→</span>}
                  {chain.organisms[idx]}
                </button>
              ))}
              {userOrder.length === 0 && <span className="text-muted-foreground text-sm">Select organisms below in order...</span>}
            </div>
          </div>

          {/* Available Organisms */}
          <p className="text-sm font-bold text-muted-foreground uppercase mb-2">Available Organisms (click to add):</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {chain.organisms.map((org, idx) => (
              <button key={idx} onClick={() => selectOrganism(idx)} disabled={submitted}
                className={cn('p-4 rounded-xl border-2 text-left font-semibold text-lg transition-all',
                  selectedSet.has(idx) ? 'bg-cyan-100 dark:bg-cyan-900/40 border-cyan-400 opacity-50' : 'bg-card hover:bg-accent border-border hover:border-cyan-400'
                )}>
                {org}
              </button>
            ))}
          </div>

          {submitted && (
            <div className={cn('p-4 rounded-xl mb-4 text-white', isCorrect() ? 'bg-green-600' : 'bg-red-600')}>
              <div className="flex items-center gap-2 font-bold text-lg mb-2">
                {isCorrect() ? <CheckCircle /> : <XCircle />}
                {isCorrect() ? '+100 pts — Correct!' : 'Not quite right!'}
              </div>
              <p className="text-sm opacity-90"><strong>Correct order:</strong> {chain.correctOrder.map(i => chain.organisms[i]).join(' → ')}</p>
              <p className="mt-2 text-sm opacity-90">💡 <strong>Eco Fact:</strong> {chain.fact}</p>
            </div>
          )}

          <div className="flex gap-3">
            {!submitted ? (
              <Button className="w-full" disabled={userOrder.length !== chain.organisms.length} onClick={checkAnswer}>CHECK MY CHAIN</Button>
            ) : (
              <Button className="w-full bg-cyan-500 hover:bg-cyan-600" onClick={nextChain}>
                {currentChainIdx + 1 >= FOOD_CHAINS.length ? 'SEE RESULTS' : 'NEXT CHAIN →'}
              </Button>
            )}
          </div>
        </div>
      )}

      {completed && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🏆</div>
          <h2 className="text-4xl font-black mb-2">Food Web Master!</h2>
          <div className="text-5xl font-black text-cyan-500 my-6">{score} / {FOOD_CHAINS.length * 100} pts</div>
          <p className="text-muted-foreground mb-8">You reconstructed all {FOOD_CHAINS.length} ecosystems!</p>
          <Button onClick={startGame} size="lg" className="rounded-full px-12"><RefreshCw className="mr-2" /> Play Again</Button>
        </Card>
      )}
    </div>
  );
}
