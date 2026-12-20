import type { Badge, ProgressState } from '../types';
import { CAT_BY_ID, CAT_SPECIES } from './cats';
import { IDIOMS } from './idioms';

export const BADGES: Badge[] = [
  {
    id: 'first-step',
    titleZh: '初試身手',
    titleEn: 'First Step',
    description: '完成第 1 次成語練習',
    icon: '🐾',
    color: '#FFE7EC',
    category: 'learning',
  },
  {
    id: 'match-master',
    titleZh: '配對小高手',
    titleEn: 'Match Star',
    description: '完成 3 局成語配對遊戲',
    icon: '🧩',
    color: '#E6F5FF',
    category: 'learning',
  },
  {
    id: 'quiz-runner',
    titleZh: '填充小偵探',
    titleEn: 'Quiz Sleuth',
    description: '完成 3 局情境填充挑戰',
    icon: '🔍',
    color: '#FFF4D8',
    category: 'learning',
  },
  {
    id: 'combo-5',
    titleZh: '連擊奇才',
    titleEn: 'Combo 5x',
    description: '連續答對 5 題不失誤',
    icon: '⚡',
    color: '#FFF1C2',
    category: 'learning',
  },
  {
    id: 'perfect-score',
    titleZh: '滿分小狀元',
    titleEn: 'Perfect Round',
    description: '在一局練習中獲得 100% 滿分',
    icon: '🏆',
    color: '#FFEAA8',
    category: 'learning',
  },
  {
    id: 'idiom-explorer',
    titleZh: '詞庫探險家',
    titleEn: 'Idiom Explorer',
    description: '答對 15 個不同的成語',
    icon: '📖',
    color: '#E6F8F0',
    category: 'learning',
  },
  {
    id: 'idiom-doctor',
    titleZh: '成語小博士',
    titleEn: 'Idiom Master',
    description: '掌握全部 34 個小四成語！',
    icon: '🎓',
    color: '#EDE7FF',
    category: 'learning',
  },
  {
    id: 'cat-beginner',
    titleZh: '貓奴新手',
    titleEn: 'Cat Friend',
    description: '收集 5 隻不同品種的貓咪',
    icon: '🐱',
    color: '#FFECE0',
    category: 'cats',
  },
  {
    id: 'cat-cafe',
    titleZh: '貓咪咖啡師',
    titleEn: 'Cat Cafe Owner',
    description: '收集 12 隻不同品種的貓咪',
    icon: '☕',
    color: '#FBEBD8',
    category: 'cats',
  },
  {
    id: 'cat-kingdom',
    titleZh: '貓咪王國',
    titleEn: 'Cat Kingdom',
    description: '收集 24 隻不同品種的貓咪',
    icon: '🏰',
    color: '#F2E8FF',
    category: 'cats',
  },
  {
    id: 'cat-complete',
    titleZh: '全圖鑑達人',
    titleEn: 'All 36 Cats',
    description: '解鎖全部 36 隻貓咪品種！',
    icon: '🌈',
    color: '#FFE5F1',
    category: 'cats',
  },
  {
    id: 'legendary-keeper',
    titleZh: '傳說召喚師',
    titleEn: 'Legendary Keeper',
    description: '擁有 1 隻傳說級貓咪',
    icon: '👑',
    color: '#FFF3C4',
    category: 'cats',
  },
  {
    id: 'coin-rich',
    titleZh: '金幣小富翁',
    titleEn: '1,000 Coins',
    description: '累積賺取 1,000 枚金幣',
    icon: '💰',
    color: '#FFF3CC',
    category: 'coins',
  },
  {
    id: 'gift-collector',
    titleZh: '寶物收藏家',
    titleEn: 'Gift Collector',
    description: '獲得 5 件特別獎勵物品',
    icon: '🎁',
    color: '#FFE6EC',
    category: 'coins',
  },
  {
    id: 'cat-pamper',
    titleZh: '寵貓小天使',
    titleEn: 'Sweet Caretaker',
    description: '送給貓咪 5 次零食或玩具',
    icon: '💖',
    color: '#FFE4EE',
    category: 'cats',
  },
  {
    id: 'streak-3',
    titleZh: '堅持天天學',
    titleEn: '3-Day Streak',
    description: '連續登入 3 天',
    icon: '🌸',
    color: '#FFE8F2',
    category: 'streak',
  },
  {
    id: 'streak-7',
    titleZh: '七日全勤王',
    titleEn: '7-Day Streak',
    description: '連續登入 7 天',
    icon: '🌟',
    color: '#FFF4C9',
    category: 'streak',
  },
];

export const BADGE_BY_ID: Record<string, Badge> = Object.fromEntries(
  BADGES.map((b) => [b.id, b])
);

export function evaluateNewlyUnlockedBadges(state: ProgressState): string[] {
  const masteredCount = IDIOMS.filter((i) => (state.idiomMastery[i.id] || 0) >= 1).length;
  const totalExercises = state.completedMatches + state.completedQuizzes + state.completedSynonyms;
  const hasLegendary = state.unlockedCatIds.some((id) => CAT_BY_ID[id]?.rarity === 'legendary');

  const checks: Record<string, boolean> = {
    'first-step': totalExercises >= 1,
    'match-master': state.completedMatches >= 3,
    'quiz-runner': state.completedQuizzes >= 3,
    'combo-5': state.bestCombo >= 5,
    'perfect-score': state.perfectRounds >= 1,
    'idiom-explorer': masteredCount >= 15,
    'idiom-doctor': masteredCount >= IDIOMS.length,
    'cat-beginner': state.unlockedCatIds.length >= 5,
    'cat-cafe': state.unlockedCatIds.length >= 12,
    'cat-kingdom': state.unlockedCatIds.length >= 24,
    'cat-complete': state.unlockedCatIds.length >= CAT_SPECIES.length,
    'legendary-keeper': hasLegendary,
    'coin-rich': state.totalCoinsEarned >= 1000,
    'gift-collector': state.itemsCollectedTotal >= 5,
    'cat-pamper': state.itemsGivenTotal >= 5,
    'streak-3': state.loginStreak >= 3,
    'streak-7': state.loginStreak >= 7,
  };

  return BADGES.filter(
    (b) => checks[b.id] && !state.unlockedBadgeIds.includes(b.id)
  ).map((b) => b.id);
}
