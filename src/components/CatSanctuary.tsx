import React, { useState } from 'react';
import { Heart, Gift, Check, Sparkles, Coins, Lock } from 'lucide-react';
import type { ProgressState, SpecialItem } from '../types';
import { CAT_BY_ID, RARITY_META } from '../data/cats';
import {
  ITEM_BY_ID,
  SPECIAL_ITEMS,
  UNLOCKABLE_ACCESSORIES,
  UNLOCKABLE_TOYS,
} from '../data/items';
import { CatAvatar } from './CatAvatar';
import { playMeow, playPurr } from '../utils/sounds';

interface CatSanctuaryProps {
  progress: ProgressState;
  onSetActiveCat: (catId: string) => void;
  onGiveItem: (catId: string, item: SpecialItem) => void;
  onUnlockGear: (item: SpecialItem) => void;
  onEquipGear: (catId: string, item: SpecialItem | null, slot: 'accessory' | 'toy') => void;
  onGoToShop: () => void;
}

export const CatSanctuary: React.FC<CatSanctuaryProps> = ({
  progress,
  onSetActiveCat,
  onGiveItem,
  onUnlockGear,
  onEquipGear,
  onGoToShop,
}) => {
  const [selectedCatId, setSelectedCatId] = useState(progress.activeCatId);
  const [rightTab, setRightTab] = useState<'accessories' | 'toys' | 'snacks'>('accessories');
  const [moodMap, setMoodMap] = useState<Record<string, 'idle' | 'happy'>>({});
  const [heartPop, setHeartPop] = useState<{ id: number; text: string } | null>(null);

  const selectedCat = CAT_BY_ID[selectedCatId] || CAT_BY_ID[progress.activeCatId];
  const happiness = progress.catHappiness[selectedCat.id] ?? 80;
  const equippedItemId = progress.catEquippedItems[selectedCat.id];
  const equippedToyId = progress.catEquippedToys[selectedCat.id];
  const equippedItem = equippedItemId ? ITEM_BY_ID[equippedItemId] : undefined;
  const equippedToy = equippedToyId ? ITEM_BY_ID[equippedToyId] : undefined;
  const rarity = RARITY_META[selectedCat.rarity];

  const ownedSnacks = SPECIAL_ITEMS.filter(
    (item) => typeof item.unlockCost !== 'number' && (progress.inventory[item.id] || 0) > 0
  );

  const triggerHappy = (text: string) => {
    setMoodMap((m) => ({ ...m, [selectedCat.id]: 'happy' }));
    setHeartPop({ id: Date.now(), text });
    window.setTimeout(() => {
      setMoodMap((m) => ({ ...m, [selectedCat.id]: 'idle' }));
    }, 760);
  };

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
    triggerHappy(`${item.icon} 好開心 +${item.happinessBoost}`);
  };

  return (
    <div className="space-y-6">
      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className="lg:col-span-6 relative rounded-[32px] border border-[#F4DFD0] p-6 sm:p-8 shadow-sm bg-paw-dots flex flex-col items-center justify-between min-h-[420px]"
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

          <div className="relative my-4 flex items-end justify-center gap-4">
            <CatAvatar
              cat={selectedCat}
              size={220}
              mood={moodMap[selectedCat.id] || 'idle'}
              equippedItemId={equippedItemId}
              equippedToyId={equippedToyId}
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
            </div>
            {(equippedItem || equippedToy) && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-[#7B6165]">
                {equippedItem && (
                  <button
                    onClick={() => onEquipGear(selectedCat.id, null, 'accessory')}
                    className="bg-white/90 border border-[#F4DFD0] rounded-xl px-2.5 py-1 hover:text-[#D6405D] cursor-pointer"
                  >
                    飾品：{equippedItem.icon} {equippedItem.nameZh} ×
                  </button>
                )}
                {equippedToy && (
                  <button
                    onClick={() => onEquipGear(selectedCat.id, null, 'toy')}
                    className="bg-white/90 border border-[#F4DFD0] rounded-xl px-2.5 py-1 hover:text-[#D6405D] cursor-pointer"
                  >
                    玩具：{equippedToy.icon} {equippedToy.nameZh} ×
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Wardrobe, Toy Shop & Snack Inventory Panel */}
        <div className="lg:col-span-6 bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-1 p-1 bg-[#FFF4EC] rounded-2xl">
              {([
                { id: 'accessories', label: '飾品衣櫥' },
                { id: 'toys', label: '玩具商店' },
                { id: 'snacks', label: `零食包 (${ownedSnacks.length})` },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setRightTab(t.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    rightTab === t.id ? 'bg-white text-[#D6405D] shadow-sm' : 'text-[#7B6165]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-display font-bold text-[#C66F00] bg-[#FFF7DF] border border-[#FFE099] rounded-xl px-2.5 py-1 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-[#F5A623]" />
              {progress.coins}
            </span>
          </div>

          {rightTab === 'accessories' && (
            <div className="space-y-3 flex-1">
              <p className="text-xs text-[#7B6165]">
                解鎖後可以永久幫任何貓咪穿戴！點一下已解鎖飾品即可戴上或脫下。
              </p>
              <div className="grid grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                {UNLOCKABLE_ACCESSORIES.map((acc) => {
                  const unlocked = progress.unlockedGearIds.includes(acc.id);
                  const isEquipped = equippedItemId === acc.id;
                  const canAfford = progress.coins >= (acc.unlockCost || 0);

                  return (
                    <div
                      key={acc.id}
                      className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between transition-all ${
                        isEquipped
                          ? 'border-[#F25C78] bg-[#FFF5F7]'
                          : 'border-[#F4DFD0]'
                      }`}
                      style={!isEquipped ? { backgroundColor: acc.color } : undefined}
                    >
                      <div>
                        <div className="flex items-start justify-between">
                          <span className="text-3xl">{acc.icon}</span>
                          <span className={`text-[10px] font-bold ${RARITY_META[acc.rarity].textColor}`}>
                            {RARITY_META[acc.rarity].labelZh}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-[#3D2B2E] mt-1.5">
                          {acc.nameZh}
                        </div>
                        <div className="text-[11px] text-[#6E5559] leading-snug mt-0.5">
                          {acc.description}
                        </div>
                      </div>

                      <div className="mt-3">
                        {unlocked ? (
                          <button
                            onClick={() => {
                              onEquipGear(selectedCat.id, isEquipped ? null : acc, 'accessory');
                              if (!isEquipped) triggerHappy(`${acc.icon} 好靚呀！`);
                            }}
                            className={`w-full py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              isEquipped
                                ? 'bg-[#EAFBF3] text-[#117856]'
                                : 'bg-white text-[#D6405D] border border-[#FBCBD4] hover:bg-[#FFF0F3]'
                            }`}
                          >
                            {isEquipped ? '穿戴中 ✓' : '幫貓咪戴上'}
                          </button>
                        ) : (
                          <button
                            disabled={!canAfford}
                            onClick={() => {
                              onUnlockGear(acc);
                              triggerHappy(`解鎖 ${acc.icon}！`);
                            }}
                            className={`w-full py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 tabular-nums ${
                              canAfford
                                ? 'btn-bouncy bg-[#F25C78] hover:bg-[#D6405D] text-white cursor-pointer'
                                : 'bg-white/70 text-[#A28D90] cursor-not-allowed'
                            }`}
                          >
                            {canAfford ? (
                              <>
                                <Coins className="w-3 h-3" />
                                解鎖 · {acc.unlockCost}
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3" />
                                {acc.unlockCost} 金幣
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {rightTab === 'toys' && (
            <div className="space-y-3 flex-1">
              <p className="text-xs text-[#7B6165]">
                解鎖玩具後會永久擺放喺貓咪屋，陪住你嘅學習夥伴一齊溫習！
              </p>
              <div className="grid grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                {UNLOCKABLE_TOYS.map((toy) => {
                  const unlocked = progress.unlockedGearIds.includes(toy.id);
                  const isPlaced = equippedToyId === toy.id;
                  const canAfford = progress.coins >= (toy.unlockCost || 0);

                  return (
                    <div
                      key={toy.id}
                      className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between transition-all ${
                        isPlaced
                          ? 'border-[#4D88F7] bg-[#F2F7FF]'
                          : 'border-[#F4DFD0]'
                      }`}
                      style={!isPlaced ? { backgroundColor: toy.color } : undefined}
                    >
                      <div>
                        <div className="flex items-start justify-between">
                          <span className="text-3xl">{toy.icon}</span>
                          <span className={`text-[10px] font-bold ${RARITY_META[toy.rarity].textColor}`}>
                            {RARITY_META[toy.rarity].labelZh}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-[#3D2B2E] mt-1.5">
                          {toy.nameZh}
                        </div>
                        <div className="text-[11px] text-[#6E5559] leading-snug mt-0.5">
                          {toy.description}
                        </div>
                      </div>

                      <div className="mt-3">
                        {unlocked ? (
                          <button
                            onClick={() => {
                              onEquipGear(selectedCat.id, isPlaced ? null : toy, 'toy');
                              if (!isPlaced) triggerHappy(`${toy.icon} 好好玩！`);
                            }}
                            className={`w-full py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              isPlaced
                                ? 'bg-[#EAFBF3] text-[#117856]'
                                : 'bg-white text-[#2D67C8] border border-[#C9DDFF] hover:bg-[#EEF5FF]'
                            }`}
                          >
                            {isPlaced ? '擺放中 ✓' : '給貓咪玩耍'}
                          </button>
                        ) : (
                          <button
                            disabled={!canAfford}
                            onClick={() => {
                              onUnlockGear(toy);
                              triggerHappy(`解鎖 ${toy.icon}！`);
                            }}
                            className={`w-full py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 tabular-nums ${
                              canAfford
                                ? 'btn-bouncy bg-[#4D88F7] hover:bg-[#3570DE] text-white cursor-pointer'
                                : 'bg-white/70 text-[#A28D90] cursor-not-allowed'
                            }`}
                          >
                            {canAfford ? (
                              <>
                                <Coins className="w-3 h-3" />
                                解鎖 · {toy.unlockCost}
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3" />
                                {toy.unlockCost} 金幣
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {rightTab === 'snacks' && (
            <div className="space-y-3 flex-1">
              <p className="text-xs text-[#7B6165]">
                完成練習會隨機掉落零食同小道具，點選即可送給「{selectedCat.nameZh}」提升開心度！
              </p>
              {ownedSnacks.length === 0 ? (
                <div className="rounded-3xl bg-[#FFF8F3] border border-dashed border-[#EBCDBE] p-8 flex flex-col items-center justify-center text-center">
                  <Gift className="w-8 h-8 text-[#D8B4A0] mb-2" />
                  <p className="font-bold text-[#5E464A]">暫時未有零食道具</p>
                  <p className="text-xs text-[#9A7F83] mt-1">
                    去玩成語配對或領取每日登入獎勵，就可以收集好多零食！
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 overflow-y-auto max-h-[320px] pr-1">
                  {ownedSnacks.map((item) => {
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
          )}
        </div>
      </div>

      {/* My Unlocked Cats Strip */}
      <div className="bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-xl font-bold text-[#3D2B2E]">我的貓咪家族</h3>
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
                    equippedToyId={progress.catEquippedToys[cat.id]}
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
