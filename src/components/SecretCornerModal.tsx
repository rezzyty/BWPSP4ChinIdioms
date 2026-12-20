import React, { useState } from 'react';
import { X, Coins, RotateCcw, Sparkles, Unlock, KeyRound, Check } from 'lucide-react';
import type { ProgressState } from '../types';
import { CAT_SPECIES, RARITY_META } from '../data/cats';
import { ALL_UNLOCKABLE_GEAR } from '../data/items';
import { CatAvatar } from './CatAvatar';

interface SecretCornerModalProps {
  open: boolean;
  progress: ProgressState;
  onClose: () => void;
  onChargeCoins: (amount: number) => void;
  onResetCoins: (target: number) => void;
  onUnlockCat: (catId: string) => void;
  onUnlockAllCats: () => void;
  onUnlockAllGear: () => void;
  onResetAllProgress: () => void;
}

export const SecretCornerModal: React.FC<SecretCornerModalProps> = ({
  open,
  progress,
  onClose,
  onChargeCoins,
  onResetCoins,
  onUnlockCat,
  onUnlockAllCats,
  onUnlockAllGear,
  onResetAllProgress,
}) => {
  const [customAmount, setCustomAmount] = useState('200');
  const [tab, setTab] = useState<'coins' | 'cats' | 'gear'>('coins');
  const [confirmZero, setConfirmZero] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  if (!open) return null;

  const lockedCatsCount = CAT_SPECIES.filter(
    (c) => !progress.unlockedCatIds.includes(c.id)
  ).length;
  const lockedGearCount = ALL_UNLOCKABLE_GEAR.filter(
    (g) => !progress.unlockedGearIds.includes(g.id)
  ).length;

  const handleCustomCharge = () => {
    const num = Math.round(Number(customAmount));
    if (!Number.isFinite(num) || num <= 0) return;
    onChargeCoins(Math.min(num, 99999));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E1F23]/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="秘密角落控制台"
    >
      <div className="anim-card-pop relative w-full max-w-3xl max-h-[88vh] flex flex-col bg-white rounded-[32px] border-2 border-[#E5DBFF] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-5 bg-gradient-to-r from-[#F6F1FF] via-[#FFF4F8] to-[#FFF8E4] border-b border-[#EFE3FA]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#8A63E8] text-white flex items-center justify-center shadow-sm">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#3D2B2E]">
                秘密角落 · Secret Corner
              </h3>
              <p className="text-xs font-medium text-[#7B6165] tabular-nums">
                目前金幣：{progress.coins} · 貓咪：{progress.unlockedCatIds.length}/{CAT_SPECIES.length} · 飾品玩具：{progress.unlockedGearIds.length}/{ALL_UNLOCKABLE_GEAR.length}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="關閉秘密角落"
            className="p-2 rounded-full bg-white text-[#7B6165] hover:text-[#D6405D] border border-[#EBDDF5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-1.5 px-6 pt-4">
          <div className="flex items-center gap-1 p-1 bg-[#F7F2FA] rounded-2xl">
            {([
              { id: 'coins', label: '金幣管理' },
              { id: 'cats', label: `解鎖貓咪 (${CAT_SPECIES.length - lockedCatsCount}/${CAT_SPECIES.length})` },
              { id: 'gear', label: `飾品與玩具 (${ALL_UNLOCKABLE_GEAR.length - lockedGearCount}/${ALL_UNLOCKABLE_GEAR.length})` },
            ] as const).map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  tab === item.id
                    ? 'bg-white text-[#734AD6] shadow-sm'
                    : 'text-[#7B6165] hover:text-[#3D2B2E]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {tab === 'coins' && (
            <div className="space-y-6">
              {/* Charge Coins */}
              <div className="rounded-3xl bg-[#FFF9E8] border border-[#FFE19C] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#B86E00] font-bold">
                    <Coins className="w-5 h-5 text-[#F5A623]" />
                    <span>儲值金幣 (Charge Coins)</span>
                  </div>
                  <span className="font-display font-bold text-xl text-[#C66F00] tabular-nums">
                    {progress.coins} 🪙
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[50, 100, 300, 500, 1000, 2500].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => onChargeCoins(amt)}
                      className="btn-bouncy px-4 py-2 rounded-2xl bg-white border border-[#FFD67A] text-[#B86E00] font-display font-bold text-sm hover:bg-[#FFF0BF] cursor-pointer tabular-nums"
                    >
                      +{amt}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="number"
                    min={1}
                    max={99999}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="輸入金幣數量"
                    className="w-36 px-4 py-2 rounded-2xl border border-[#FFD67A] bg-white text-sm font-bold text-[#3D2B2E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40"
                  />
                  <button
                    onClick={handleCustomCharge}
                    className="btn-bouncy px-5 py-2 rounded-2xl bg-[#F5A623] hover:bg-[#DC9016] text-white text-sm font-bold cursor-pointer"
                  >
                    自訂儲值
                  </button>
                </div>
              </div>

              {/* Reset Coins */}
              <div className="rounded-3xl bg-[#FFF5F7] border border-[#FBCBD4] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#C83757] font-bold">
                  <RotateCcw className="w-5 h-5" />
                  <span>重設金幣 (Reset Coins)</span>
                </div>
                <p className="text-xs text-[#7B6165]">
                  只會重設現有金幣餘額，不會刪除已解鎖的貓咪或學習紀錄。
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    onClick={() => onResetCoins(60)}
                    className="btn-bouncy px-4 py-2 rounded-2xl bg-white border border-[#FBCBD4] text-[#C83757] text-sm font-bold hover:bg-[#FFE8EC] cursor-pointer tabular-nums"
                  >
                    重設為初始值 (60)
                  </button>

                  {confirmZero ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#C83757]">確定歸零？</span>
                      <button
                        onClick={() => {
                          onResetCoins(0);
                          setConfirmZero(false);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-[#F25C78] text-white text-xs font-bold cursor-pointer"
                      >
                        確定
                      </button>
                      <button
                        onClick={() => setConfirmZero(false)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#F4DFD0] text-[#7B6165] text-xs font-bold cursor-pointer"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmZero(true)}
                      className="btn-bouncy px-4 py-2 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white text-sm font-bold cursor-pointer"
                    >
                      清零 (0 金幣)
                    </button>
                  )}
                </div>
              </div>

              {/* Reset All Progress */}
              <div className="rounded-3xl bg-[#FBF8F6] border border-[#EDE3DC] p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#5E464A]">重設全部遊戲紀錄</div>
                  <div className="text-xs text-[#9A7F83]">清除所有貓咪、金幣、飾品、錯題及徽章</div>
                </div>
                {confirmResetAll ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        onResetAllProgress();
                        setConfirmResetAll(false);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#C83757] text-white text-xs font-bold cursor-pointer"
                    >
                      確定全部重設
                    </button>
                    <button
                      onClick={() => setConfirmResetAll(false)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#EDE3DC] text-[#7B6165] text-xs font-bold cursor-pointer"
                    >
                      取消
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmResetAll(true)}
                    className="px-4 py-2 rounded-2xl border border-[#DFD2CA] text-xs font-bold text-[#7B6165] hover:text-[#C83757] hover:border-[#FBCBD4] cursor-pointer"
                  >
                    重設全部資料
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'cats' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#6B5661]">
                  可免費一鍵解鎖全部貓咪，或逐隻解鎖你想送給小朋友的特別品種。
                </p>
                <button
                  onClick={onUnlockAllCats}
                  disabled={lockedCatsCount === 0}
                  className="btn-bouncy inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#8A63E8] hover:bg-[#734AD6] text-white text-sm font-bold shadow-[0_3px_0_#5D37B8] disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {lockedCatsCount === 0 ? '全部 36 隻已解鎖' : `一鍵解鎖全部 (${lockedCatsCount} 隻)`}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CAT_SPECIES.map((cat) => {
                  const owned = progress.unlockedCatIds.includes(cat.id);
                  return (
                    <div
                      key={cat.id}
                      className={`rounded-2xl border p-3 text-center flex flex-col justify-between ${
                        owned ? 'bg-[#F4FCF8] border-[#B6EAD4]' : 'bg-white border-[#EFE3FA]'
                      }`}
                    >
                      <div className="flex justify-center">
                        <CatAvatar cat={cat} size={64} />
                      </div>
                      <div className="mt-1">
                        <div className="text-xs font-bold text-[#3D2B2E] truncate">
                          {cat.nameZh}
                        </div>
                        <div className={`text-[10px] font-bold ${RARITY_META[cat.rarity].textColor}`}>
                          {RARITY_META[cat.rarity].labelZh}
                        </div>
                      </div>
                      {owned ? (
                        <span className="mt-2 inline-flex items-center justify-center gap-1 text-[11px] font-bold text-[#18A87A]">
                          <Check className="w-3.5 h-3.5" />
                          已解鎖
                        </span>
                      ) : (
                        <button
                          onClick={() => onUnlockCat(cat.id)}
                          className="mt-2 w-full py-1.5 rounded-xl bg-[#8A63E8] hover:bg-[#734AD6] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Unlock className="w-3 h-3" />
                          免費解鎖
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'gear' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#6B5661]">
                  一鍵解鎖所有可穿戴貓咪飾品與房間玩具！
                </p>
                <button
                  onClick={onUnlockAllGear}
                  disabled={lockedGearCount === 0}
                  className="btn-bouncy inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white text-sm font-bold shadow-[0_3px_0_#C73652] disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {lockedGearCount === 0 ? '全部飾品玩具已解鎖' : `一鍵解鎖全部 (${lockedGearCount} 件)`}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ALL_UNLOCKABLE_GEAR.map((item) => {
                  const owned = progress.unlockedGearIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-3 text-center ${
                        owned ? 'bg-[#F4FCF8] border-[#B6EAD4]' : 'bg-[#FAF7FD] border-[#E7DAF7]'
                      }`}
                    >
                      <div className="text-2xl">{item.icon}</div>
                      <div className="text-xs font-bold text-[#3D2B2E] mt-1">{item.nameZh}</div>
                      <div className="text-[10px] font-bold text-[#8E7176]">
                        {item.category === 'accessory' ? '飾品' : '玩具'} · {owned ? '已擁有' : `${item.unlockCost} 金幣`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
