export type NavRoute =
  | 'dashboard'
  | 'themes'
  | 'promises'
  | 'ask-opinivra'
  | 'teach-opinivra'
  | 'memory';

export type MemoryCategory = 'Feedback' | 'Releases' | 'Promises' | 'Corrections';

export interface MemoryItem {
  id: string;
  type: MemoryCategory;
  badgeLabel: 'Feedback' | 'Release' | 'Promise' | 'Correction';
  source: string;
  date: string;
  usedCount: number;
  content: string;
  themeId?: string;
  currentClassification?: string;
}

export interface ThemeItem {
  id: string;
  name: string;
  severity: 'Critical' | 'Elevated' | 'Improving' | 'Stable';
  mentions: number;
  deltaPercent: number;
  deltaPeriod: string;
  affectedHandles: string[];
  summary: string;
  weeklySeries: number[];
}

export type PromiseStatus = 'Pending' | 'Fixed' | 'Overdue';

export interface PromiseItem {
  id: string;
  ticketId: string;
  customerName: string;
  accountType: string;
  commitment: string;
  targetRelease: string;
  status: PromiseStatus;
  dueDate: string;
  owner: string;
  themeId: string;
}

export interface CorrectionRule {
  id: string;
  ruleNumber: number;
  condition: string;
  targetTheme: string;
  excludeTheme?: string;
  author: string;
  createdAt: string;
  appliedCount: number;
  active: boolean;
}

export interface AskMessage {
  id: string;
  role: 'user' | 'opinivra';
  label?: string;
  content: string;
  recalledMemories?: MemoryItem[];
  memoryOn: boolean;
  timestamp: string;
}

export interface MemoryTotals {
  total: number;
  Feedback: number;
  Releases: number;
  Promises: number;
  Corrections: number;
}
