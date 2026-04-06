'use client';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Waves, RefreshCw, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// Ecosystem connections: Relationship type matching game
interface Connection { from: string; to: string; relation: string; explanation: string; }
interface Round {
  title: string;
  ecosystem: string;
  nodes: string[];
  connections: Connection[];
  question: string;
}

const ROUNDS: Round[] = [
  {
    title: 'Coral Reef Relationships',
    ecosystem: '🐠 Coral Reef',
    question: 'What relationships hold this reef together? Match each pair with the correct ecological relationship!',
    nodes: ['Clownfish', 'Anemone', 'Coral', 'Zooxanthellae Algae', 'Parrotfish', 'Dead Coral'],
    connections: [
      { from: 'Clownfish', to: 'Anemone', relation: 'Mutualism', explanation: 'Clownfish get protection; anemones get cleaning and nutrients from the fish\'s waste.' },
      { from: 'Zooxanthellae Algae', to: 'Coral', relation: 'Mutualism', explanation: 'Algae photosynthesize and provide coral with up to 90% of its energy; coral gives algae shelter.' },
      { from: 'Parrotfish', to: 'Dead Coral', relation: 'Predation', explanation: 'Parrotfish scrape and eat algae off dead coral, creating the fine white sand of tropical beaches.' },
    ],
  },
  {
    title: 'Savanna Interdependence',
    ecosystem: '🦁 Savanna',
    question: 'Identify the ecological relationships that maintain the African Savanna balance.',
    nodes: ['Lion', 'Zebra', 'Grass', 'Oxpecker Bird', 'Buffalo', 'Tick'],
    connections: [
      { from: 'Lion', to: 'Zebra', relation: 'Predation', explanation: 'Lions hunt zebras, controlling population sizes and keeping the herbivore community in check.' },
      { from: 'Oxpecker Bird', to: 'Buffalo', relation: 'Mutualism', explanation: 'Oxpeckers eat ticks and parasites off buffalo; buffalo get parasite removal; birds get food.' },
      { from: 'Tick', to: 'Buffalo', relation: 'Parasitism', explanation: 'Ticks feed on buffalo blood without benefit to the host — a classic host-parasite relationship.' },
    ],
  },
];

const RELATIONS = ['Mutualism', 'Commensalism', 'Parasitism', 'Predation', 'Competition'];

export default function EcosystemMatchPage() {
  const [roundIdx, setRoundIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const round = ROUNDS[roundIdx];

  const startGame = useCallback(() => {
    setRoundIdx(0);
    setAnswers({});
    setSubmitted(false);
    setScore(0);
    setStarted(true);
    setCompleted(false);
  }, []);

  const select = (connIdx: number, relation: string) => {
    if (submitted) return;
    setAnswers(a => ({ ...a, [connIdx]: relation }));
  };

  const submit = () => {
    let pts = 0;
    round.connections.forEach((conn, i) => { if (answers[i] === conn.relation) pts += 100; });
    setScore(s => s + pts);
    setSubmitted(true);
  };

  const next = () => {
    if (roundIdx + 1 < ROUNDS.length) {
      setRoundIdx(i => i + 1);
      setAnswers({});
      setSubmitted(false);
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
          <Waves className="h-6 w-6 text-teal-500" />
          <h1 className="text-2xl font-bold">Ecosystem Connections</h1>
        </div>
      </div>

      {!started && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🕸️</div>
          <h2 className="text-3xl font-black mb-4">Classify the Relationships!</h2>
          <p className="text-muted-foreground mb-4 max-w-md mx-auto">Every organism in an ecosystem is connected. Classify the ecological relationship between each pair of species.</p>
          <div className="grid grid-cols-3 gap-2 text-sm mb-8 max-w-lg mx-auto">
            {[
              ['Mutualism', 'Both benefit (+/+)'],
              ['Commensalism', 'One benefits, other neutral (+/0)'],
              ['Parasitism', 'One benefits at other\'s expense (+/-)'],
              ['Predation', 'Predator hunts prey (+/-)'],
              ['Competition', 'Both compete for same resource (-/-)'],
            ].map(([name, desc]) => <div key={name} className="col-span-1 font-bold">{name}: <span className="font-normal text-muted-foreground">{desc}</span></div>)}
          </div>
          <Button size="lg" className="bg-teal-500 hover:bg-teal-600 text-white rounded-full px-12 py-6 text-lg" onClick={startGame}>BEGIN</Button>
        </Card>
      )}

      {started && !completed && (
        <div>
          <div className="flex justify-between mb-4">
            <div><p className="text-2xl">{round.ecosystem}</p><h2 className="font-bold text-lg">{round.title}</h2></div>
            <span className="text-xl font-black text-teal-500">{score} pts</span>
          </div>
          <p className="text-muted-foreground mb-6">{round.question}</p>

          <div className="space-y-6 mb-6">
            {round.connections.map((conn, i) => (
              <Card key={i} className="p-4">
                <p className="font-bold mb-3 text-lg">
                  <span className="text-primary">{conn.from}</span> ↔ <span className="text-primary">{conn.to}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {RELATIONS.map(rel => (
                    <button key={rel} onClick={() => select(i, rel)} disabled={submitted}
                      className={cn('px-3 py-1.5 rounded-full border-2 text-sm font-semibold transition-all',
                        answers[i] === rel
                          ? (submitted ? (rel === conn.relation ? 'bg-green-500 text-white border-green-500' : 'bg-red-500 text-white border-red-500') : 'bg-teal-500 text-white border-teal-500')
                          : submitted && rel === conn.relation ? 'bg-green-100 text-green-700 border-green-500' : 'bg-card border-border hover:border-teal-400'
                      )}>
                      {rel}
                    </button>
                  ))}
                </div>
                {submitted && (
                  <div className={cn('mt-3 p-3 rounded-lg text-sm', answers[i] === conn.relation ? 'bg-green-50 dark:bg-green-900/20 text-green-700' : 'bg-red-50 dark:bg-red-900/20 text-red-700')}>
                    <strong>{answers[i] === conn.relation ? '✅ Correct!' : `❌ It's ${conn.relation}.`}</strong> {conn.explanation}
                  </div>
                )}
              </Card>
            ))}
          </div>

          {!submitted
            ? <Button className="w-full bg-teal-500 hover:bg-teal-600" disabled={Object.keys(answers).length < round.connections.length} onClick={submit}>SUBMIT ANSWERS</Button>
            : <Button className="w-full" onClick={next}>{roundIdx + 1 < ROUNDS.length ? 'Next Ecosystem →' : 'See Results'}</Button>
          }
        </div>
      )}

      {completed && (
        <Card className="p-10 text-center">
          <div className="text-7xl mb-6">🏆</div>
          <h2 className="text-4xl font-black mb-2">Ecosystem Expert!</h2>
          <div className="text-5xl font-black text-teal-500 my-6">{score} pts</div>
          <Button onClick={startGame} size="lg" className="rounded-full px-12"><RefreshCw className="mr-2" /> Play Again</Button>
        </Card>
      )}
    </div>
  );
}
