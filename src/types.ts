export type IdiomDeck = 'set1' | 'set2' | 'all';

export interface Idiom {
  id: string;
  word: string;
  pinyin: string;
  deck: 'set1' | 'set2';
  meaning: string;
  shortMeaning: string;
  synonyms: string[];
  antonyms: string[];
  example: string;
  exampleBlank: string;
  tip?: string;
}

export interface BlankQuestion {
  id: string;
  idiomId: string;
  deck: 'set1' | 'set2';
  sentence: string; // contains "＿＿＿" where the idiom goes
  sourceSet: string;
}

export type CatRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type CatPattern =
  | 'solid'
  | 'tabby'
  | 'calico'
  | 'tuxedo'
  | 'pointed'
  | 'spotted'
  | 'bicolor'
  | 'sakura'
  | 'galaxy'
  | 'rainbow'
  | 'panda'
  | 'marble'
  | 'creamtip'
  | 'check';

export type CatEarStyle = 'pointy' | 'folded' | 'round' | 'tufted' | 'big';

export type CatTailStyle = 'curved' | 'fluffy' | 'long' | 'bob' | 'curl';

export type CatAccessory =
  | 'none'
  | 'bell'
  | 'bow'
  | 'scarf'
  | 'glasses'
  | 'crown'
  | 'flower'
  | 'beret'
  | 'halo'
  | 'star'
  | 'leaf'
  | 'strawberry'
  | 'chefhat'
  | 'bandana'
  | 'wings'
  | 'sunglasses'
  | 'boba'
  | 'scroll'
  | 'moon'
  | 'heart'
  | 'lantern'
  | 'sparkle';

export interface CatSpecies {
  id: string;
  nameZh: string;
  nameEn: string;
  rarity: CatRarity;
  cost: number;
  furPrimary: string;
  furSecondary: string;
  bellyColor: string;
  earInner: string;
  eyeColor: string;
  noseColor: string;
  blushColor: string;
  pattern: CatPattern;
  earStyle: CatEarStyle;
  tailStyle: CatTailStyle;
  accessory: CatAccessory;
  meowPitch: number;
  personality: string;
  favoritePhrase: string;
  starter?: boolean;
  bgTint: string;
}

export interface SpecialItem {
  id: string;
  nameZh: string;
  nameEn: string;
  icon: string;
  category: 'snack' | 'toy' | 'charm' | 'accessory';
  rarity: CatRarity;
  description: string;
  happinessBoost: number;
  color: string;
  unlockCost?: number; // if set, can be permanently unlocked in the boutique
}

export interface Badge {
  id: string;
  titleZh: string;
  titleEn: string;
  description: string;
  icon: string;
  color: string;
  category: 'learning' | 'cats' | 'streak' | 'coins';
}

export interface DailyReward {
  day: number;
  coins: number;
  itemId?: string;
  bonusLabel: string;
  isGrandPrize?: boolean;
}

export type GameMode = 'home' | 'play' | 'review' | 'cats' | 'collection' | 'study';

export type PracticeType = 'matching' | 'blanks' | 'synonyms';

export interface MistakeRecord {
  idiomId: string;
  wrongCount: number;
  sources: PracticeType[];
  lastSentence?: string;
  lastWrongAt: number;
}

export interface ProgressState {
  coins: number;
  totalCoinsEarned: number;
  unlockedCatIds: string[];
  activeCatId: string;
  catHappiness: Record<string, number>;
  catEquippedItems: Record<string, string>; // catId -> accessory/charm itemId displayed on cat
  catEquippedToys: Record<string, string>; // catId -> toy itemId placed beside cat
  unlockedGearIds: string[]; // permanently unlocked accessories & toys
  inventory: Record<string, number>; // consumable snacks/dropped items -> count
  itemsCollectedTotal: number;
  itemsGivenTotal: number;
  idiomMastery: Record<string, number>; // idiomId -> correct count
  mistakes: Record<string, MistakeRecord>; // idiomId -> mistake history for targeted review
  completedMatches: number;
  completedQuizzes: number;
  completedSynonyms: number;
  bestCombo: number;
  perfectRounds: number;
  unlockedBadgeIds: string[];
  // Daily login streak
  lastLoginDate: string; // YYYY-MM-DD
  loginStreak: number;
  dailyCycleDay: number; // 1..7
  claimedToday: boolean;
  soundEnabled: boolean;
  voiceLang: 'zh-HK' | 'zh-CN';
}

export interface CelebrationToast {
  id: string;
  title: string;
  subtitle: string;
  kind: 'coin' | 'item' | 'badge' | 'cat' | 'info';
  icon?: string;
}
