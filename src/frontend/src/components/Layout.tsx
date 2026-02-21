import { type ReactNode } from 'react';
import Navigation from './Navigation';
import LoginButton from './LoginButton';
import { Heart } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const appIdentifier = encodeURIComponent(window.location.hostname || 'student-portal');

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-cream via-background to-sage/5">
      <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/assets/generated/diploma-icon.dim_128x128.png"
                alt="Diploma"
                className="w-10 h-10"
              />
              <h1 className="text-2xl font-bold text-foreground">Student Portal</h1>
            </div>
            <LoginButton />
          </div>
        </div>
      </header>

      <Navigation />

      <main className="flex-1 container mx-auto px-4 py-8">{children}</main>

      <footer className="bg-card border-t border-border mt-auto">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-1">
            © {new Date().getFullYear()} Student Portal. Built with{' '}
            <Heart className="w-4 h-4 text-terracotta fill-terracotta" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
