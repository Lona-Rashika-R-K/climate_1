'use client';
import Link from 'next/link';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { environmentalGames, arcadeGames, logicGames, Game } from '@/lib/games';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ArrowRight, Clock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GamesHomePage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <main>
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-2xl font-bold">Eco-Arcade</h2>
            <div className="px-2 py-1 bg-indigo-500/20 text-indigo-500 rounded text-xs font-bold uppercase tracking-wider">New</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {arcadeGames.map((game) => (
              <GameCard key={game.title} game={game} />
            ))}
          </div>
        </div>

        <div className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-2xl font-bold">Logic Puzzles</h2>
            <div className="px-2 py-1 bg-rose-500/20 text-rose-500 rounded text-xs font-bold uppercase tracking-wider">10 Games</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {logicGames.map((game) => (
              <GameCard key={game.title} game={game} />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-2xl font-bold">Environmental Games</h2>
            <div className="px-2 py-1 bg-green-500/20 text-green-600 rounded text-xs font-bold uppercase tracking-wider">Top Rated</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {environmentalGames.map((game) => (
              <GameCard key={game.title} game={game} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

function GameCard({ game }: { game: Game }) {
  return (
    <Card
      className={cn(
        'flex flex-col bg-card overflow-hidden transition-all transform hover:shadow-xl dark:hover:shadow-primary/20',
        !game.isAvailable && 'opacity-60'
      )}
    >
      <CardContent className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-4">
          {game.hideIconInCard ? (
            <div /> // Empty div to maintain layout
          ) : (
            <div className={cn('p-3 rounded-lg', game.iconBgColor)}>
              <game.icon className={cn('h-6 w-6', game.iconColor)} />
            </div>
          )}
          <div className="text-right">
            <p className="text-xs font-semibold text-muted-foreground uppercase">
              {game.difficulty}
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{game.time}</span>
            </div>
          </div>
        </div>

        <h3 className="text-xl font-bold mb-2">{game.title}</h3>
        <p className="text-muted-foreground text-sm flex-grow mb-6">
          {game.description}
        </p>

        <div className="border-t border-border pt-4">
            <div className="flex justify-between items-center text-sm mb-4">
                <span className="font-semibold text-muted-foreground">KNOWLEDGE BOUNTY</span>
                <span className="font-bold text-primary">+{game.points} XP</span>
            </div>

            <Button
            asChild
            className="w-full"
            disabled={!game.isAvailable}
            >
            <Link href={game.isAvailable ? game.href : '#'}>
                PLAY CHALLENGE <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
