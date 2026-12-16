import React from 'react';
import { Home, Grid2x2, BarChart3, Award, Settings } from 'lucide-react';
import type { AppRoute } from '../types/game';
import { cn } from '../lib/cn';

interface BottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string; icon: React.ReactNode }> = [
  { route: 'home', label: 'Home', icon: <Home className="h-5 w-5" /> },
  { route: 'categories', label: 'Play', icon: <Grid2x2 className="h-5 w-5" /> },
  { route: 'stats', label: 'Stats', icon: <BarChart3 className="h-5 w-5" /> },
  { route: 'achievements', label: 'Badges', icon: <Award className="h-5 w-5" /> },
  { route: 'settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
];

export const BottomNav: React.FC<BottomNavProps> = ({ currentRoute, onNavigate }) => {
  return (
    <nav
      aria-label="Primary navigation"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#34394F] bg-[#111425]/95 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 pt-1.5">
        {NAV_ITEMS.map((item) => {
          const active = currentRoute === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className={cn(
                'flex min-h-12 min-w-14 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition-colors',
                active ? 'text-[#FFD54A]' : 'text-[#A1A6BB] hover:text-[#F8FAFC]',
              )}
              aria-current={active ? 'page' : undefined}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const DesktopHeader: React.FC<{
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  logo: React.ReactNode;
}> = ({ currentRoute, onNavigate, logo }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#34394F]/80 bg-[#111425]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="cursor-pointer text-left"
          aria-label="Go to Home"
        >
          {logo}
        </button>

        <nav aria-label="Desktop navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                  active
                    ? 'bg-[#22263B] text-[#FFD54A]'
                    : 'text-[#A1A6BB] hover:bg-[#191D30] hover:text-[#F8FAFC]',
                )}
                aria-current={active ? 'page' : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className={cn(
              'cursor-pointer rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              currentRoute === 'about'
                ? 'bg-[#22263B] text-[#FFD54A]'
                : 'text-[#A1A6BB] hover:bg-[#191D30] hover:text-[#F8FAFC]',
            )}
          >
            About
          </button>
        </nav>
      </div>
    </header>
  );
};
