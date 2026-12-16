import React, { Suspense, lazy, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { AppRoute } from './types/game';
import { GameProvider } from './features/game/GameContext';
import { useGame } from './features/game/useGame';
import { BottomNav, DesktopHeader } from './components/BottomNav';
import { Logo } from './components/Logo';
import { HomePage } from './pages/HomePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { PlayPage } from './pages/PlayPage';
import { ResultsPage } from './pages/ResultsPage';

const StatsPage = lazy(() =>
  import('./pages/StatsPage').then((m) => ({ default: m.StatsPage })),
);
const AchievementsPage = lazy(() =>
  import('./pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ContentStudioPage = lazy(() =>
  import('./pages/ContentStudioPage').then((m) => ({ default: m.ContentStudioPage })),
);

const VALID_ROUTES: AppRoute[] = [
  'home',
  'categories',
  'play',
  'results',
  'stats',
  'achievements',
  'settings',
  'about',
  'studio',
];

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '') as AppRoute;
  return VALID_ROUTES.includes(path) ? path : 'home';
}

const AppShell: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const { toast, dismissToast } = useGame();

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      const targetPath = nextRoute === 'home' ? '/' : `/${nextRoute}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ route: nextRoute }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <div className="min-h-dvh bg-[#111425] text-[#F8FAFC]">
      <div className="hidden md:block">
        <DesktopHeader
          currentRoute={route}
          onNavigate={navigate}
          logo={<Logo compact />}
        />
      </div>

      <main>
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#A1A6BB]">
              Loading...
            </div>
          }
        >
          {route === 'home' && <HomePage onNavigate={navigate} />}
          {route === 'categories' && <CategoriesPage onNavigate={navigate} />}
          {route === 'play' && <PlayPage onNavigate={navigate} />}
          {route === 'results' && <ResultsPage onNavigate={navigate} />}
          {route === 'stats' && <StatsPage onNavigate={navigate} />}
          {route === 'achievements' && <AchievementsPage />}
          {route === 'settings' && <SettingsPage onNavigate={navigate} />}
          {route === 'about' && <AboutPage onNavigate={navigate} />}
          {route === 'studio' && <ContentStudioPage onNavigate={navigate} />}
        </Suspense>
      </main>

      {route !== 'play' && <BottomNav currentRoute={route} onNavigate={navigate} />}

      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-4 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-[#FFD54A]/50 bg-[#22263B] p-4 shadow-2xl"
        >
          <div className="flex-1">
            <p className="text-sm font-bold text-[#FFD54A]">{toast.title}</p>
            {toast.subtitle && <p className="mt-0.5 text-xs text-[#F8FAFC]">{toast.subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-[#A1A6BB] hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <GameProvider>
      <AppShell />
    </GameProvider>
  );
}

export default App;
