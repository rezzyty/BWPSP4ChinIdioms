import React from 'react';
import { X, Gift, Check, Coins } from 'lucide-react';
import { DAILY_REWARDS, ITEM_BY_ID } from '../data/items';
import type { ProgressState } from '../types';

interface DailyBonusModalProps {
  open: boolean;
  progress: ProgressState;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyBonusModal: React.FC<DailyBonusModalProps> = ({
  open,
  progress,
  onClaim,
  onClose,
}) => {
  if (!open) return null;

  const activeDay = progress.claimedToday
    ? progress.dailyCycleDay
    : progress.dailyCycleDay;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D2B2E]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="每日登入獎勵"
    >
      <div className="anim-card-pop relative w-full max-w-2xl bg-white rounded-[32px] border border-[#F4DFD0] p-6 sm:p-8 shadow-xl bg-paw-dots">
        <button
          onClick={onClose}
          aria-label="關閉視窗"
          className="absolute top-5 right-5 p-2 rounded-full bg-[#FFF4EC] text-[#7B6165] hover:bg-[#FFE3D4] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-11 h-11 rounded-2xl bg-[#FFF0F3] text-[#F25C78] flex items-center justify-center">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-[#3D2B2E]">每日登入獎勵</h3>
            <p className="text-sm text-[#7B6165] tabular-nums">
              已連續登入 {progress.loginStreak} 天 · 連續 7 天送閃鑽小皇冠！
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {DAILY_REWARDS.map((reward) => {
            const item = reward.itemId ? ITEM_BY_ID[reward.itemId] : undefined;
            const isClaimedPast =
              reward.day < activeDay ||
              (reward.day === activeDay && progress.claimedToday);
            const isTodayReady =
              reward.day === activeDay && !progress.claimedToday;

            return (
              <div
                key={reward.day}
                className={`rounded-2xl border-2 p-3.5 text-center transition-all flex flex-col justify-between ${
                  reward.isGrandPrize ? 'col-span-2 sm:col-span-2' : ''
                } ${
                  isTodayReady
                    ? 'bg-[#FFF7DF] border-[#F5A623] shadow-[0_4px_0_#FFD580]'
                    : isClaimedPast
                      ? 'bg-[#EAFBF3] border-[#96E2C5]'
                      : 'bg-[#FBF8F6] border-[#EDE3DC]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className={isTodayReady ? 'text-[#B86E00]' : 'text-[#8B6F74]'}>
                    第 {reward.day} 天
                  </span>
                  {isClaimedPast && <Check className="w-4 h-4 text-[#18A87A]" />}
                </div>

                <div className="flex items-center justify-center gap-2 my-1">
                  <span className="text-2xl">{item ? item.icon : '🪙'}</span>
                  <span className="inline-flex items-center gap-0.5 text-base font-display font-bold text-[#C66F00] tabular-nums">
                    <Coins className="w-4 h-4 text-[#F5A623]" />
                    {reward.coins}
                  </span>
                </div>

                <div className="text-[11px] font-bold text-[#5E464A] mt-1">
                  {reward.bonusLabel}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-center">
          {progress.claimedToday ? (
            <button
              onClick={onClose}
              className="btn-bouncy px-8 py-3 rounded-2xl bg-[#EAFBF3] text-[#117856] border border-[#96E2C5] font-bold cursor-pointer"
            >
              今日已領取 · 明天再見！
            </button>
          ) : (
            <button
              onClick={onClaim}
              className="btn-bouncy px-10 py-3.5 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white text-base font-bold shadow-[0_4px_0_#C73652] cursor-pointer"
            >
              領取今日獎勵！
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
