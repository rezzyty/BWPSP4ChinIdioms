import React, { useState } from 'react';
import { Heart, Gift, Check, Sparkles } from 'lucide-react';
import type { ProgressState, SpecialItem } from '../types';
import { CAT_BY_ID, RARITY_META } from '../data/cats';
import { ITEM_BY_ID, SPECIAL_ITEMS } from '../data/items';
import { CatAvatar } from './CatAvatar';
import { playMeow, playPurr } from '../utils/sounds';

interface CatSanctuaryProps {
  progress: ProgressState;
  onSetActiveCat: (catId: string) => void;
  onGiveItem: (catId: string, item: SpecialItem) => void;
  onGoToShop: () => void;
}

export const CatSanctuary: React.FC<CatSanctuaryProps> = ({
  progress,
  onSetActiveCat,
  onGiveItem,
  onGoToShop,
}) => {
  const [selectedCatId, setSelectedCatId] = useState(progress.activeCatId);
  const [moodMap, setMoodMap] = useState<Record<string, 'idle' | 'happy'>>({});
  const [heartPop, setHeartPop] = useState<{ id: number; text: string } | null>(null);

  const selectedCat = CAT_BY_ID[selectedCatId] || CAT_BY_ID[progress.activeCatId];
  const happiness = progress.catHappiness[selectedCat.id] ?? 80;
  const equippedItemId = progress.catEquippedItems[selectedCat.id];
  const equippedItem = equippedItemId ? ITEM_BY_ID[equippedItemId] : undefined;
  const rarity = RARITY_META[selectedCat.rarity];

  const ownedItems = SPECIAL_ITEMS.filter((item) => (progress.inventory[item.id] || 0) > 0);

  const handlePet = (catId: string) => {
    const cat = CAT_BY_ID[catId];
    if (!cat) return;
    playMeow(progress.soundEnabled, cat.meowPitch);
    window.setTimeout(() => playPurr(progress.soundEnabled), 180);
    setMoodMap((m) => ({ ...m, [catId]: 'happy' }));
    setHeartPop({ id: Date.now(), text: '呼嚕呼嚕 💖' });
    window.setTimeout(() => {
      setMoodMap((m) => ({ ...m, [catId]: 'idle' }));
    }, 680);
  };

  const handleGive = (item: SpecialItem) => {
    onGiveItem(selectedCat.id, item);
    setMoodMap((m) => ({ ...m, [selectedCat.id]: 'happy' }));
    setHeartPop({ id: Date.now(), text: `${item.icon} 好開心 +${item.happinessBoost}` });
    window.setTimeout(() => {
      setMoodMap((m) => ({ ...m, [selectedCat.id]: 'idle' }));
    }, 780);
  };

  return (
    <div className="space-y-6">
      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className="lg:col-span-7 relative rounded-[32px] border border-[#F4DFD0] p-6 sm:p-8 shadow-sm bg-paw-dots flex flex-col items-center justify-between min-h-[380px]"
          style={{ backgroundColor: selectedCat.bgTint }}
        >
          <div className="w-full flex items-center justify-between gap-2">
            <div>
              <div className={`text-xs font-bold ${rarity.textColor}`}>
                {rarity.labelZh} · {rarity.labelEn}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#3D2B2E] mt-0.5">
                {selectedCat.nameZh}
              </h2>
              <div className="text-sm font-medium text-[#7B6165]">{selectedCat.nameEn}</div>
            </div>

            <button
              onClick={() => onSetActiveCat(selectedCat.id)}
              disabled={progress.activeCatId === selectedCat.id}
              className={`btn-bouncy inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                progress.activeCatId === selectedCat.id
                  ? 'bg-[#EAFBF3] text-[#117856] border border-[#96E2C5] cursor-default'
                  : 'bg-[#F25C78] hover:bg-[#D6405D] text-white shadow-[0_3px_0_#C73652]'
              }`}
            >
              {progress.activeCatId === selectedCat.id ? (
                <>
                  <Check className="w-4 h-4" />
                  目前學習夥伴
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  設為學習夥伴
                </>
              )}
            </button>
          </div>

          <div className="relative my-4">
            <CatAvatar
              cat={selectedCat}
              size={210}
              mood={moodMap[selectedCat.id] || 'idle'}
              equippedItemId={equippedItemId}
              interactive
              onClick={() => handlePet(selectedCat.id)}
            />
            {heartPop && (
              <span
                key={heartPop.id}
                className="anim-float-up pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-bold bg-white/95 text-[#D6405D] border border-[#FBCBD4] rounded-full px-3.5 py-1 shadow"
              >
                {heartPop.text}
              </span>
            )}
          </div>

          <div className="w-full max-w-md space-y-3">
            <p className="text-center text-sm font-bold text-[#5E464A] bg-white/85 rounded-2xl px-4 py-2.5">
              「{selectedCat.personality}」 · 愛說：{selectedCat.favoritePhrase}
            </p>
            <div className="bg-white/90 rounded-2xl px-4 py-3 flex items-center gap-3">
              <Heart className="w-5 h-5 text-[#F25C78] fill-[#F25C78] shrink-0" />
              <div className="flex-1">
                <div className="flex justify-between text-xs font-bold text-[#7B6165] mb-1 tabular-nums">
                  <span>開心度</span>
                  <span>{happiness} / 100</span>
                </div>
                <div className="h-2.5 bg-[#FFE8EC] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FF8AA1] to-[#F25C78] rounded-full transition-all duration-300"
                    style={{ width: `${happiness}%` }}
                  />
                </div>
              </div>
              {equippedItem && (
                <span className="text-xs font-bold text-[#7B6165] shrink-0">
                  配戴 {equippedItem.icon}
                </span>
              )}
            </div>
            <p className="text-center text-xs font-bold text-[#8E7176]">
              輕點貓咪可以摸摸佢，聽佢可愛嘅喵喵聲！
            </p>
          </div>
        </div>

        {/* Special Items Inventory Panel */}
        <div className="lg:col-span-5 bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#F25C78]" />
              <h3 className="text-xl font-bold text-[#3D2B2E]">我的特別道具包</h3>
            </div>
            <span className="text-xs font-bold text-[#9A7F83] tabular-nums">
              {ownedItems.length} 種道具
            </span>
          </div>

          <p className="text-sm text-[#7B6165] mb-4">
            完成成語練習就會獲得小零食、玩具同飾品！點選道具即可送給「{selectedCat.nameZh}」。
          </p>

          {ownedItems.length === 0 ? (
            <div className="flex-1 rounded-3xl bg-[#FFF8F3] border border-dashed border-[#EBCDBE] p-6 flex flex-col items-center justify-center text-center">
              <span className="text-4xl mb-2">🎁</span>
              <p className="font-bold text-[#5E464A]">暫時仲未有道具</p>
              <p className="text-xs text-[#9A7F83] mt-1">
                去玩成語配對或領取每日登入獎勵，就可以攞到好多可愛道具啦！
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 overflow-y-auto max-h-[320px] pr-1">
              {ownedItems.map((item) => {
                const count = progress.inventory[item.id] || 0;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleGive(item)}
                    className="btn-bouncy text-left rounded-2xl border border-[#F4DFD0] p-3.5 hover:border-[#F25C78] cursor-pointer flex flex-col justify-between"
                    style={{ backgroundColor: item.color }}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-3xl">{item.icon}</span>
                      <span className="text-xs font-display font-bold text-[#5E464A] bg-white/80 rounded-full px-2 py-0.5 tabular-nums">
                        ×{count}
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="text-sm font-bold text-[#3D2B2E]">{item.nameZh}</div>
                      <div className="text-xs text-[#7B6165] tabular-nums">
                        +{item.happinessBoost} 開心
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* My Unlocked Cats Strip */}
      <div className="bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-xl font-bold text-[#3D2B2E]">
              我的貓咪家族
            </h3>
            <p className="text-xs text-[#9A7F83] mt-0.5 tabular-nums">
              已解鎖 {progress.unlockedCatIds.length} / 36 隻不同品種貓咪
            </p>
          </div>
          <button
            onClick={onGoToShop}
            className="btn-bouncy px-4 py-2 rounded-2xl bg-[#FFF7DF] text-[#B86E00] border border-[#FFE099] text-sm font-bold cursor-pointer"
          >
            前往領養更多貓咪 →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3.5">
          {progress.unlockedCatIds.map((id) => {
            const cat = CAT_BY_ID[id];
            if (!cat) return null;
            const isSelected = cat.id === selectedCat.id;
            const isActive = cat.id === progress.activeCatId;

            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCatId(cat.id);
                  playMeow(progress.soundEnabled, cat.meowPitch);
                }}
                className={`rounded-3xl p-3 border-2 transition-all text-center cursor-pointer ${
                  isSelected
                    ? 'border-[#F25C78] shadow-[0_4px_0_#F9BAC6] -translate-y-0.5'
                    : 'border-[#F4DFD0] hover:border-[#F6A6B5]'
                }`}
                style={{ backgroundColor: cat.bgTint }}
              >
                <div className="flex justify-center">
                  <CatAvatar
                    cat={cat}
                    size={76}
                    mood={moodMap[cat.id] || 'idle'}
                    equippedItemId={progress.catEquippedItems[cat.id]}
                  />
                </div>
                <div className="text-sm font-bold text-[#3D2B2E] mt-1 truncate">
                  {cat.nameZh}
                </div>
                <div className="text-[11px] font-bold text-[#8B6F74] mt-0.5">
                  {isActive ? '學習夥伴' : RARITY_META[cat.rarity].labelZh}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
