import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  addMemoryEntry,
  addPromiseEntry,
  askOpinivra,
  getLastSyncedLabel,
  getMemories,
  getMemoryTotals,
  getPromises,
  getRules,
  getThemes,
  incrementMemoryUsedCount,
  resetWorkspaceStore,
  saveCorrection,
  toggleRuleStatus,
  updatePromiseStatusEntry,
} from '../api.js';
import type {
  AskMessage,
  CorrectionRule,
  MemoryCategory,
  MemoryItem,
  MemoryTotals,
  NavRoute,
  PromiseItem,
  PromiseStatus,
  ThemeItem,
} from '../types/opinivra';

interface OpinivraContextValue {
  memories: MemoryItem[];
  themes: ThemeItem[];
  promises: PromiseItem[];
  rules: CorrectionRule[];
  askMessages: AskMessage[];
  memoryOn: boolean;
  setMemoryOn: (on: boolean) => void;
  lastSyncedLabel: string;
  activeRoute: NavRoute;
  setActiveRoute: (route: NavRoute) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedThemeId: string;
  setSelectedThemeId: (id: string) => void;
  highlightedMemoryId: string | null;
  setHighlightedMemoryId: (id: string | null) => void;
  memoryTotals: MemoryTotals;
  openPromisesCount: number;
  addMemory: (input: {
    type: MemoryCategory;
    source: string;
    content: string;
    themeId?: string;
  }) => MemoryItem;
  incrementMemoryUsage: (id: string) => void;
  addPromise: (input: Omit<PromiseItem, 'id'>) => PromiseItem;
  updatePromiseStatus: (id: string, status: PromiseStatus) => void;
  saveCorrectionRule: (input: {
    condition: string;
    targetTheme: string;
    excludeTheme?: string;
    sourceMemoryId?: string;
  }) => CorrectionRule;
  toggleRuleActive: (id: string) => void;
  submitAskQuestion: (question: string, overrideMemoryOn?: boolean) => void;
  clearAskMessages: () => void;
  resetDemoData: () => void;
}

const ROUTE_PATHS: Record<NavRoute, string> = {
  dashboard: '/dashboard',
  themes: '/themes',
  promises: '/promises',
  'ask-opinivra': '/ask-opinivra',
  'teach-opinivra': '/teach-opinivra',
  memory: '/memory',
};

function parseRouteFromPath(pathname: string): NavRoute {
  const clean = pathname.replace(/\/+$/, '') || '/memory';
  const entry = (Object.entries(ROUTE_PATHS) as Array<[NavRoute, string]>).find(
    ([, path]) => path === clean
  );
  return entry ? entry[0] : 'memory';
}

const OpinivraContext = createContext<OpinivraContextValue | null>(null);

function buildInitialAskMessages(): AskMessage[] {
  const seedQuestion =
    'How did PayZap v2.3 affect duplicate-debit complaints, and what is still open for v2.4?';
  const res = askOpinivra(seedQuestion, true);
  return [
    {
      id: 'ask-init-1',
      role: 'user',
      content: seedQuestion,
      memoryOn: true,
      timestamp: '06:14 AM',
    },
    {
      id: 'ask-init-2',
      role: 'opinivra',
      label: res.label,
      content: res.answer,
      recalledMemories: res.recalledMemories,
      memoryOn: true,
      timestamp: '06:14 AM',
    },
  ];
}

export function OpinivraProvider({ children }: { children: React.ReactNode }) {
  const [memories, setMemories] = useState<MemoryItem[]>(() => getMemories());
  const [themes, setThemes] = useState<ThemeItem[]>(() => getThemes());
  const [promises, setPromises] = useState<PromiseItem[]>(() => getPromises());
  const [rules, setRules] = useState<CorrectionRule[]>(() => getRules());
  const [memoryTotals, setMemoryTotals] = useState<MemoryTotals>(() => getMemoryTotals());
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string>(() => getLastSyncedLabel());

  const [memoryOn, setMemoryOn] = useState<boolean>(true);
  const [askMessages, setAskMessages] = useState<AskMessage[]>(buildInitialAskMessages);

  const [activeRoute, setActiveRouteState] = useState<NavRoute>(() =>
    parseRouteFromPath(window.location.pathname)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedThemeId, setSelectedThemeId] = useState<string>(
    () => getThemes()[0]?.id ?? 'theme-upi-failures'
  );
  const [highlightedMemoryId, setHighlightedMemoryId] = useState<string | null>(null);

  const refreshFromStore = () => {
    setMemories(getMemories());
    setThemes(getThemes());
    setPromises(getPromises());
    setRules(getRules());
    setMemoryTotals(getMemoryTotals());
    setLastSyncedLabel(getLastSyncedLabel());
  };

  useEffect(() => {
    const onPopState = () => {
      setActiveRouteState(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const setActiveRoute = (route: NavRoute) => {
    setActiveRouteState(route);
    const targetPath = ROUTE_PATHS[route];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  const openPromisesCount = useMemo(
    () => promises.filter((p) => p.status !== 'Fixed').length,
    [promises]
  );

  const addMemory: OpinivraContextValue['addMemory'] = (input) => {
    const created = addMemoryEntry(input);
    refreshFromStore();
    return created;
  };

  const incrementMemoryUsage = (id: string) => {
    incrementMemoryUsedCount(id);
    refreshFromStore();
  };

  const addPromise: OpinivraContextValue['addPromise'] = (input) => {
    const { promise } = addPromiseEntry(input);
    refreshFromStore();
    return promise;
  };

  const updatePromiseStatus = (id: string, status: PromiseStatus) => {
    updatePromiseStatusEntry(id, status);
    refreshFromStore();
  };

  const saveCorrectionRule: OpinivraContextValue['saveCorrectionRule'] = (input) => {
    const { rule } = saveCorrection(input);
    refreshFromStore();
    return rule;
  };

  const toggleRuleActive = (id: string) => {
    toggleRuleStatus(id);
    refreshFromStore();
  };

  const submitAskQuestion = (question: string, overrideMemoryOn?: boolean) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const useMemory = typeof overrideMemoryOn === 'boolean' ? overrideMemoryOn : memoryOn;
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMessage: AskMessage = {
      id: `ask-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      memoryOn: useMemory,
      timestamp: nowLabel,
    };

    const result = askOpinivra(trimmed, useMemory);
    if (useMemory && result.recalledMemories.length > 0) {
      result.recalledMemories.forEach((m: MemoryItem) => incrementMemoryUsedCount(m.id));
      refreshFromStore();
    }

    const replyMessage: AskMessage = {
      id: `ask-o-${Date.now() + 1}`,
      role: 'opinivra',
      label: result.label,
      content: result.answer,
      recalledMemories: result.recalledMemories,
      memoryOn: useMemory,
      timestamp: nowLabel,
    };

    setAskMessages((prev) => [...prev, userMessage, replyMessage]);
  };

  const clearAskMessages = () => {
    setAskMessages([]);
  };

  const resetDemoData = () => {
    resetWorkspaceStore();
    refreshFromStore();
    setSearchQuery('');
    setHighlightedMemoryId(null);
    setMemoryOn(true);
    setAskMessages(buildInitialAskMessages());
  };

  return (
    <OpinivraContext.Provider
      value={{
        memories,
        themes,
        promises,
        rules,
        askMessages,
        memoryOn,
        setMemoryOn,
        lastSyncedLabel,
        activeRoute,
        setActiveRoute,
        searchQuery,
        setSearchQuery,
        selectedThemeId,
        setSelectedThemeId,
        highlightedMemoryId,
        setHighlightedMemoryId,
        memoryTotals,
        openPromisesCount,
        addMemory,
        incrementMemoryUsage,
        addPromise,
        updatePromiseStatus,
        saveCorrectionRule,
        toggleRuleActive,
        submitAskQuestion,
        clearAskMessages,
        resetDemoData,
      }}
    >
      {children}
    </OpinivraContext.Provider>
  );
}

export function useOpinivra() {
  const ctx = useContext(OpinivraContext);
  if (!ctx) {
    throw new Error('useOpinivra must be used inside OpinivraProvider');
  }
  return ctx;
}
