import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';

const PlayersPage = lazy(() => import('./pages/PlayersPage').then((m) => ({ default: m.PlayersPage })));
const PlayerProfilePage = lazy(() =>
  import('./pages/PlayerProfilePage').then((m) => ({ default: m.PlayerProfilePage }))
);
const TeamsPage = lazy(() => import('./pages/TeamsPage').then((m) => ({ default: m.TeamsPage })));
const TeamProfilePage = lazy(() =>
  import('./pages/TeamProfilePage').then((m) => ({ default: m.TeamProfilePage }))
);
const LegendsPage = lazy(() => import('./pages/LegendsPage').then((m) => ({ default: m.LegendsPage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const StatisticsPage = lazy(() =>
  import('./pages/StatisticsPage').then((m) => ({ default: m.StatisticsPage }))
);

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function RouteFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="inline-flex items-center gap-2.5 text-sm font-medium text-navy-900">
        <span className="w-2.5 h-2.5 rounded-xs bg-pitch-600 animate-pulse" />
        <span>Loading analytical view...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/players" element={<PlayersPage />} />
            <Route path="/players/:id" element={<PlayerProfilePage />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/teams/:teamId" element={<TeamProfilePage />} />
            <Route path="/legends" element={<LegendsPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/statistics" element={<StatisticsPage />} />
            <Route
              path="*"
              element={
                <div className="max-w-3xl mx-auto px-4 py-24 text-center">
                  <p className="stat-value text-xs uppercase tracking-widest text-pitch-700 font-semibold">
                    404 · Route Not Found
                  </p>
                  <h1 className="font-editorial text-3xl font-semibold text-navy-900 mt-2">
                    This statistical page does not exist.
                  </h1>
                  <a
                    href="/"
                    className="mt-6 inline-block bg-navy-900 text-paper-50 px-4 py-2 rounded-sm text-sm font-medium"
                  >
                    Return to Home Dashboard
                  </a>
                </div>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
