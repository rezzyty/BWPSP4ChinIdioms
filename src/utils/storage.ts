import type { ProgressState } from '../types';

const STORAGE_KEY = 'meow_idiom_garden_p4_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultProgress(): ProgressState {
  return {
    coins: 60,
    totalCoinsEarned: 60,
    unlockedCatIds: ['orange-tabby'],
    activeCatId: 'orange-tabby',
    catHappiness: { 'orange-tabby': 80 },
    catEquippedItems: {},
    catEquippedToys: {},
    unlockedGearIds: [],
    inventory: { 'goldfish-biscuit': 2 },
    itemsCollectedTotal: 2,
    itemsGivenTotal: 0,
    idiomMastery: {},
    mistakes: {},
    completedMatches: 0,
    completedQuizzes: 0,
    completedSynonyms: 0,
    bestCombo: 0,
    perfectRounds: 0,
    unlockedBadgeIds: [],
    lastLoginDate: '',
    loginStreak: 0,
    dailyCycleDay: 1,
    claimedToday: false,
    soundEnabled: true,
    voiceLang: 'zh-HK',
  };
}

export function loadProgress(): ProgressState {
  const fallback = createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const merged: ProgressState = {
      ...fallback,
      ...parsed,
      catHappiness: { ...fallback.catHappiness, ...(parsed.catHappiness || {}) },
      catEquippedItems: { ...(parsed.catEquippedItems || {}) },
      catEquippedToys: { ...(parsed.catEquippedToys || {}) },
      unlockedGearIds: Array.isArray(parsed.unlockedGearIds) ? Array.from(new Set(parsed.unlockedGearIds)) : [],
      inventory: { ...(parsed.inventory || {}) },
      idiomMastery: { ...(parsed.idiomMastery || {}) },
      mistakes: { ...(parsed.mistakes || {}) },
      unlockedCatIds: Array.isArray(parsed.unlockedCatIds) && parsed.unlockedCatIds.length > 0
        ? Array.from(new Set(['orange-tabby', ...parsed.unlockedCatIds]))
        : ['orange-tabby'],
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
    };

    // Update daily login eligibility without auto-claiming
    const today = getTodayKey();
    if (merged.lastLoginDate !== today) {
      merged.claimedToday = false;
    }
    return merged;
  } catch {
    return fallback;
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProgress(): ProgressState {
  const fresh = createDefaultProgress();
  saveProgress(fresh);
  return fresh;
}
