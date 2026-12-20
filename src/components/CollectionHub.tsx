import React, { useMemo, useState } from 'react';
import { Award, Coins, Sparkles, Lock, Check } from 'lucide-react';
import type { CatRarity, CatSpecies, ProgressState } from '../types';
import { CAT_SPECIES, RARITY_META } from '../data/cats';
import { BADGES } from '../data/badges';
import { CatAvatar } from './CatAvatar';
import { playMeow } from '../utils/sounds';

interface CollectionHubProps {
  progress: ProgressState;
  onUnlockCat: (cat: CatSpecies, costOverride?: number) => void;
  onRollMysteryCat: () => void;
  onSetActiveCat: (catId: string) => void;
}

const MYSTERY_COST = 150;

export const CollectionHub: React.FC<CollectionHubProps> = ({
  progress,
  onUnlockCat,
  onRollMysteryCat,
  onSetActiveCat,
}) => {
  const [section, setSection] = useState<'cats' | 'badges'>('cats');
  const [rarityFilter, setRarityFilter] = useState<'all' | CatRarity>('all');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'owned' | 'locked'>('all');

  const lockedCats = useMemo(
    () => CAT_SPECIES.filter((c) => !progress.unlockedCatIds.includes(c.id)),
    [progress.unlockedCatIds]
  );

  const filteredCats = useMemo(() => {
    return CAT_SPECIES.filter((cat) => {
      if (rarityFilter !== 'all' && cat.rarity !== rarityFilter) return false;
      const owned = progress.unlockedCatIds.includes(cat.id);
      if (ownershipFilter === 'owned' && !owned) return false;
      if (ownershipFilter === 'locked' && owned) return false;
      return true;
    });
  }, [rarityFilter, ownershipFilter, progress.unlockedCatIds]);

  const unlockedBadgesCount = progress.unlockedBadgeIds.length;

  return (
    <div className="space-y-6">
      {/* Top Switcher */}
      <div className="bg-white rounded-[28px] border border-[#F4DFD0] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#FFF4EC] rounded-2xl w-fit">
          <button
            onClick={() => setSection('cats')}
            className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              section === 'cats' ? 'bg-white text-[#D6405D] shadow-sm' : 'text-[#7B6165]'
            }`}
          >
            貓咪圖鑑與領養 ({progress.unlockedCatIds.length}/36)
          </button>
          <button
            onClick={() => setSection('badges')}
            className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              section === 'badges' ? 'bg-white text-[#7B3FE4] shadow-sm' : 'text-[#7B6165]'
            }`}
          >
            成就徽章 ({unlockedBadgesCount}/{BADGES.length})
          </button>
        </div>

        <div className="flex items-center gap-2 text-sm font-bold text-[#C66F00] bg-[#FFF7DF] border border-[#FFE099] rounded-2xl px-4 py-2 tabular-nums">
          <Coins className="w-4 h-4 text-[#F5A623]" />
          <span>目前金幣：{progress.coins}</span>
        </div>
      </div>

      {section === 'cats' ? (
        <>
          {/* Mystery Cat Capsule Banner */}
          {lockedCats.length > 0 && (
            <div className="rounded-[32px] border border-[#E5DBFF] bg-gradient-to-r from-[#F7F3FF] via-[#FFF4F8] to-[#FFF7E2] p-6 flex flex-col md:flex-row items-center justify-between gap-5 shadow-sm">
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="w-16 h-16 rounded-3xl bg-white border border-[#E5DBFF] flex items-center justify-center text-3xl shadow-sm shrink-0 anim-cat-breathe">
                  🥚
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#3D2B2E]">
                    神秘貓咪驚喜蛋
                  </h3>
                  <p className="text-sm text-[#6B5661] mt-0.5">
                    只需 150 金幣，就有機會隨機孵化出稀有、史詩甚至傳說級貓咪！（還有 {lockedCats.length} 隻未解鎖）
                  </p>
                </div>
              </div>

              <button
                onClick={onRollMysteryCat}
                disabled={progress.coins < MYSTERY_COST}
                className="btn-bouncy inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#8A63E8] hover:bg-[#734AD6] text-white font-bold shadow-[0_4px_0_#5D37B8] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                <Sparkles className="w-4 h-4" />
                孵化驚喜蛋 · {MYSTERY_COST} 金幣
              </button>
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-[#F4DFD0] rounded-2xl">
              {([
                { id: 'all', label: '全部品種 36' },
                { id: 'common', label: '普通 12' },
                { id: 'rare', label: '稀有 10' },
                { id: 'epic', label: '史詩 8' },
                { id: 'legendary', label: '傳說 6' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRarityFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    rarityFilter === tab.id ? 'bg-[#FFF0F3] text-[#D6405D]' : 'text-[#7B6165]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-white border border-[#F4DFD0] rounded-2xl">
              {([
                { id: 'all', label: '全部' },
                { id: 'owned', label: '已擁有' },
                { id: 'locked', label: '未解鎖' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setOwnershipFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    ownershipFilter === opt.id ? 'bg-[#EEF5FF] text-[#2D67C8]' : 'text-[#7B6165]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 36 Cat Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCats.map((cat) => {
              const owned = progress.unlockedCatIds.includes(cat.id);
              const isActive = progress.activeCatId === cat.id;
              const rarity = RARITY_META[cat.rarity];
              const canAfford = progress.coins >= cat.cost;

              return (
                <div
                  key={cat.id}
                  className={`rounded-[28px] border-2 p-4 flex flex-col justify-between transition-all ${
                    owned
                      ? 'bg-white border-[#F4DFD0] shadow-sm'
                      : 'bg-[#FBF8F6] border-[#EDE3DC]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold mb-2">
                      <span className={rarity.textColor}>
                        {rarity.labelZh} · {rarity.labelEn}
                      </span>
                      {owned && (
                        <span className="text-[#18A87A]">
                          {isActive ? '夥伴中' : '已擁有'}
                        </span>
                      )}
                    </div>

                    <div
                      className="rounded-2xl py-3 flex items-center justify-center"
                      style={{ backgroundColor: owned ? cat.bgTint : '#F0EAE6' }}
                    >
                      <CatAvatar
                        cat={cat}
                        size={104}
                        locked={!owned}
                        equippedItemId={progress.catEquippedItems[cat.id]}
                        equippedToyId={progress.catEquippedToys[cat.id]}
                        interactive={owned}
                        onClick={owned ? () => playMeow(progress.soundEnabled, cat.meowPitch) : undefined}
                      />
                    </div>

                    <div className="mt-3">
                      <div className="text-base font-bold text-[#3D2B2E]">
                        {owned ? cat.nameZh : '神秘貓咪'}
                      </div>
                      <div className="text-xs font-medium text-[#9A7F83]">
                        {owned ? cat.nameEn : `${rarity.labelEn} Cat`}
                      </div>
                      <p className="text-xs text-[#6E5559] mt-1.5 leading-relaxed min-h-[34px]">
                        {owned ? cat.personality : '累積金幣直接領養，或試試孵化神秘貓咪蛋！'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#F4ECE6]">
                    {owned ? (
                      <button
                        onClick={() => onSetActiveCat(cat.id)}
                        disabled={isActive}
                        className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                          isActive
                            ? 'bg-[#EAFBF3] text-[#117856] cursor-default'
                            : 'bg-[#FFF4EC] text-[#3D2B2E] hover:bg-[#FFE4D6]'
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            目前夥伴
                          </>
                        ) : (
                          '設為學習夥伴'
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={() => onUnlockCat(cat)}
                        disabled={!canAfford}
                        className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 tabular-nums transition-colors ${
                          canAfford
                            ? 'btn-bouncy bg-[#F25C78] hover:bg-[#D6405D] text-white cursor-pointer'
                            : 'bg-[#EFE7E2] text-[#A28D90] cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? (
                          <>
                            <Coins className="w-3.5 h-3.5" />
                            解鎖 · {cat.cost}
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            需要 {cat.cost} 金幣
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Badges Wall */
        <div className="space-y-4">
          <div className="bg-white rounded-[28px] border border-[#F4DFD0] p-6 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F5F0FF] text-[#7B3FE4] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#3D2B2E]">我的成就徽章牆</h3>
              <p className="text-sm text-[#7B6165] tabular-nums">
                已點亮 {unlockedBadgesCount} / {BADGES.length} 枚徽章 · 完成練習、連續登入同收集貓咪都可以贏得閃亮徽章！
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BADGES.map((badge) => {
              const unlocked = progress.unlockedBadgeIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-[26px] border-2 p-5 flex items-center gap-4 transition-all ${
                    unlocked
                      ? 'bg-white border-[#F4DFD0] shadow-sm'
                      : 'bg-[#FAF6F4] border-[#ECE1DA] opacity-70'
                  }`}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 border border-[#F4DFD0] ${
                      unlocked ? '' : 'grayscale opacity-60'
                    }`}
                    style={{ backgroundColor: badge.color }}
                  >
                    {badge.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-[#3D2B2E] truncate">
                        {badge.titleZh}
                      </span>
                      {unlocked && (
                        <Check className="w-4 h-4 text-[#18A87A] shrink-0" />
                      )}
                    </div>
                    <div className="text-xs font-medium text-[#9A7F83]">
                      {badge.titleEn}
                    </div>
                    <p className="text-xs text-[#6B5458] mt-1">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
