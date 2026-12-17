import { useState } from 'react';
import { AskOpinivraView } from './components/AskOpinivraView';
import { DashboardView } from './components/DashboardView';
import { MemoryView } from './components/MemoryView';
import { PromisesView } from './components/PromisesView';
import { Sidebar } from './components/Sidebar';
import { TeachOpinivraView } from './components/TeachOpinivraView';
import { ThemesView } from './components/ThemesView';
import { TopHeader } from './components/TopHeader';
import { OpinivraProvider, useOpinivra } from './context/OpinivraContext';

function OpinivraWorkspace() {
  const { activeRoute } = useOpinivra();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-surface text-on-surface font-body">
      <Sidebar mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main className="flex-1 p-gutter-lg md:p-section flex flex-col gap-gutter-xl">
          {activeRoute === 'memory' && <MemoryView />}
          {activeRoute === 'dashboard' && <DashboardView />}
          {activeRoute === 'themes' && <ThemesView />}
          {activeRoute === 'promises' && <PromisesView />}
          {activeRoute === 'ask-opinivra' && <AskOpinivraView />}
          {activeRoute === 'teach-opinivra' && <TeachOpinivraView />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <OpinivraProvider>
      <OpinivraWorkspace />
    </OpinivraProvider>
  );
}
