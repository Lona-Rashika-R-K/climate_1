'use client';
import Link from 'next/link';
import {
  LayoutDashboard,
  BookOpen,
  Gamepad2,
  Leaf,
  LogIn,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Chatbot } from '@/components/chatbot';
import { ThemeToggle } from '@/components/theme-toggle';

export function Navbar() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  return (
    <nav className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Leaf className="h-7 w-7 text-primary" />
            <span className="font-bold text-lg">EcoQuestIndia</span>
          </Link>
          <div className="hidden md:flex items-center gap-1">
            {user && (
              <>
                <NavLink href="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </NavLink>
                <NavLink href="/games" active>
                  <Gamepad2 className="h-4 w-4" />
                  Games
                </NavLink>
                <NavLink href="/learning">
                  <BookOpen className="h-4 w-4" />
                  Learning
                </NavLink>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isUserLoading ? null : user ? (
              <>
                <Chatbot />
                <ThemeToggle />
                <Link href="/profile" className="rounded-full overflow-hidden hover:ring-2 hover:ring-primary transition-all">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.photoURL ?? ''} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {user.email?.[0].toUpperCase() ?? 'A'}
                    </AvatarFallback>
                  </Avatar>
                </Link>
              </>
            ) : (
              <Button asChild>
                <Link href="/login">
                  <LogIn className="mr-2 h-4 w-4" />
                  Login
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  href,
  children,
  active = false,
}: {
  href: string;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary px-3 py-2 rounded-md',
        active && 'text-primary bg-accent'
      )}
    >
      {children}
    </Link>
  );
}
