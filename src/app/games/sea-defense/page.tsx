'use client';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type DefenseType = 'seawall' | 'mangrove' | 'levee' | 'empty';

interface DefenseOption {
  type: DefenseType;
  name: string;
  emoji: string;
  cost: number;
  protection: number;
  description: string;
}

const DEFENSES: DefenseOption[] = [
  { type: 'seawall', name: 'Sea Wall', emoji: '🪨', cost: 15, protection: 10, description: 'Concrete barrier. High protection but expensive and blocks ecosystem.' },
  { type: 'mangrove', name: 'Mangrove Forest', emoji: '🌴', cost: 5, protection: 6, description: 'Natural barrier. Cheaper, sequesters carbon, supports marine life.' },
  { type: 'levee', name: 'Earth Levee', emoji: '🏔️', cost: 8, protection: 8, description: 'Medium-cost earthen embankment. Good protection, more ecological than concrete.' },
];

interface CoastalZone {
  id: number;
  name: string;
  population: number;
  risk: number; // 1-10 storm surge risk
  placed: DefenseType;
}

const SCENARIOS = [
  {
    title: 'Coastal Village Defense',
    budget: 40,
    target: 60, // min total protection score needed
    hint: 'Budget is tight! Use mangroves where possible, sea walls only where risk is highest.',
    zones: [
      { id: 0, name: 'Fishing Village', population: 500, risk: 8, placed: 'empty' },
      { id: 1, name: 'Rice Paddies', population: 50, risk: 3, placed: 'empty' },
      { id: 2, name: 'Tourist Beach', population: 200, risk: 6, placed: 'empty' },
      { id: 3, name: 'Harbor', population: 1200, risk: 9, placed: 'empty' },
      { id: 4, name: 'Wetland Estuary', population: 10, risk: 2, placed: 'empty' },
    ]
  },
  {
    title: 'City Coastline',
    budget: 60,
    target: 100,
    hint: 'Protect the most populated zones first. Every dollar counts!',
    zones: [
      { id: 0, name: 'Downtown Port', population: 50000, risk: 9, placed: 'empty' },
      { id: 1, name: 'Residential South', population: 15000, risk: 7, placed: 'empty' },
      { id: 2, name: 'Industrial Zone', population: 2000, risk: 5, placed: 'empty' },
      { id: 3, name: 'Nature Reserve', population: 0, risk: 4, placed: 'empty' },
      { id: 4, name: 'Airport Peninsula', population: 500, risk: 8, placed: 'empty' },
      { id: 5, name: 'Suburban Coast', population: 8000, risk: 6, placed: 'empty' },
    ]
  }
];

export default function SeaDefensePage() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [zones, setZones] = useState<CoastalZone[]>(SCENARIOS[0].zones.map(z => ({ ...z })) as CoastalZone[]);
  const [selectedDefense, setSelectedDefense] = useState<DefenseType>('mangrove');
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const scenario = SCENARIOS[scenarioIdx];

  const startGame = useCallback((idx = 0) => {
    setScenarioIdx(idx);
    setZones(SCENARIOS[idx].zones.map(z => ({ ...z })) as CoastalZone[]);
    setSelectedDefense('mangrove');
    setStarted(true);
    setCompleted(false);
  }, []);

  const getTotalCost = (zns: CoastalZone[]) => {
    return zns.reduce((sum, z) => {
      const d = DEFENSES.find(d => d.type === z.placed);
      return sum + (d?.cost || 0);
    }, 0);
  };

  const getTotalProtection = (zns: CoastalZone[]) => {
    return zns.reduce((sum, z) => {
      const d = DEFENSES.find(d => d.type === z.placed);
      return sum + (d ? d.protection * z.risk : 0);
    }, 0);
  };

  const placeDefense = (zoneId: number) => {
    const newZones = zones.map(z => {
      if (z.id !== zoneId) return z;
      const newPlaced = z.placed === selectedDefense ? 'empty' : selectedDefense;
      return { ...z, placed: newPlaced as DefenseType };
    });

    if (getTotalCost(newZones) <= scenario.budget) {
      setZones(newZones);
    }
  };

  const totalCost = getTotalCost(zones);
  const totalProtection = getTotalProtection(zones);
  const budgetLeft = scenario.budget - totalCost;
  const goalMet = totalProtection >= scenario.target;

  const submitScenario = () => {
    const pts = goalMet ? Math.max(0, 200 - (totalCost - 0) * 2) : 0; // Bonus for saving budget
    setScore(s => s + pts);
    if (scenarioIdx + 1 < SCENARIOS.length) {
      startGame(scenarioIdx + 1);
    } else {
      setCompleted(true);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-6 flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href="/games"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link>
        </Button>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌊</span>
          <h1 className="text-2xl font-bold">Sea Level Defense</h1>
        </div>
      </div>

      {!started && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🏖️</div>
          <h2 className="text-3xl font-black mb-4">Protect the Coast!</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">Rising seas threaten coastal communities. You have a limited budget — strategically place sea defenses to protect the most people. Mix cheap natural solutions with expensive hard infrastructure!</p>
          <Button size="lg" className="bg-blue-700 hover:bg-blue-800 text-white rounded-full px-12 py-6 text-lg" onClick={() => startGame(0)}>DEFEND THE COAST</Button>
        </Card>
      )}

      {started && !completed && (
        <div>
          <div className="flex justify-between mb-2">
            <div><h2 className="font-bold text-lg">{scenario.title}</h2><p className="text-sm text-muted-foreground">{scenario.hint}</p></div>
            <span className="text-xl font-black text-blue-700">{score} pts</span>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Card className="p-3 text-center"><div className="text-xs font-bold text-muted-foreground uppercase">Budget Left</div><div className={cn('text-2xl font-black', budgetLeft < 0 ? 'text-red-500' : 'text-green-600')}>${budgetLeft}M</div></Card>
            <Card className="p-3 text-center"><div className="text-xs font-bold text-muted-foreground uppercase">Protection</div><div className={cn('text-2xl font-black', goalMet ? 'text-green-600' : 'text-amber-500')}>{totalProtection}/{scenario.target}</div></Card>
            <Card className="p-3 text-center"><div className="text-xs font-bold text-muted-foreground uppercase">Status</div><div className={cn('text-xl font-black', goalMet ? 'text-green-600' : 'text-red-500')}>{goalMet ? '✅ Safe' : '⚠️ At Risk'}</div></Card>
          </div>

          {/* Defense Selector */}
          <div className="flex gap-2 mb-4">
            {DEFENSES.map(def => (
              <button key={def.type} onClick={() => setSelectedDefense(def.type)}
                className={cn('flex-1 p-3 rounded-xl border-2 text-center text-sm transition-all',
                  selectedDefense === def.type ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' : 'border-border bg-card hover:border-blue-300')}>
                <div className="text-2xl">{def.emoji}</div>
                <div className="font-bold">{def.name}</div>
                <div className="text-muted-foreground">${def.cost}M | +{def.protection}⚔️</div>
              </button>
            ))}
            <button onClick={() => setSelectedDefense('empty')}
              className={cn('flex-1 p-3 rounded-xl border-2 text-center text-sm transition-all',
                selectedDefense === 'empty' ? 'border-red-500 bg-red-50 dark:bg-red-900/30' : 'border-border bg-card hover:border-red-300')}>
              <div className="text-2xl">🗑️</div>
              <div className="font-bold">Remove</div>
              <div className="text-muted-foreground text-xs">Erase defense</div>
            </button>
          </div>

          {/* Coastal Zones */}
          <div className="space-y-2 mb-6">
            {zones.map(zone => {
              const placed = DEFENSES.find(d => d.type === zone.placed);
              return (
                <button key={zone.id} onClick={() => placeDefense(zone.id)}
                  className={cn('w-full p-4 rounded-xl border-2 flex items-center gap-4 text-left transition-all hover:border-blue-400',
                    placed ? 'border-blue-300 bg-blue-50 dark:bg-blue-900/20' : 'border-border bg-card')}>
                  <div>
                    <p className="font-bold">{zone.name}</p>
                    <p className="text-xs text-muted-foreground">👥 {zone.population.toLocaleString()} people | 🌊 Risk: {zone.risk}/10</p>
                  </div>
                  <div className="ml-auto text-right">
                    {placed ? (
                      <div><span className="text-2xl">{placed.emoji}</span><p className="text-xs font-bold text-blue-600">{placed.name}</p></div>
                    ) : (
                      <span className="text-muted-foreground text-sm">Click to place</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <Button className="w-full" disabled={!goalMet} onClick={submitScenario}>
            {goalMet ? <><CheckCircle className="mr-2" /> Submit Defense Plan</> : `Need ${scenario.target - totalProtection} more protection to be safe`}
          </Button>
        </div>
      )}

      {completed && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🏆</div>
          <h2 className="text-4xl font-black mb-2">Coast Defended!</h2>
          <div className="text-5xl font-black text-blue-700 my-6">{score} pts</div>
          <Button onClick={() => startGame(0)} size="lg" className="rounded-full px-12"><RefreshCw className="mr-2" /> Play Again</Button>
        </Card>
      )}
    </div>
  );
}
