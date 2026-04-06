
'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { textbooks, type Textbook } from '@/lib/learning-content';
import { cn } from '@/lib/utils';
import { Clock, BarChart, BookOpen } from 'lucide-react';

type FilterCategory = 'All Topics' | 'Science' | 'Action';

export default function LearningPage() {
  const [filter, setFilter] = useState<FilterCategory>('All Topics');

  const filteredTextbooks =
    filter === 'All Topics'
      ? textbooks
      : textbooks.filter((t) => t.category === filter);

  return (
    <>
      <header className="container mx-auto px-4 py-8 md:py-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
          Environmental Library
        </h1>
        <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
          Comprehensive textbooks covering core scientific topics.
        </p>
        <div className="mt-6 flex items-center gap-2">
          {(['All Topics', 'Science', 'Action'] as FilterCategory[]).map(
            (category) => (
              <Button
                key={category}
                variant={filter === category ? 'default' : 'outline'}
                onClick={() => setFilter(category)}
                className="rounded-full"
              >
                {category}
              </Button>
            )
          )}
        </div>
      </header>

      <div className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTextbooks.map((textbook) => (
            <LearningCard key={textbook.title} textbook={textbook} />
          ))}
        </div>
      </div>
    </>
  );
}

function LearningCard({ textbook }: { textbook: Textbook }) {
  return (
    <Card className="overflow-hidden flex flex-col h-full group">
      <div className="relative">
        <Image
          src={textbook.imageUrl}
          alt={textbook.title}
          width={600}
          height={400}
          data-ai-hint={textbook.imageHint}
          className="object-cover w-full h-48 transition-transform duration-300 group-hover:scale-105"
        />
        <Badge className="absolute top-4 left-4" variant="secondary">
          {textbook.difficulty}
        </Badge>
      </div>
      <CardContent className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold mb-2">{textbook.title}</h3>
        <p className="text-muted-foreground text-sm flex-grow">
          {textbook.description}
        </p>
        <div className="flex items-center gap-6 text-sm text-muted-foreground mt-4">
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span>{textbook.time}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BarChart className="h-4 w-4" />
            <span>{textbook.points} pts</span>
          </div>
        </div>
      </CardContent>
      <div className="p-6 pt-0 mt-auto">
        <Button asChild className="w-full">
          <Link
            href={`/learning/${textbook.topicSlug}/${textbook.subtopicSlug}`}
          >
            <BookOpen className="mr-2 h-4 w-4" /> Open Textbook
          </Link>
        </Button>
      </div>
    </Card>
  );
}

    