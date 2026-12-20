import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, RotateCcw, Sparkles, Check, Lightbulb, Coins } from 'lucide-react';
import type { CatSpecies, Idiom, IdiomDeck, SpecialItem } from '../types';
import { getIdiomsByDeck } from '../data/idioms';
import { rollRandomItem } from '../data/items';
import { CatAvatar } from './CatAvatar';
import { playCardFlip, playCorrect, playFanfare, playMeow, playWrong, speakChinese } from '../utils/sounds';

interface MatchingGameProps {
  deck: IdiomDeck;
  onChangeDeck: (deck: IdiomDeck) => void;
  activeCat: CatSpecies;
  soundEnabled: boolean;
  voiceLang: 'zh-HK' | 'zh-CN';
  equippedItemId?: string;
  onRoundComplete: (payload: {
    correctIds: string[];
    coinsEarned: number;
    itemDropped?: SpecialItem;
    bestCombo: number;
    isPerfect: boolean;
    mode: 'matching';
  }) => void;
  onMistake: (idiomId: string, source: 'matching', sentence?: string) => void;
  onBack: () => void;
}

type MatchCard = {
  uid: string;
  idiomId: string;
  side: 'word' | 'clue';
  text: string;
  subText?: string;
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const MatchingGame: React.FC<MatchingGameProps> = ({
  deck,
  onChangeDeck,
  activeCat,
  soundEnabled,
  voiceLang,
  equippedItemId,
  onRoundComplete,
  onMistake,
  onBack,
}) => {
  const [pairCount, setPairCount] = useState<4 | 6 | 8>(6);
  const [matchMode, setMatchMode] = useState<'meaning' | 'sentence'>('meaning');
  const [showPinyin, setShowPinyin] = useState(false);

  const [roundIdioms, setRoundIdioms] = useState<Idiom[]>([]);
  const [leftCards, setLeftCards] = useState<MatchCard[]>([]);
  const [rightCards, setRightCards] = useState<MatchCard[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const [hintIdiomId, setHintIdiomId] = useState<string | null>(null);

  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [catMood, setCatMood] = useState<'idle' | 'happy' | 'oops'>('idle');
  const [catMessage, setCatMessage] = useState('點選左邊的成語，再配對右邊正確的意思！');
  const [floatPop, setFloatPop] = useState<{ id: number; text: string } | null>(null);
  const [roundSummary, setRoundSummary] = useState<{
    coins: number;
    item?: SpecialItem;
    isPerfect: boolean;
  } | null>(null);

  const startRound = useCallback(
    (count: 4 | 6 | 8 = pairCount, mode: 'meaning' | 'sentence' = matchMode) => {
      const pool = shuffle(getIdiomsByDeck(deck));
      const picked = pool.slice(0, Math.min(count, pool.length));
      setRoundIdioms(picked);

      const left: MatchCard[] = shuffle(
        picked.map((item) => ({
          uid: `w-${item.id}`,
          idiomId: item.id,
          side: 'word',
          text: item.word,
          subText: item.pinyin,
        }))
      );
      const right: MatchCard[] = shuffle(
        picked.map((item) => ({
          uid: `c-${item.id}`,
          idiomId: item.id,
          side: 'clue',
          text: mode === 'meaning' ? item.shortMeaning : item.exampleBlank,
        }))
      );

      setLeftCards(left);
      setRightCards(right);
      setSelectedLeft(null);
      setSelectedRight(null);
      setMatchedIds([]);
      setWrongPair(null);
      setHintIdiomId(null);
      setCombo(0);
      setMaxCombo(0);
      setMistakes(0);
      setCatMood('idle');
      setRoundSummary(null);
      setCatMessage(
        mode === 'meaning'
          ? '準備好未？幫成語搵返啱嘅解釋啦！'
          : '細心讀一讀例句，配對最適合嘅成語！'
      );
    },
    [deck, pairCount, matchMode]
  );

  useEffect(() => {
    startRound(pairCount, matchMode);
  }, [deck, pairCount, matchMode, startRound]);

  const checkPair = useCallback(
    (leftId: string, rightId: string) => {
      const lCard = leftCards.find((c) => c.uid === leftId);
      const rCard = rightCards.find((c) => c.uid === rightId);
      if (!lCard || !rCard) return;

      if (lCard.idiomId === rCard.idiomId) {
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const nextMatched = [...matchedIds, lCard.idiomId];
        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setMatchedIds(nextMatched);
        setSelectedLeft(null);
        setSelectedRight(null);
        setHintIdiomId(null);
        setCatMood('happy');
        playCorrect(soundEnabled, nextCombo);

        const praiseList = [
          `好叻呀！「${lCard.text}」配對成功！`,
          `喵嗚～太棒了！連擊 ${nextCombo} 次！`,
          `好醒目呀！${activeCat.favoritePhrase}`,
          `答啱咗！「${lCard.text}」記住啦！`,
        ];
        setCatMessage(praiseList[Math.floor(Math.random() * praiseList.length)]);
        setFloatPop({ id: Date.now(), text: `+${3 + (nextCombo >= 3 ? 1 : 0)} 🪙` });
        window.setTimeout(() => setCatMood('idle'), 680);

        if (nextMatched.length === roundIdioms.length) {
          const isPerfect = mistakes === 0;
          const baseCoins = roundIdioms.length * 3;
          const comboBonus = Math.min(nextMaxCombo, 5);
          const perfectBonus = isPerfect ? 8 : 0;
          const totalCoins = baseCoins + comboBonus + perfectBonus;
          const itemDropped = rollRandomItem(isPerfect);
          playFanfare(soundEnabled);
          setRoundSummary({ coins: totalCoins, item: itemDropped, isPerfect });
          onRoundComplete({
            correctIds: nextMatched,
            coinsEarned: totalCoins,
            itemDropped,
            bestCombo: nextMaxCombo,
            isPerfect,
            mode: 'matching',
          });
        }
      } else {
        setCombo(0);
        setMistakes((m) => m + 1);
        setWrongPair({ left: leftId, right: rightId });
        setCatMood('oops');
        playWrong(soundEnabled);
        onMistake(
          lCard.idiomId,
          'matching',
          matchMode === 'sentence'
            ? roundIdioms.find((i) => i.id === lCard.idiomId)?.exampleBlank
            : undefined
        );
        setCatMessage('差少少咋！已幫你記低喺「錯題本」，再試一次啦～');
        window.setTimeout(() => {
          setWrongPair(null);
          setSelectedLeft(null);
          setSelectedRight(null);
          setCatMood('idle');
        }, 560);
      }
    },
    [leftCards, rightCards, combo, maxCombo, matchedIds, roundIdioms, mistakes, soundEnabled, activeCat.favoritePhrase, onRoundComplete, onMistake, matchMode]
  );

  const handleSelectLeft = (card: MatchCard) => {
    if (matchedIds.includes(card.idiomId) || wrongPair) return;
    playCardFlip(soundEnabled);
    setSelectedLeft(card.uid);
    if (selectedRight) {
      checkPair(card.uid, selectedRight);
    }
  };

  const handleSelectRight = (card: MatchCard) => {
    if (matchedIds.includes(card.idiomId) || wrongPair) return;
    playCardFlip(soundEnabled);
    setSelectedRight(card.uid);
    if (selectedLeft) {
      checkPair(selectedLeft, card.uid);
    }
  };

  const handleHint = () => {
    const remaining = roundIdioms.find((i) => !matchedIds.includes(i.id));
    if (!remaining) return;
    playMeow(soundEnabled, activeCat.meowPitch);
    setHintIdiomId(remaining.id);
    setSelectedLeft(`w-${remaining.id}`);
    setSelectedRight(null);
    setCatMessage(`提示：「${remaining.word}」係關於「${remaining.shortMeaning.slice(0, 6)}…」`);
  };

  const matchedCount = matchedIds.length;
  const progressPct = useMemo(
    () => (roundIdioms.length ? Math.round((matchedCount / roundIdioms.length) * 100) : 0),
    [matchedCount, roundIdioms.length]
  );

  return (
    <div className="space-y-5">
      {/* Compact game toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl border border-[#F4DFD0] px-5 py-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onBack}
            className="px-3.5 py-2 rounded-2xl text-sm font-bold text-[#7B6165] bg-[#FFF4EC] hover:bg-[#FFE8DB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            ← 返回選擇
          </button>
          <div className="flex items-center gap-1 p-1 bg-[#FFF4EC] rounded-2xl">
            {([
              { id: 'set1', label: '第一學期' },
              { id: 'set2', label: '第二學期' },
              { id: 'all', label: '混合' },
            ] as const).map((d) => (
              <button
                key={d.id}
                onClick={() => onChangeDeck(d.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  deck === d.id
                    ? 'bg-white text-[#18A87A] shadow-sm'
                    : 'text-[#7B6165] hover:text-[#3D2B2E]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#FFF4EC] rounded-2xl">
            {([
              { id: 'meaning', label: '配對解釋' },
              { id: 'sentence', label: '配對例句' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setMatchMode(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  matchMode === opt.id
                    ? 'bg-white text-[#D6405D] shadow-sm'
                    : 'text-[#7B6165] hover:text-[#3D2B2E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#FFF4EC] rounded-2xl">
            {([4, 6, 8] as const).map((n) => (
              <button
                key={n}
                onClick={() => setPairCount(n)}
                className={`px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  pairCount === n
                    ? 'bg-white text-[#4D88F7] shadow-sm'
                    : 'text-[#7B6165] hover:text-[#3D2B2E]'
                }`}
              >
                {n} 組
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPinyin((v) => !v)}
            className={`px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showPinyin
                ? 'bg-[#EEF5FF] text-[#2D67C8] border-[#C9DDFF]'
                : 'bg-white text-[#7B6165] border-[#F4DFD0] hover:bg-[#FFF8F3]'
            }`}
          >
            {showPinyin ? '隱藏拼音' : '顯示拼音'}
          </button>
          <button
            onClick={handleHint}
            disabled={matchedCount === roundIdioms.length}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-bold bg-[#FFF7DF] text-[#B86E00] border border-[#FFE099] hover:bg-[#FFEFBF] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lightbulb className="w-4 h-4" />
            提示
          </button>
          <button
            onClick={() => startRound(pairCount, matchMode)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-bold bg-[#FFF4EC] text-[#7B6165] hover:bg-[#FFE6D8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            重洗
          </button>
        </div>
      </div>

      {/* Cheering Cat Companion Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-3xl border border-[#F4DFD0] px-5 py-3 shadow-sm">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0">
            <CatAvatar
              cat={activeCat}
              size={84}
              mood={catMood}
              equippedItemId={equippedItemId}
              interactive
              onClick={() => {
                playMeow(soundEnabled, activeCat.meowPitch);
                setCatMood('happy');
                window.setTimeout(() => setCatMood('idle'), 600);
              }}
            />
            {floatPop && (
              <span
                key={floatPop.id}
                className="anim-float-up pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap font-display font-bold text-sm text-[#D68100] bg-[#FFF7DF] border border-[#FFE099] rounded-full px-2.5 py-0.5 shadow"
              >
                {floatPop.text}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#9A7F83]">
              {activeCat.nameZh} · 連擊 {combo} 次
            </div>
            <p className="text-sm sm:text-base font-bold text-[#3D2B2E] leading-snug">
              {catMessage}
            </p>
          </div>
        </div>

        <div className="w-full sm:w-48 shrink-0">
          <div className="flex items-center justify-between text-xs font-bold text-[#7B6165] mb-1 tabular-nums">
            <span>配對進度</span>
            <span>{matchedCount} / {roundIdioms.length}</span>
          </div>
          <div className="h-3 bg-[#FFF1E8] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#F25C78] to-[#F5A623] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Matching Board or Victory Celebration */}
      {roundSummary ? (
        <div className="anim-card-pop relative overflow-hidden bg-white rounded-[32px] border border-[#F4DFD0] p-8 text-center shadow-sm bg-paw-dots">
          <div className="flex justify-center mb-3">
            <CatAvatar
              cat={activeCat}
              size={140}
              mood="happy"
              equippedItemId={equippedItemId}
            />
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#3D2B2E]">
            {roundSummary.isPerfect ? '滿分全對！超級厲害！' : '太棒啦！全部配對完成！'}
          </h3>
          <p className="text-sm text-[#7B6165] mt-1">
            最高連擊 {maxCombo} 次 · 答錯 {mistakes} 次
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2.5 bg-[#FFF7DF] border border-[#FFE099] rounded-2xl px-5 py-3">
              <Coins className="w-6 h-6 text-[#F5A623]" />
              <div className="text-left">
                <div className="text-xs font-bold text-[#A57114]">獲得金幣</div>
                <div className="text-xl font-display font-bold text-[#C66F00] tabular-nums">
                  +{roundSummary.coins}
                </div>
              </div>
            </div>

            {roundSummary.item && (
              <div
                className="flex items-center gap-2.5 border border-[#F4DFD0] rounded-2xl px-5 py-3"
                style={{ backgroundColor: roundSummary.item.color }}
              >
                <span className="text-2xl">{roundSummary.item.icon}</span>
                <div className="text-left">
                  <div className="text-xs font-bold text-[#7B6165]">獲得特別道具</div>
                  <div className="text-base font-bold text-[#3D2B2E]">
                    {roundSummary.item.nameZh}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => startRound(pairCount, matchMode)}
              className="btn-bouncy inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white font-bold shadow-[0_4px_0_#C73652] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              再玩一局
            </button>
            <button
              onClick={onBack}
              className="btn-bouncy px-6 py-3 rounded-2xl bg-[#FFF4EC] hover:bg-[#FFE6D8] text-[#3D2B2E] font-bold cursor-pointer"
            >
              換其他遊戲
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Left column: Idioms */}
          <div className="md:col-span-5 space-y-3">
            <div className="text-xs font-bold text-[#9A7F83] px-1">
              成語（點選一張）
            </div>
            {leftCards.map((card) => {
              const isMatched = matchedIds.includes(card.idiomId);
              const isSelected = selectedLeft === card.uid;
              const isWrong = wrongPair?.left === card.uid;
              const isHinted = hintIdiomId === card.idiomId && !isMatched;

              return (
                <div key={card.uid} className="relative flex items-center gap-2">
                  <button
                    disabled={isMatched}
                    onClick={() => handleSelectLeft(card)}
                    className={`w-full text-left px-5 py-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isMatched
                        ? 'bg-[#EAFBF3] border-[#7FDAB8] text-[#147A58] opacity-75 cursor-default'
                        : isWrong
                          ? 'anim-shake-soft bg-[#FFEBEF] border-[#F25C78] text-[#C83757]'
                          : isSelected || isHinted
                            ? 'bg-[#FFF0F3] border-[#F25C78] text-[#C83757] shadow-[0_4px_0_#F9BAC6] -translate-y-0.5'
                            : 'bg-white border-[#F4DFD0] text-[#3D2B2E] hover:border-[#F6A6B5] hover:bg-[#FFFBFA] shadow-[0_3px_0_#F4DFD0]'
                    }`}
                  >
                    <div>
                      <div className="text-xl sm:text-2xl font-bold tracking-wider">
                        {card.text}
                      </div>
                      {showPinyin && card.subText && (
                        <div className="text-xs font-medium text-[#8B6F74] mt-0.5">
                          {card.subText}
                        </div>
                      )}
                    </div>
                    {isMatched ? (
                      <span className="w-7 h-7 rounded-full bg-[#18A87A] text-white flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4" />
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-[#C9ABA8] shrink-0">🐾</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakChinese(card.text, voiceLang);
                    }}
                    aria-label={`朗讀${card.text}`}
                    className="p-2.5 rounded-xl bg-white border border-[#F4DFD0] text-[#7B6165] hover:text-[#F25C78] hover:border-[#F6A6B5] shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right column: Meanings or Fill-in-the-blank Sentences */}
          <div className="md:col-span-7 space-y-3">
            <div className="text-xs font-bold text-[#9A7F83] px-1">
              {matchMode === 'meaning' ? '詞義解釋（配對對應成語）' : '情境例句（找出最適合填入空格的成語）'}
            </div>
            {rightCards.map((card) => {
              const isMatched = matchedIds.includes(card.idiomId);
              const isSelected = selectedRight === card.uid;
              const isWrong = wrongPair?.right === card.uid;
              const isHinted = hintIdiomId === card.idiomId && !isMatched;

              return (
                <button
                  key={card.uid}
                  disabled={isMatched}
                  onClick={() => handleSelectRight(card)}
                  className={`w-full text-left px-5 py-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isMatched
                      ? 'bg-[#EAFBF3] border-[#7FDAB8] text-[#147A58] opacity-75 cursor-default'
                      : isWrong
                        ? 'anim-shake-soft bg-[#FFEBEF] border-[#F25C78] text-[#C83757]'
                        : isSelected
                          ? 'bg-[#EEF5FF] border-[#4D88F7] text-[#2455B3] shadow-[0_4px_0_#BDD5FF] -translate-y-0.5'
                          : isHinted
                            ? 'bg-[#FFF9E6] border-[#F5A623] text-[#9A6000]'
                            : 'bg-white border-[#F4DFD0] text-[#3D2B2E] hover:border-[#8AB3FF] hover:bg-[#FAFCFF] shadow-[0_3px_0_#F4DFD0]'
                  }`}
                >
                  <span className="text-base sm:text-lg font-medium leading-relaxed">
                    {card.text}
                  </span>
                  {isMatched && (
                    <span className="w-7 h-7 rounded-full bg-[#18A87A] text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
