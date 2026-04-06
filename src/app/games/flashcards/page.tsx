'use client';

import {
  generateFlashcardContent,
  type GenerateFlashcardContentOutput,
} from '@/ai/flows/generate-flashcard-content';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Loader2, Repeat, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';

type Flashcard = GenerateFlashcardContentOutput['flashcards'][0];

export default function FlashcardsPage() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  const loadFlashcards = async () => {
    setIsLoading(true);
    try {
      const data = await generateFlashcardContent({ numberOfFlashcards: 8 });
      setFlashcards(data.flashcards);
      setCount(data.flashcards.length);
    } catch (error) {
      console.error('Failed to load flashcards:', error);
      toast({
        title: 'Error',
        description: 'Failed to load flashcards. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFlashcards();
  }, []);

  useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on('select', () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  if (isLoading) {
    return <FlashcardsLoadingSkeleton />;
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center">
      <Card className="w-full mb-4 border-none shadow-none bg-transparent">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Flashcards</CardTitle>
          <CardDescription>
            Click a card to flip it. Use arrows to navigate.
          </CardDescription>
        </CardHeader>
      </Card>
      {flashcards.length > 0 ? (
        <Carousel setApi={setApi} className="w-full">
          <CarouselContent>
            {flashcards.map((flashcard, index) => (
              <CarouselItem key={index}>
                <FlashcardItem
                  term={flashcard.term}
                  definition={flashcard.definition}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      ) : (
        <p>No flashcards to display.</p>
      )}
      <div className="py-2 text-center text-sm text-muted-foreground">
        Card {current} of {count}
      </div>
      <Button onClick={loadFlashcards} variant="outline" className="mt-4">
        <Repeat className="mr-2 h-4 w-4" />
        New Set
      </Button>
    </div>
  );
}

function FlashcardItem({ term, definition }: { term: string; definition: string }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="p-1 perspective-[1000px] h-80" onClick={() => setIsFlipped(!isFlipped)}>
      <div
        className={cn(
          'relative w-full h-full transform-style-3d transition-transform duration-700',
          isFlipped && 'rotate-y-180'
        )}
      >
        {/* Front of card */}
        <Card className="absolute w-full h-full backface-hidden flex items-center justify-center">
          <CardContent className="p-6 text-center">
            <p className="text-3xl font-bold text-primary">{term}</p>
          </CardContent>
        </Card>
        {/* Back of card */}
        <Card className="absolute w-full h-full backface-hidden rotate-y-180 flex items-center justify-center">
          <CardContent className="p-6 text-center">
            <p className="text-lg text-muted-foreground">{definition}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const FlashcardsLoadingSkeleton = () => (
  <div className="max-w-2xl mx-auto flex flex-col items-center">
    <Skeleton className="h-8 w-1/3 mb-2" />
    <Skeleton className="h-4 w-1/2 mb-4" />
    <div className="w-full p-1 relative">
      <Skeleton className="w-full h-80" />
      <Skeleton className="absolute left-[-3rem] top-1/2 -translate-y-1/2 h-8 w-8 rounded-full" />
      <Skeleton className="absolute right-[-3rem] top-1/2 -translate-y-1/2 h-8 w-8 rounded-full" />
    </div>
    <Skeleton className="h-4 w-1/4 mt-2" />
    <Skeleton className="h-10 w-32 mt-4" />
  </div>
);
