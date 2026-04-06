import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function LearningLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <header className="sticky top-16 bg-background/80 backdrop-blur-sm border-b z-10">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <Button variant="ghost" asChild>
            <Link href="/learning" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Topics
            </Link>
          </Button>
        </div>
      </header>
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        {children}
      </main>
    </div>
  );
}
