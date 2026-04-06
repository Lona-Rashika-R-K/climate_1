import { cn } from '@/lib/utils';
import { Sprout } from 'lucide-react';

type PageHeaderProps = {
  title: string;
  subtitle: string;
  className?: string;
};

export function PageHeader({ title, subtitle, className }: PageHeaderProps) {
  return (
    <header className={cn('text-center py-12 md:py-16', className)}>
      <div className="flex items-center justify-center gap-4 mb-4">
        <Sprout className="h-10 w-10 text-primary" />
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary to-green-400">
          {title}
        </h1>
      </div>
      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
        {subtitle}
      </p>
    </header>
  );
}
