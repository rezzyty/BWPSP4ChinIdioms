import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Coins,
  Gift,
  Volume2,
  VolumeX,
  Puzzle,
  PenLine,
  ArrowLeftRight,
  BookOpen,
  Sparkles,
  Award,
  Check,
  X,
} from 'lucide-react';
import type {
  CatSpecies,
  CelebrationToast,
  GameMode,
  IdiomDeck,
  PracticeType,
  ProgressState,
  SpecialItem,
} from './types';
import { IDIOMS } from './data/idioms';
import { CAT_BY_ID, CAT_SPECIES, RARITY_META } from './data/cats';
import { ALL_UNLOCKABLE_GEAR, DAILY_REWARDS, ITEM_BY_ID } from './data/items';
import { BADGE_BY_ID, evaluateNewlyUnlockedBadges } from './data/badges';
import { CatAvatar } from './components/CatAvatar';
import { MatchingGame } from './components/MatchingGame';
import { BlankQuizGame } from './components/BlankQuizGame';
import { SynonymGame } from './components/SynonymGame';
import { StudyCards } from './components/StudyCards';
import { MistakeReview } from './components/MistakeReview';
import { CatSanctuary } from './components/CatSanctuary';
import { CollectionHub } from './components/CollectionHub';
import { DailyBonusModal } from './components/DailyBonusModal';
import { SecretCornerModal } from './components/SecretCornerModal';
import {
  getTodayKey,
  getYesterdayKey,
  loadProgress,
  resetProgress,
  saveProgress,
} from './utils/storage';
import {
  playBadgeChime,
  playButtonClick,
  playCoin,
  playMeow,
  playPurr,
  playUnlockCat,
} from './utils/sounds';

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [mode, setMode] = useState<GameMode>('home');
  const [activePractice, setActivePractice] = useState<PracticeType | null>(null);
  const [selectedDeck, setSelectedDeck] = useState<IdiomDeck>('set1');
  const [showDailyModal, setShowDailyModal] = useState(false);
  const [showSecretCorner, setShowSecretCorner] = useState(false);
  const [unlockedRevealCat, setUnlockedRevealCat] = useState<CatSpecies | null>(null);
  const [toasts, setToasts] = useState<CelebrationToast[]>([]);
  const [heroMood, setHeroMood] = useState<'idle' | 'happy'>('idle');
  const secretTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });

  const activeCat = CAT_BY_ID[progress.activeCatId] || CAT_SPECIES[0];
  const term1Idioms = IDIOMS.filter((i) => i.deck === 'set1');
  const term2Idioms = IDIOMS.filter((i) => i.deck === 'set2');
  const term1Mastered = term1Idioms.filter((i) => (progress.idiomMastery[i.id] || 0) >= 1).length;
  const term2Mastered = term2Idioms.filter((i) => (progress.idiomMastery[i.id] || 0) >= 1).length;
  const masteredCount = term1Mastered + term2Mastered;
  const mistakeCount = Object.keys(progress.mistakes).length;

  const pushToast = useCallback((toast: Omit<CelebrationToast, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Persist every progress change and check badge unlocks automatically
  const updateProgress = useCallback(
    (updater: (prev: ProgressState) => ProgressState) => {
      setProgress((prev) => {
        const draft = updater(prev);
        const newBadges = evaluateNewlyUnlockedBadges(draft);
        const finalState =
          newBadges.length > 0
            ? {
                ...draft,
                unlockedBadgeIds: [...draft.unlockedBadgeIds, ...newBadges],
              }
            : draft;
        saveProgress(finalState);

        if (newBadges.length > 0) {
          window.setTimeout(() => {
            playBadgeChime(finalState.soundEnabled);
            newBadges.forEach((bId) => {
              const badge = BADGE_BY_ID[bId];
              if (badge) {
                pushToast({
                  title: `解鎖徽章：${badge.titleZh}`,
                  subtitle: badge.description,
                  kind: 'badge',
                  icon: badge.icon,
                });
              }
            });
          }, 260);
        }
        return finalState;
      });
    },
    [pushToast]
  );

  // Sync tab scroll to top when switching views
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [mode, activePractice]);

  // Secret shortcut: Ctrl+Shift+M (or Cmd+Shift+M)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setShowSecretCorner((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSecretFooterTap = () => {
    const now = Date.now();
    if (now - secretTapRef.current.lastAt > 2500) {
      secretTapRef.current = { count: 1, lastAt: now };
    } else {
      secretTapRef.current = {
        count: secretTapRef.current.count + 1,
        lastAt: now,
      };
    }
    if (secretTapRef.current.count >= 5) {
      secretTapRef.current = { count: 0, lastAt: 0 };
      setShowSecretCorner(true);
    }
  };

  const navigate = (nextMode: GameMode, practice: PracticeType | null = null) => {
    playButtonClick(progress.soundEnabled);
    setMode(nextMode);
    setActivePractice(practice);
  };

  const handleRoundComplete = useCallback(
    (payload: {
      correctIds: string[];
      coinsEarned: number;
      itemDropped?: SpecialItem;
      bestCombo: number;
      isPerfect: boolean;
      mode: PracticeType;
    }) => {
      updateProgress((prev) => {
        const nextMastery = { ...prev.idiomMastery };
        payload.correctIds.forEach((id) => {
          nextMastery[id] = (nextMastery[id] || 0) + 1;
        });

        const nextInventory = { ...prev.inventory };
        if (payload.itemDropped) {
          nextInventory[payload.itemDropped.id] =
            (nextInventory[payload.itemDropped.id] || 0) + 1;
        }

        return {
          ...prev,
          coins: prev.coins + payload.coinsEarned,
          totalCoinsEarned: prev.totalCoinsEarned + payload.coinsEarned,
          idiomMastery: nextMastery,
          inventory: nextInventory,
          itemsCollectedTotal:
            prev.itemsCollectedTotal + (payload.itemDropped ? 1 : 0),
          completedMatches:
            prev.completedMatches + (payload.mode === 'matching' ? 1 : 0),
          completedQuizzes:
            prev.completedQuizzes + (payload.mode === 'blanks' ? 1 : 0),
          completedSynonyms:
            prev.completedSynonyms + (payload.mode === 'synonyms' ? 1 : 0),
          bestCombo: Math.max(prev.bestCombo, payload.bestCombo),
          perfectRounds: prev.perfectRounds + (payload.isPerfect ? 1 : 0),
        };
      });

      if (payload.itemDropped) {
        pushToast({
          title: `獲得特別道具：${payload.itemDropped.nameZh}`,
          subtitle: `可以去貓咪屋送給${activeCat.nameZh}！`,
          kind: 'item',
          icon: payload.itemDropped.icon,
        });
      }
    },
    [updateProgress, pushToast, activeCat.nameZh]
  );

  const handleMistake = useCallback(
    (idiomId: string, source: PracticeType, sentence?: string) => {
      updateProgress((prev) => {
        const existing = prev.mistakes[idiomId];
        const nextSources = existing
          ? Array.from(new Set([...existing.sources, source]))
          : [source];
        return {
          ...prev,
          mistakes: {
            ...prev.mistakes,
            [idiomId]: {
              idiomId,
              wrongCount: (existing?.wrongCount || 0) + 1,
              sources: nextSources,
              lastSentence: sentence || existing?.lastSentence,
              lastWrongAt: Date.now(),
            },
          },
        };
      });
    },
    [updateProgress]
  );

  const handleResolveMistake = useCallback(
    (idiomId: string, awardCoins = 0) => {
      updateProgress((prev) => {
        const nextMistakes = { ...prev.mistakes };
        delete nextMistakes[idiomId];
        const nextMastery = { ...prev.idiomMastery };
        if (awardCoins > 0) {
          nextMastery[idiomId] = (nextMastery[idiomId] || 0) + 1;
        }
        return {
          ...prev,
          mistakes: nextMistakes,
          idiomMastery: nextMastery,
          coins: prev.coins + awardCoins,
          totalCoinsEarned: prev.totalCoinsEarned + awardCoins,
        };
      });
      if (awardCoins > 0) {
        playCoin(progress.soundEnabled);
      }
    },
    [updateProgress, progress.soundEnabled]
  );

  const handleClearAllMistakes = useCallback(
    (deck: IdiomDeck) => {
      updateProgress((prev) => {
        if (deck === 'all') {
          return { ...prev, mistakes: {} };
        }
        const nextMistakes = { ...prev.mistakes };
        IDIOMS.filter((i) => i.deck === deck).forEach((i) => {
          delete nextMistakes[i.id];
        });
        return { ...prev, mistakes: nextMistakes };
      });
      pushToast({
        title: '已清空錯題',
        subtitle: '繼續挑戰賺取更多金幣吧！',
        kind: 'info',
      });
    },
    [updateProgress, pushToast]
  );

  const handleClaimDaily = () => {
    if (progress.claimedToday) return;
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    const reward = DAILY_REWARDS[progress.dailyCycleDay - 1] || DAILY_REWARDS[0];
    const item = reward.itemId ? ITEM_BY_ID[reward.itemId] : undefined;

    playCoin(progress.soundEnabled);
    updateProgress((prev) => {
      const nextStreak =
        prev.lastLoginDate === yesterday ? prev.loginStreak + 1 : 1;
      const nextInventory = { ...prev.inventory };
      if (item) {
        nextInventory[item.id] = (nextInventory[item.id] || 0) + 1;
      }

      return {
        ...prev,
        coins: prev.coins + reward.coins,
        totalCoinsEarned: prev.totalCoinsEarned + reward.coins,
        inventory: nextInventory,
        itemsCollectedTotal: prev.itemsCollectedTotal + (item ? 1 : 0),
        lastLoginDate: today,
        loginStreak: nextStreak,
        dailyCycleDay: prev.dailyCycleDay,
        claimedToday: true,
      };
    });

    pushToast({
      title: `已領取第 ${reward.day} 天獎勵！`,
      subtitle: `+${reward.coins} 金幣${item ? ` · ${item.nameZh} ×1` : ''}`,
      kind: 'coin',
      icon: item?.icon || '🪙',
    });
  };

  // Advance daily cycle day neatly if user opens app on a new calendar day after claiming previously
  useEffect(() => {
    const today = getTodayKey();
    if (progress.lastLoginDate && progress.lastLoginDate !== today && !progress.claimedToday) {
      const nextDay = progress.dailyCycleDay >= 7 ? 1 : progress.dailyCycleDay + 1;
      if (nextDay !== progress.dailyCycleDay && progress.lastLoginDate !== '') {
        // Only bump cycle day once per new day by marking a flag in memory
        setProgress((prev) => {
          const updated = { ...prev, dailyCycleDay: nextDay };
          saveProgress(updated);
          return updated;
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUnlockCat = (cat: CatSpecies, costOverride?: number) => {
    const cost = costOverride ?? cat.cost;
    if (progress.unlockedCatIds.includes(cat.id) || progress.coins < cost) return;
    playUnlockCat(progress.soundEnabled);
    updateProgress((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      unlockedCatIds: [...prev.unlockedCatIds, cat.id],
      activeCatId: cat.id,
      catHappiness: { ...prev.catHappiness, [cat.id]: 85 },
    }));
    setUnlockedRevealCat(cat);
  };

  const handleRollMysteryCat = () => {
    const MYSTERY_COST = 150;
    const locked = CAT_SPECIES.filter((c) => !progress.unlockedCatIds.includes(c.id));
    if (locked.length === 0 || progress.coins < MYSTERY_COST) return;

    // Weighted roll favoring higher excitement!
    const r = Math.random();
    let pool = locked;
    const legendPool = locked.filter((c) => c.rarity === 'legendary');
    const epicPool = locked.filter((c) => c.rarity === 'epic');
    const rarePool = locked.filter((c) => c.rarity === 'rare');
    const commonPool = locked.filter((c) => c.rarity === 'common');

    if (r > 0.88 && legendPool.length > 0) pool = legendPool;
    else if (r > 0.65 && epicPool.length > 0) pool = epicPool;
    else if (r > 0.32 && rarePool.length > 0) pool = rarePool;
    else if (commonPool.length > 0) pool = commonPool;

    const picked = pool[Math.floor(Math.random() * pool.length)];
    handleUnlockCat(picked, MYSTERY_COST);
  };

  const handleSetActiveCat = (catId: string) => {
    const cat = CAT_BY_ID[catId];
    if (!cat) return;
    playMeow(progress.soundEnabled, cat.meowPitch);
    updateProgress((prev) => ({ ...prev, activeCatId: catId }));
    pushToast({
      title: `已切換學習夥伴：${cat.nameZh}`,
      subtitle: cat.favoritePhrase,
      kind: 'cat',
      icon: '🐾',
    });
  };

  const handleGiveItem = (catId: string, item: SpecialItem) => {
    if ((progress.inventory[item.id] || 0) <= 0) return;
    playPurr(progress.soundEnabled);
    updateProgress((prev) => {
      const nextCount = Math.max(0, (prev.inventory[item.id] || 0) - 1);
      const nextInv = { ...prev.inventory };
      if (nextCount === 0) delete nextInv[item.id];
      else nextInv[item.id] = nextCount;

      const currentHappy = prev.catHappiness[catId] ?? 80;
      const nextEquipped = { ...prev.catEquippedItems };
      if (item.category === 'charm' || item.category === 'toy') {
        nextEquipped[catId] = item.id;
      }

      return {
        ...prev,
        inventory: nextInv,
        catHappiness: {
          ...prev.catHappiness,
          [catId]: Math.min(100, currentHappy + item.happinessBoost),
        },
        catEquippedItems: nextEquipped,
        itemsGivenTotal: prev.itemsGivenTotal + 1,
      };
    });
  };

  const handleUnlockGear = (item: SpecialItem) => {
    const cost = item.unlockCost || 0;
    if (progress.unlockedGearIds.includes(item.id) || progress.coins < cost) return;
    playCoin(progress.soundEnabled);
    updateProgress((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      unlockedGearIds: [...prev.unlockedGearIds, item.id],
      itemsCollectedTotal: prev.itemsCollectedTotal + 1,
      catEquippedItems:
        item.category === 'accessory'
          ? { ...prev.catEquippedItems, [prev.activeCatId]: item.id }
          : prev.catEquippedItems,
      catEquippedToys:
        item.category === 'toy'
          ? { ...prev.catEquippedToys, [prev.activeCatId]: item.id }
          : prev.catEquippedToys,
    }));
    pushToast({
      title: `成功解鎖：${item.nameZh}`,
      subtitle: item.category === 'accessory' ? '可以去貓咪屋幫貓咪穿戴啦！' : '已擺放喺貓咪屋陪佢玩！',
      kind: 'item',
      icon: item.icon,
    });
  };

  const handleEquipGear = (
    catId: string,
    item: SpecialItem | null,
    slot: 'accessory' | 'toy'
  ) => {
    playButtonClick(progress.soundEnabled);
    updateProgress((prev) => {
      if (slot === 'accessory') {
        const next = { ...prev.catEquippedItems };
        if (item) next[catId] = item.id;
        else delete next[catId];
        return { ...prev, catEquippedItems: next };
      }
      const next = { ...prev.catEquippedToys };
      if (item) next[catId] = item.id;
      else delete next[catId];
      return { ...prev, catEquippedToys: next };
    });
  };

  // ===== Secret Corner Actions =====
  const handleChargeCoins = (amount: number) => {
    playCoin(progress.soundEnabled);
    updateProgress((prev) => ({
      ...prev,
      coins: prev.coins + amount,
      totalCoinsEarned: prev.totalCoinsEarned + amount,
    }));
    pushToast({
      title: `已儲值 +${amount} 金幣`,
      subtitle: '秘密角落已完成操作',
      kind: 'coin',
      icon: '🪙',
    });
  };

  const handleResetCoins = (target: number) => {
    updateProgress((prev) => ({ ...prev, coins: target }));
    pushToast({
      title: `金幣已重設為 ${target}`,
      subtitle: '秘密角落已完成操作',
      kind: 'info',
      icon: '🔄',
    });
  };

  const handleSecretUnlockCat = (catId: string) => {
    const cat = CAT_BY_ID[catId];
    if (!cat || progress.unlockedCatIds.includes(catId)) return;
    playUnlockCat(progress.soundEnabled);
    updateProgress((prev) => ({
      ...prev,
      unlockedCatIds: [...prev.unlockedCatIds, catId],
      catHappiness: { ...prev.catHappiness, [catId]: 85 },
    }));
    pushToast({
      title: `已解鎖：${cat.nameZh}`,
      subtitle: '快啲去貓咪屋搵佢玩！',
      kind: 'cat',
      icon: '🐱',
    });
  };

  const handleUnlockAllCats = () => {
    playUnlockCat(progress.soundEnabled);
    updateProgress((prev) => {
      const nextHappy = { ...prev.catHappiness };
      CAT_SPECIES.forEach((c) => {
        if (nextHappy[c.id] === undefined) nextHappy[c.id] = 85;
      });
      return {
        ...prev,
        unlockedCatIds: CAT_SPECIES.map((c) => c.id),
        catHappiness: nextHappy,
      };
    });
    pushToast({
      title: '已解鎖全部 36 隻貓咪！',
      subtitle: '歡迎來到貓咪王國！',
      kind: 'cat',
      icon: '🌈',
    });
  };

  const handleUnlockAllGear = () => {
    playCoin(progress.soundEnabled);
    updateProgress((prev) => ({
      ...prev,
      unlockedGearIds: ALL_UNLOCKABLE_GEAR.map((g) => g.id),
    }));
    pushToast({
      title: '已解鎖全部飾品與玩具！',
      subtitle: '快啲去貓咪屋幫佢哋打扮啦！',
      kind: 'item',
      icon: '🎀',
    });
  };

  const handleResetAllProgress = () => {
    const fresh = resetProgress();
    setProgress(fresh);
    setShowSecretCorner(false);
    pushToast({
      title: '已重設全部遊戲資料',
      subtitle: '重新開始貓咪成語冒險！',
      kind: 'info',
      icon: '🐾',
    });
  };

  const featuredCats = [
    CAT_BY_ID['sakura-mochi'],
    CAT_BY_ID['hk-milk-tea'],
    CAT_BY_ID['rainbow-sky'],
    CAT_BY_ID['pineapple-bun'],
  ];

  const navItems: { id: GameMode; label: string }[] = [
    { id: 'home', label: '首頁' },
    { id: 'play', label: '玩成語' },
    { id: 'review', label: mistakeCount > 0 ? `錯題本 (${mistakeCount})` : '錯題本' },
    { id: 'cats', label: '貓咪屋' },
    { id: 'collection', label: '圖鑑徽章' },
    { id: 'study', label: '温習卡' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Clean single-row Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FFF8F3]/90 backdrop-blur-md border-b border-[#F4DFD0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand wordmark */}
          <button
            onClick={() => navigate('home')}
            className="font-display font-bold text-lg sm:text-xl text-[#D6405D] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
          >
            貓咪成語樂園
          </button>

          {/* Zone 2: Clean single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-bold">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  mode === item.id
                    ? 'text-[#D6405D] border-[#F25C78]'
                    : 'text-[#7B6165] border-transparent hover:text-[#3D2B2E]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Coins & Daily Gift */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate('collection')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#FFF7DF] border border-[#FFE099] text-[#B86E00] font-display font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              title="前往領養貓咪"
            >
              <Coins className="w-4 h-4 text-[#F5A623]" />
              {progress.coins}
            </button>

            <button
              onClick={() => setShowDailyModal(true)}
              className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                progress.claimedToday
                  ? 'bg-white border border-[#F4DFD0] text-[#7B6165]'
                  : 'bg-[#F25C78] hover:bg-[#D6405D] text-white shadow-[0_2px_0_#C73652]'
              }`}
              aria-label="每日登入獎勵"
            >
              <Gift className="w-4 h-4" />
              <span className="hidden sm:inline">
                {progress.claimedToday ? '已簽到' : '每日禮'}
              </span>
            </button>

            <button
              onClick={() =>
                updateProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
              }
              aria-label={progress.soundEnabled ? '關閉音效' : '開啟音效'}
              className="p-2 rounded-2xl bg-white border border-[#F4DFD0] text-[#7B6165] hover:text-[#D6405D] shrink-0 cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile compact nav row */}
        <div className="md:hidden flex items-center justify-around border-t border-[#F4DFD0] bg-white/80 px-2 py-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                mode === item.id
                  ? 'bg-[#FFF0F3] text-[#D6405D]'
                  : 'text-[#7B6165]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* ===== HOME ===== */}
        {mode === 'home' && (
          <div className="space-y-8">
            {/* Hero Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 bg-white rounded-[36px] border border-[#F4DFD0] p-7 sm:p-10 shadow-sm flex flex-col justify-center">
                <div className="text-xs font-bold text-[#D6405D] tracking-wide mb-2">
                  香港小學四年級中文科 · 34 個重點成語
                </div>
                <h1
                  className="text-3xl sm:text-5xl font-bold text-[#3D2B2E] leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  跟可愛貓咪一起玩成語配對！
                </h1>
                <p className="text-base sm:text-lg text-[#7B6165] mt-4 leading-relaxed max-w-xl">
                  完成配對遊戲與香港生活情境填充，就能儲金幣、收零食道具，解鎖超過 36 隻可愛貓咪品種！
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => navigate('play', 'matching')}
                    className="btn-bouncy inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white text-base font-bold shadow-[0_4px_0_#C73652] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Puzzle className="w-5 h-5" />
                    開始成語配對
                  </button>
                  <button
                    onClick={() => navigate('play', 'blanks')}
                    className="btn-bouncy inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FFF4EC] hover:bg-[#FFE6D8] text-[#3D2B2E] text-base font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <PenLine className="w-5 h-5 text-[#4D88F7]" />
                    情境填充練習
                  </button>
                </div>
              </div>

              {/* Companion Cat Showcase Card */}
              <div
                className="lg:col-span-5 rounded-[36px] border border-[#F4DFD0] p-7 shadow-sm bg-paw-dots flex flex-col items-center justify-between text-center"
                style={{ backgroundColor: activeCat.bgTint }}
              >
                <div className="text-xs font-bold text-[#7B6165]">
                  你的學習夥伴 · {RARITY_META[activeCat.rarity].labelZh}
                </div>
                <div className="my-2">
                  <CatAvatar
                    cat={activeCat}
                    size={190}
                    mood={heroMood}
                    equippedItemId={progress.catEquippedItems[activeCat.id]}
                    equippedToyId={progress.catEquippedToys[activeCat.id]}
                    interactive
                    onClick={() => {
                      playMeow(progress.soundEnabled, activeCat.meowPitch);
                      setHeroMood('happy');
                      window.setTimeout(() => setHeroMood('idle'), 650);
                    }}
                  />
                </div>
                <div>
                  <div className="text-xl font-bold text-[#3D2B2E]">
                    {activeCat.nameZh}
                  </div>
                  <div className="text-sm font-medium text-[#7B6165] mt-0.5">
                    {activeCat.favoritePhrase}（輕點我會喵喵叫！）
                  </div>
                </div>
              </div>
            </section>

            {/* Full-width 4-column Progress Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: '掌握成語',
                  value: `${masteredCount} / ${IDIOMS.length}`,
                  sub: '共 34 個重點成語',
                  accent: '#18A87A',
                  bg: '#EAFBF3',
                  action: () => navigate('study'),
                },
                {
                  label: '收集貓咪',
                  value: `${progress.unlockedCatIds.length} / ${CAT_SPECIES.length}`,
                  sub: '解鎖可愛貓咪家族',
                  accent: '#F25C78',
                  bg: '#FFF0F3',
                  action: () => navigate('collection'),
                },
                {
                  label: '待重溫錯題',
                  value: `${mistakeCount} 個`,
                  sub: mistakeCount > 0 ? '點我針對性重溫' : '全部答啱無錯題！',
                  accent: mistakeCount > 0 ? '#D6405D' : '#18A87A',
                  bg: mistakeCount > 0 ? '#FFF0F3' : '#EAFBF3',
                  action: () => navigate('review'),
                },
                {
                  label: '成就徽章',
                  value: `${progress.unlockedBadgeIds.length} / 17`,
                  sub: `連續登入 ${progress.loginStreak} 天`,
                  accent: '#8A63E8',
                  bg: '#F4F0FF',
                  action: () => navigate('collection'),
                },
              ].map((stat) => (
                <button
                  key={stat.label}
                  onClick={stat.action}
                  className="btn-bouncy text-left rounded-[28px] border border-[#F4DFD0] bg-white p-5 shadow-sm cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#8E7176]">{stat.label}</div>
                  <div
                    className="text-2xl sm:text-3xl font-display font-bold mt-1 tabular-nums"
                    style={{ color: stat.accent }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-xs font-medium text-[#9A7F83] mt-1">{stat.sub}</div>
                </button>
              ))}
            </section>

            {/* Semester Separation Cards: 第一學期 (15) & 第二學期 (19) */}
            <section className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-[#3D2B2E]">選擇學期練習</h2>
                <p className="text-sm text-[#7B6165]">
                  已清楚分開兩份工作紙：第一學期（15 個成語）與第二學期（19 個成語），獨立溫習更輕鬆！
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-[32px] border-2 border-[#FFD2DC] p-6 sm:p-7 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#D6405D]">第一份工作紙 · 15 個成語</span>
                      <span className="text-xs font-bold text-[#18A87A] tabular-nums">
                        已掌握 {term1Mastered} / {term1Idioms.length}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-[#3D2B2E]">第一學期</h3>
                    <p className="text-sm text-[#7B6165] mt-1.5 leading-relaxed">
                      日常景物與感受成語，如「川流不息」、「車水馬龍」、「心曠神怡」、「美輪美奐」等共 15 個重點成語。
                    </p>
                    <div className="h-2.5 bg-[#FFF1E8] rounded-full overflow-hidden mt-4">
                      <div
                        className="h-full bg-gradient-to-r from-[#F25C78] to-[#F5A623] rounded-full transition-all duration-300"
                        style={{ width: `${Math.round((term1Mastered / term1Idioms.length) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setSelectedDeck('set1');
                        navigate('play', 'matching');
                      }}
                      className="btn-bouncy px-4 py-2 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white text-sm font-bold shadow-[0_3px_0_#C73652] cursor-pointer"
                    >
                      配對遊戲
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDeck('set1');
                        navigate('play', 'blanks');
                      }}
                      className="btn-bouncy px-4 py-2 rounded-2xl bg-[#FFF0F3] hover:bg-[#FFE0E7] text-[#C83757] text-sm font-bold cursor-pointer"
                    >
                      情境填充
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDeck('set1');
                        navigate('study');
                      }}
                      className="btn-bouncy px-4 py-2 rounded-2xl bg-[#FFF8F3] hover:bg-[#FFEFE6] text-[#5E464A] text-sm font-bold border border-[#F4DFD0] cursor-pointer"
                    >
                      溫習卡
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-[32px] border-2 border-[#CFE0FF] p-6 sm:p-7 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#2D67C8]">第二份工作紙 · 19 個成語</span>
                      <span className="text-xs font-bold text-[#18A87A] tabular-nums">
                        已掌握 {term2Mastered} / {term2Idioms.length}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-[#3D2B2E]">第二學期</h3>
                    <p className="text-sm text-[#7B6165] mt-1.5 leading-relaxed">
                      神態與道理成語，如「愚公移山」、「拔苗助長」、「全神貫注」、「啼笑皆非」等共 19 個重點成語。
                    </p>
                    <div className="h-2.5 bg-[#EEF4FF] rounded-full overflow-hidden mt-4">
                      <div
                        className="h-full bg-gradient-to-r from-[#4D88F7] to-[#18A87A] rounded-full transition-all duration-300"
                        style={{ width: `${Math.round((term2Mastered / term2Idioms.length) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setSelectedDeck('set2');
                        navigate('play', 'matching');
                      }}
                      className="btn-bouncy px-4 py-2 rounded-2xl bg-[#4D88F7] hover:bg-[#3570DE] text-white text-sm font-bold shadow-[0_3px_0_#2959B8] cursor-pointer"
                    >
                      配對遊戲
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDeck('set2');
                        navigate('play', 'blanks');
                      }}
                      className="btn-bouncy px-4 py-2 rounded-2xl bg-[#EEF5FF] hover:bg-[#DCEBFF] text-[#2D67C8] text-sm font-bold cursor-pointer"
                    >
                      情境填充
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDeck('set2');
                        navigate('study');
                      }}
                      className="btn-bouncy px-4 py-2 rounded-2xl bg-[#FFF8F3] hover:bg-[#FFEFE6] text-[#5E464A] text-sm font-bold border border-[#F4DFD0] cursor-pointer"
                    >
                      溫習卡
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Game Modes Showcase */}
            <section className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#3D2B2E]">選擇成語遊戲</h2>
                  <p className="text-sm text-[#7B6165]">
                    進入遊戲後可隨時切換「第一學期」、「第二學期」或「跨學期混合」
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <button
                  onClick={() => navigate('play', 'matching')}
                  className="btn-bouncy text-left bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm hover:border-[#F6A6B5] cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF0F3] text-[#F25C78] flex items-center justify-center mb-4">
                      <Puzzle className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#3D2B2E]">成語配對遊戲</h3>
                    <p className="text-sm text-[#7B6165] mt-2 leading-relaxed">
                      將成語與「詞義解釋」或「情境例句」配成一對，支持 4、6、8 組難度，答啱有連擊金幣！
                    </p>
                  </div>
                  <div className="mt-5 text-sm font-bold text-[#D6405D]">立即遊玩 →</div>
                </button>

                <button
                  onClick={() => navigate('play', 'blanks')}
                  className="btn-bouncy text-left bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm hover:border-[#9CC0FF] cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#EEF5FF] text-[#4D88F7] flex items-center justify-center mb-4">
                      <PenLine className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#3D2B2E]">情境填充大挑戰</h3>
                    <p className="text-sm text-[#7B6165] mt-2 leading-relaxed">
                      收錄超過 80 條香港生活句子（茶餐廳、維港、港鐵、小貓咪日常），設拼音及提示功能！
                    </p>
                  </div>
                  <div className="mt-5 text-sm font-bold text-[#2D67C8]">開始挑戰 →</div>
                </button>

                <button
                  onClick={() => navigate('play', 'synonyms')}
                  className="btn-bouncy text-left bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm hover:border-[#CBB8FF] cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#F4F0FF] text-[#8A63E8] flex items-center justify-center mb-4">
                      <ArrowLeftRight className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#3D2B2E]">近義反義快配</h3>
                    <p className="text-sm text-[#7B6165] mt-2 leading-relaxed">
                      快速分辨工作紙上的近義詞同反義詞，幫你在測驗同考試中搶得更高分！
                    </p>
                  </div>
                  <div className="mt-5 text-sm font-bold text-[#734AD6]">試玩快配 →</div>
                </button>
              </div>
            </section>

            {/* Preview of Collectible Cats */}
            <section className="bg-white rounded-[36px] border border-[#F4DFD0] p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-2xl font-bold text-[#3D2B2E]">人氣貓咪圖鑑預覽</h2>
                  <p className="text-sm text-[#7B6165]">
                    總共 36 隻可愛貓咪品種等你帶返屋企（包含港式奶茶貓、菠蘿油貓及傳說彩虹貓！）
                  </p>
                </div>
                <button
                  onClick={() => navigate('collection')}
                  className="btn-bouncy px-5 py-2.5 rounded-2xl bg-[#FFF7DF] text-[#B86E00] border border-[#FFE099] text-sm font-bold cursor-pointer"
                >
                  瀏覽全部 36 隻貓咪 →
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {featuredCats.map((cat) => {
                  const owned = progress.unlockedCatIds.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => navigate('collection')}
                      className="btn-bouncy rounded-3xl border border-[#F4DFD0] p-4 text-center cursor-pointer"
                      style={{ backgroundColor: cat.bgTint }}
                    >
                      <div className="flex justify-center">
                        <CatAvatar cat={cat} size={96} />
                      </div>
                      <div className="text-sm font-bold text-[#3D2B2E] mt-2">
                        {cat.nameZh}
                      </div>
                      <div className="text-xs font-medium text-[#7B6165]">
                        {owned ? '已擁有' : `${RARITY_META[cat.rarity].labelZh} · ${cat.cost} 金幣`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ===== PLAY HUB & GAMES ===== */}
        {mode === 'play' && (
          <div className="space-y-6">
            {!activePractice ? (
              <>
                <div className="bg-white rounded-[32px] border border-[#F4DFD0] p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#3D2B2E]">
                      揀選你想練習的成語範圍
                    </h2>
                    <p className="text-sm text-[#7B6165] mt-1">
                      每完成一局都會獲得金幣、連擊獎賞同特別道具！
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#FFF4EC] rounded-2xl">
                    {([
                      { id: 'set1', label: '第一學期（15 個）' },
                      { id: 'set2', label: '第二學期（19 個）' },
                      { id: 'all', label: '跨學期混合（34 個）' },
                    ] as const).map((d) => (
                      <button
                        key={d.id}
                        onClick={() => {
                          playButtonClick(progress.soundEnabled);
                          setSelectedDeck(d.id);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                          selectedDeck === d.id
                            ? 'bg-white text-[#D6405D] shadow-sm'
                            : 'text-[#7B6165] hover:text-[#3D2B2E]'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <button
                    onClick={() => setActivePractice('matching')}
                    className="btn-bouncy text-left bg-white rounded-[32px] border-2 border-[#F4DFD0] hover:border-[#F25C78] p-7 shadow-sm cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-[#FFF0F3] text-[#F25C78] flex items-center justify-center mb-4">
                      <Puzzle className="w-7 h-7" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#3D2B2E]">成語配對遊戲</h3>
                    <p className="text-sm text-[#7B6165] mt-2 leading-relaxed">
                      將成語和解釋或例句配對，可愛貓咪會在旁邊幫你打氣和跳起歡呼！
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#D6405D]">
                      <Sparkles className="w-4 h-4" />
                      開始配對
                    </div>
                  </button>

                  <button
                    onClick={() => setActivePractice('blanks')}
                    className="btn-bouncy text-left bg-white rounded-[32px] border-2 border-[#F4DFD0] hover:border-[#4D88F7] p-7 shadow-sm cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-[#EEF5FF] text-[#4D88F7] flex items-center justify-center mb-4">
                      <PenLine className="w-7 h-7" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#3D2B2E]">情境填充挑戰</h3>
                    <p className="text-sm text-[#7B6165] mt-2 leading-relaxed">
                      根據香港生活例句選擇正確成語，附帶語音朗讀和貓咪提示！
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#2D67C8]">
                      <Sparkles className="w-4 h-4" />
                      開始填充
                    </div>
                  </button>

                  <button
                    onClick={() => setActivePractice('synonyms')}
                    className="btn-bouncy text-left bg-white rounded-[32px] border-2 border-[#F4DFD0] hover:border-[#8A63E8] p-7 shadow-sm cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-[#F4F0FF] text-[#8A63E8] flex items-center justify-center mb-4">
                      <ArrowLeftRight className="w-7 h-7" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#3D2B2E]">近義反義快配</h3>
                    <p className="text-sm text-[#7B6165] mt-2 leading-relaxed">
                      找出每個成語的近義詞和反義詞，強化詞彙理解能力！
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#734AD6]">
                      <Sparkles className="w-4 h-4" />
                      開始快配
                    </div>
                  </button>
                </div>

                <div className="bg-white rounded-[28px] border border-[#F4DFD0] p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-[#18A87A]" />
                    <span className="text-sm font-bold text-[#5E464A]">
                      想先温習一下全部 34 個成語的讀音、解釋和例句？
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('study')}
                    className="btn-bouncy px-4 py-2 rounded-2xl bg-[#EAFBF3] text-[#117856] text-sm font-bold cursor-pointer"
                  >
                    打開成語温習卡 →
                  </button>
                </div>
              </>
            ) : activePractice === 'matching' ? (
              <MatchingGame
                deck={selectedDeck}
                onChangeDeck={setSelectedDeck}
                activeCat={activeCat}
                soundEnabled={progress.soundEnabled}
                voiceLang={progress.voiceLang}
                equippedItemId={progress.catEquippedItems[activeCat.id]}
                onRoundComplete={handleRoundComplete}
                onMistake={handleMistake}
                onBack={() => setActivePractice(null)}
              />
            ) : activePractice === 'blanks' ? (
              <BlankQuizGame
                deck={selectedDeck}
                onChangeDeck={setSelectedDeck}
                activeCat={activeCat}
                soundEnabled={progress.soundEnabled}
                voiceLang={progress.voiceLang}
                equippedItemId={progress.catEquippedItems[activeCat.id]}
                onRoundComplete={handleRoundComplete}
                onMistake={handleMistake}
                onBack={() => setActivePractice(null)}
              />
            ) : (
              <SynonymGame
                deck={selectedDeck}
                onChangeDeck={setSelectedDeck}
                activeCat={activeCat}
                soundEnabled={progress.soundEnabled}
                equippedItemId={progress.catEquippedItems[activeCat.id]}
                onRoundComplete={handleRoundComplete}
                onMistake={handleMistake}
                onBack={() => setActivePractice(null)}
              />
            )}
          </div>
        )}

        {/* ===== MISTAKE REVIEW HUB ===== */}
        {mode === 'review' && (
          <MistakeReview
            mistakes={progress.mistakes}
            activeCat={activeCat}
            soundEnabled={progress.soundEnabled}
            voiceLang={progress.voiceLang}
            equippedItemId={progress.catEquippedItems[activeCat.id]}
            onResolveMistake={handleResolveMistake}
            onClearAllMistakes={handleClearAllMistakes}
            onGoPlay={(nextDeck) => {
              setSelectedDeck(nextDeck);
              navigate('play');
            }}
          />
        )}

        {/* ===== CAT SANCTUARY ===== */}
        {mode === 'cats' && (
          <CatSanctuary
            progress={progress}
            onSetActiveCat={handleSetActiveCat}
            onGiveItem={handleGiveItem}
            onUnlockGear={handleUnlockGear}
            onEquipGear={handleEquipGear}
            onGoToShop={() => navigate('collection')}
          />
        )}

        {/* ===== COLLECTION & BADGES ===== */}
        {mode === 'collection' && (
          <CollectionHub
            progress={progress}
            onUnlockCat={handleUnlockCat}
            onRollMysteryCat={handleRollMysteryCat}
            onSetActiveCat={handleSetActiveCat}
          />
        )}

        {/* ===== STUDY CARDS ===== */}
        {mode === 'study' && (
          <StudyCards
            deck={selectedDeck}
            onChangeDeck={setSelectedDeck}
            idiomMastery={progress.idiomMastery}
            soundEnabled={progress.soundEnabled}
            voiceLang={progress.voiceLang}
            onToggleVoiceLang={() =>
              updateProgress((p) => ({
                ...p,
                voiceLang: p.voiceLang === 'zh-HK' ? 'zh-CN' : 'zh-HK',
              }))
            }
          />
        )}
      </main>

      {/* Quiet cheerful footer — tap title 5 times quickly to open Secret Corner */}
      <footer className="border-t border-[#F4DFD0] bg-white/60 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-[#9A7F83]">
          <span
            onClick={handleSecretFooterTap}
            className="select-none cursor-default"
          >
            貓咪成語樂園 · 香港小學四年級中文成語互動練習
          </span>
          <span>學習進度會自動保存在此裝置</span>
        </div>
      </footer>

      {/* Daily Bonus Modal */}
      <DailyBonusModal
        open={showDailyModal}
        progress={progress}
        onClaim={handleClaimDaily}
        onClose={() => setShowDailyModal(false)}
      />

      {/* Hidden Secret Corner Modal */}
      <SecretCornerModal
        open={showSecretCorner}
        progress={progress}
        onClose={() => setShowSecretCorner(false)}
        onChargeCoins={handleChargeCoins}
        onResetCoins={handleResetCoins}
        onUnlockCat={handleSecretUnlockCat}
        onUnlockAllCats={handleUnlockAllCats}
        onUnlockAllGear={handleUnlockAllGear}
        onResetAllProgress={handleResetAllProgress}
      />

      {/* New Cat Unlocked Celebration Modal */}
      {unlockedRevealCat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D2B2E]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="anim-card-pop relative w-full max-w-md rounded-[36px] border-2 border-[#F4DFD0] p-8 text-center shadow-2xl bg-paw-dots"
            style={{ backgroundColor: unlockedRevealCat.bgTint }}
          >
            <button
              onClick={() => setUnlockedRevealCat(null)}
              aria-label="關閉"
              className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-[#7B6165] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-xs font-bold text-[#D6405D]">
              歡迎新夥伴！ · {RARITY_META[unlockedRevealCat.rarity].labelZh}
            </div>
            <div className="flex justify-center my-4">
              <CatAvatar cat={unlockedRevealCat} size={185} mood="happy" />
            </div>
            <h3 className="text-3xl font-bold text-[#3D2B2E]">
              {unlockedRevealCat.nameZh}
            </h3>
            <div className="text-sm font-medium text-[#7B6165]">
              {unlockedRevealCat.nameEn}
            </div>
            <p className="text-sm font-bold text-[#5E464A] bg-white/85 rounded-2xl px-4 py-3 mt-4">
              {unlockedRevealCat.personality}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  setUnlockedRevealCat(null);
                  navigate('cats');
                }}
                className="btn-bouncy px-6 py-3 rounded-2xl bg-[#F25C78] text-white font-bold shadow-[0_4px_0_#C73652] cursor-pointer"
              >
                去貓咪屋陪佢玩
              </button>
              <button
                onClick={() => setUnlockedRevealCat(null)}
                className="btn-bouncy px-5 py-3 rounded-2xl bg-white text-[#3D2B2E] font-bold border border-[#F4DFD0] cursor-pointer"
              >
                好呀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Celebration Toasts */}
      <div className="fixed bottom-5 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-xs w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="anim-card-pop pointer-events-auto flex items-center gap-3 bg-white border border-[#F4DFD0] rounded-2xl px-4 py-3 shadow-lg"
          >
            <span className="text-2xl shrink-0">
              {t.icon ||
                (t.kind === 'badge' ? (
                  <Award className="w-6 h-6 text-[#8A63E8]" />
                ) : (
                  <Check className="w-5 h-5 text-[#18A87A]" />
                ))}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#3D2B2E] truncate">
                {t.title}
              </div>
              <div className="text-xs text-[#7B6165] truncate">{t.subtitle}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
