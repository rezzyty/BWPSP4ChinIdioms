import type { DailyReward, SpecialItem } from '../types';

export const SPECIAL_ITEMS: SpecialItem[] = [
  {
    id: 'goldfish-biscuit',
    nameZh: '金魚小餅乾',
    nameEn: 'Goldfish Biscuit',
    icon: '🐟',
    category: 'snack',
    rarity: 'common',
    description: '香脆的魚仔造型餅乾，貓咪最愛！',
    happinessBoost: 12,
    color: '#FFE9C7',
  },
  {
    id: 'milk-bottle',
    nameZh: '溫熱牛奶瓶',
    nameEn: 'Warm Milk',
    icon: '🥛',
    category: 'snack',
    rarity: 'common',
    description: '暖呼呼的牛奶，喝完會呼嚕呼嚕叫。',
    happinessBoost: 12,
    color: '#EFF6FF',
  },
  {
    id: 'yarn-ball',
    nameZh: '草莓毛線球',
    nameEn: 'Berry Yarn Ball',
    icon: '🧶',
    category: 'toy',
    rarity: 'common',
    description: '粉紅軟綿綿的毛線球，滾來滾去真好玩！',
    happinessBoost: 15,
    color: '#FFE4EC',
  },
  {
    id: 'catnip-pot',
    nameZh: '清新貓草盆栽',
    nameEn: 'Catnip Sprout',
    icon: '🌱',
    category: 'snack',
    rarity: 'common',
    description: '綠油油的小草，讓貓咪生氣勃勃。',
    happinessBoost: 14,
    color: '#E5F9EE',
  },
  {
    id: 'tuna-sushi',
    nameZh: '三文魚壽司',
    nameEn: 'Salmon Sushi',
    icon: '🍣',
    category: 'snack',
    rarity: 'rare',
    description: '鮮美壽司，令貓咪垂涎三尺！',
    happinessBoost: 22,
    color: '#FFE6DF',
  },
  {
    id: 'sakura-ribbon',
    nameZh: '櫻花蝴蝶結',
    nameEn: 'Sakura Ribbon',
    icon: '🎀',
    category: 'charm',
    rarity: 'rare',
    description: '可以戴在貓咪身上的可愛櫻花飾品。',
    happinessBoost: 20,
    color: '#FFE7F0',
  },
  {
    id: 'boba-cup',
    nameZh: '珍珠奶茶杯',
    nameEn: 'Bubble Tea',
    icon: '🧋',
    category: 'snack',
    rarity: 'rare',
    description: '香港女孩最愛的珍珠奶茶小獎賞。',
    happinessBoost: 24,
    color: '#FBEBD8',
  },
  {
    id: 'cloud-pillow',
    nameZh: '雲朵小枕頭',
    nameEn: 'Cloud Pillow',
    icon: '☁️',
    category: 'toy',
    rarity: 'rare',
    description: '軟乎乎的白雲枕頭，睡午覺最舒服。',
    happinessBoost: 20,
    color: '#EEF4FF',
  },
  {
    id: 'egg-tart',
    nameZh: '酥皮蛋撻',
    nameEn: 'HK Egg Tart',
    icon: '🥧',
    category: 'snack',
    rarity: 'epic',
    description: '新鮮出爐的茶餐廳蛋撻，超香甜！',
    happinessBoost: 30,
    color: '#FFF4CE',
  },
  {
    id: 'star-hairpin',
    nameZh: '星光髮夾',
    nameEn: 'Star Hairpin',
    icon: '⭐',
    category: 'charm',
    rarity: 'epic',
    description: '會閃閃發光的星星頭飾，超級亮眼。',
    happinessBoost: 28,
    color: '#FFF5D6',
  },
  {
    id: 'rainbow-candy',
    nameZh: '彩虹波板糖',
    nameEn: 'Rainbow Lollipop',
    icon: '🍭',
    category: 'snack',
    rarity: 'epic',
    description: '色彩鮮艷奪目的彩虹糖果。',
    happinessBoost: 30,
    color: '#F5EAFF',
  },
  {
    id: 'mini-crown',
    nameZh: '閃鑽小皇冠',
    nameEn: 'Sparkle Crown',
    icon: '👑',
    category: 'charm',
    rarity: 'legendary',
    description: '專屬於滿分學霸貓咪的小皇冠！',
    happinessBoost: 45,
    color: '#FFF2C6',
  },
  {
    id: 'moon-bell',
    nameZh: '月光鈴鐺',
    nameEn: 'Moon Bell',
    icon: '🔔',
    category: 'charm',
    rarity: 'legendary',
    description: '叮叮噹噹，會帶來好運的神秘鈴鐺。',
    happinessBoost: 40,
    color: '#EDE9FF',
  },
  {
    id: 'lucky-omamori',
    nameZh: '成語滿分御守',
    nameEn: 'Study Charm',
    icon: '🧧',
    category: 'charm',
    rarity: 'legendary',
    description: '祝福小四同學中文測驗次次滿分！',
    happinessBoost: 45,
    color: '#FFE2E2',
  },
];

export const ITEM_BY_ID: Record<string, SpecialItem> = Object.fromEntries(
  SPECIAL_ITEMS.map((item) => [item.id, item])
);

export function rollRandomItem(bonusLuck = false): SpecialItem {
  const r = Math.random();
  let pool: SpecialItem[];
  if (bonusLuck ? r > 0.85 : r > 0.94) {
    pool = SPECIAL_ITEMS.filter((i) => i.rarity === 'legendary');
  } else if (bonusLuck ? r > 0.6 : r > 0.78) {
    pool = SPECIAL_ITEMS.filter((i) => i.rarity === 'epic');
  } else if (bonusLuck ? r > 0.3 : r > 0.48) {
    pool = SPECIAL_ITEMS.filter((i) => i.rarity === 'rare');
  } else {
    pool = SPECIAL_ITEMS.filter((i) => i.rarity === 'common');
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export const DAILY_REWARDS: DailyReward[] = [
  { day: 1, coins: 40, itemId: 'goldfish-biscuit', bonusLabel: '金魚小餅乾 ×1' },
  { day: 2, coins: 55, itemId: 'yarn-ball', bonusLabel: '草莓毛線球 ×1' },
  { day: 3, coins: 70, itemId: 'tuna-sushi', bonusLabel: '三文魚壽司 ×1' },
  { day: 4, coins: 85, itemId: 'boba-cup', bonusLabel: '珍珠奶茶杯 ×1' },
  { day: 5, coins: 100, itemId: 'sakura-ribbon', bonusLabel: '櫻花蝴蝶結 ×1' },
  { day: 6, coins: 120, itemId: 'egg-tart', bonusLabel: '酥皮蛋撻 ×1' },
  {
    day: 7,
    coins: 220,
    itemId: 'mini-crown',
    bonusLabel: '閃鑽小皇冠 ×1 ＋ 神秘加成',
    isGrandPrize: true,
  },
];
