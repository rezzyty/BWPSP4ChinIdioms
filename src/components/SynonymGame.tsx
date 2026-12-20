import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Coins, RotateCcw, Sparkles } from 'lucide-react';
import type { CatSpecies, IdiomDeck, SpecialItem } from '../types';
import { buildSynAntPrompts, type SynAntPrompt } from '../data/idioms';
import { rollRandomItem } from '../data/items';
import { CatAvatar } from './CatAvatar';
import { playCorrect, playFanfare, playWrong } from '../utils/sounds';

interface SynonymGameProps {
  deck: IdiomDeck;
  onChangeDeck: (deck: IdiomDeck) => void;
  activeCat: CatSpecies;
  soundEnabled: boolean;
  equippedItemId?: string;
  onRoundComplete: (payload: {
    correctIds: string[];
    coinsEarned: number;
    itemDropped?: SpecialItem;
    bestCombo: number;
    isPerfect: boolean;
    mode: 'synonyms';
  }) => void;
  onMistake: (idiomId: string, source: 'synonyms', sentence?: string) => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface SynRoundItem {
  prompt: SynAntPrompt;
  choices: string[];
}

export const SynonymGame: React.FC<SynonymGameProps> = ({
  deck,
  onChangeDeck,
  activeCat,
  soundEnabled,
  equippedItemId,
  onRoundComplete,
  onMistake,
  onBack,
}) => {
  const [items, setItems] = useState<SynRoundItem[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [catMood, setCatMood] = useState<'idle' | 'happy' | 'oops'>('idle');
  const [summary, setSummary] = useState<{ coins: number; item?: SpecialItem; isPerfect: boolean; correctTotal: number } | null>(null);

  const startRound = useCallback(() => {
    const pool = buildSynAntPrompts(deck);
    const uniqueAnswers = Array.from(new Set(pool.map((p) => p.answer)));
    const selected = shuffle(pool).slice(0, 8);
    const built = selected.map((prompt) => {
      const distractors = shuffle(uniqueAnswers.filter((a) => a !== prompt.answer)).slice(0, 3);
      return { prompt, choices: shuffle([prompt.answer, ...distractors]) };
    });
    setItems(built);
    setIndex(0);
    setPicked(null);
    setCorrectIds([]);
    setWrongCount(0);
    setCombo(0);
    setMaxCombo(0);
    setCatMood('idle');
    setSummary(null);
  }, [deck]);

  useEffect(() => {
    startRound();
  }, [startRound]);

  const current = items[index];
  const answered = picked !== null;
  const isRight = answered && picked === current?.prompt.answer;

  const choose = (choice: string) => {
    if (!current || answered) return;
    setPicked(choice);
    if (choice === current.prompt.answer) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectIds((prev) => Array.from(new Set([...prev, current.prompt.idiomId])));
      setCatMood('happy');
      playCorrect(soundEnabled, nextCombo);
    } else {
      setCombo(0);
      setWrongCount((w) => w + 1);
      setCatMood('oops');
      playWrong(soundEnabled);
      onMistake(current.prompt.idiomId, 'synonyms');
    }
  };

  const next = () => {
    if (index + 1 >= items.length) {
      const correctTotal = items.length - wrongCount;
      const isPerfect = wrongCount === 0;
      const coinsEarned = correctTotal * 3 + Math.min(maxCombo, 6) + (isPerfect ? 8 : 0);
      const itemDropped = rollRandomItem(isPerfect);
      playFanfare(soundEnabled);
      setSummary({ coins: coinsEarned, item: itemDropped, isPerfect, correctTotal });
      onRoundComplete({
        correctIds,
        coinsEarned,
        itemDropped,
        bestCombo: maxCombo,
        isPerfect,
        mode: 'synonyms',
      });
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
      setCatMood('idle');
    }
  };

  if (!current && !summary) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl border border-[#F4DFD0] px-5 py-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onBack}
            className="px-3.5 py-2 rounded-2xl text-sm font-bold text-[#7B6165] bg-[#FFF4EC] hover:bg-[#FFE8DB] whitespace-nowrap shrink-0 cursor-pointer"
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
                className={`px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  deck === d.id
                    ? 'bg-white text-[#18A87A] shadow-sm'
                    : 'text-[#7B6165] hover:text-[#3D2B2E]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={startRound}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-sm font-bold bg-[#FFF4EC] text-[#7B6165] hover:bg-[#FFE6D8] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          重新洗牌
        </button>
      </div>

      {summary ? (
        <div className="anim-card-pop bg-white rounded-[32px] border border-[#F4DFD0] p-8 text-center shadow-sm bg-paw-dots">
          <div className="flex justify-center mb-3">
            <CatAvatar cat={activeCat} size={136} mood="happy" equippedItemId={equippedItemId} />
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#3D2B2E]">
            {summary.isPerfect ? '近義反義全對王！' : '完成近義反義快配！'}
          </h3>
          <p className="text-sm text-[#7B6165] mt-1 tabular-nums">
            答對 {summary.correctTotal} / {items.length} 題
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2.5 bg-[#FFF7DF] border border-[#FFE099] rounded-2xl px-5 py-3">
              <Coins className="w-6 h-6 text-[#F5A623]" />
              <span className="text-xl font-display font-bold text-[#C66F00] tabular-nums">
                +{summary.coins}
              </span>
            </div>
            {summary.item && (
              <div
                className="flex items-center gap-2.5 border border-[#F4DFD0] rounded-2xl px-5 py-3"
                style={{ backgroundColor: summary.item.color }}
              >
                <span className="text-2xl">{summary.item.icon}</span>
                <span className="font-bold text-[#3D2B2E]">{summary.item.nameZh}</span>
              </div>
            )}
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              onClick={startRound}
              className="btn-bouncy inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[#8A63E8] hover:bg-[#734AD6] text-white font-bold shadow-[0_4px_0_#5D37B8] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              再玩一次
            </button>
            <button
              onClick={onBack}
              className="btn-bouncy px-6 py-3 rounded-2xl bg-[#FFF4EC] text-[#3D2B2E] font-bold cursor-pointer"
            >
              返回選擇
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[32px] border border-[#F4DFD0] p-6 sm:p-8 shadow-sm max-w-3xl mx-auto">
          <div className="flex items-center justify-between text-xs font-bold text-[#9A7F83] mb-4 tabular-nums">
            <span>
              第 {index + 1} / {items.length} 題 ·{' '}
              {current.prompt.deck === 'set1' ? '第一學期' : '第二學期'}
            </span>
            <span>連擊 {combo} 次</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#FAF6FF] border border-[#E5DBFF] rounded-3xl p-6">
            <CatAvatar cat={activeCat} size={110} mood={catMood} equippedItemId={equippedItemId} />
            <div className="text-center sm:text-left">
              <div className="text-sm font-bold text-[#734AD6]">
                {current.prompt.kind === 'synonym' ? '找出「近義詞」（意思相近）' : '找出「反義詞」（意思相反）'}
              </div>
              <div className="text-3xl sm:text-4xl font-bold text-[#3D2B2E] tracking-widest mt-1.5">
                {current.prompt.word}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 mt-6">
            {current.choices.map((c) => {
              const isChosen = picked === c;
              const isAnswer = c === current.prompt.answer;
              let cls = 'bg-white border-[#F4DFD0] text-[#3D2B2E] hover:border-[#8A63E8] shadow-[0_3px_0_#F4DFD0]';
              if (answered) {
                if (isAnswer) cls = 'bg-[#EAFBF3] border-[#18A87A] text-[#117856]';
                else if (isChosen) cls = 'anim-shake-soft bg-[#FFEBEF] border-[#F25C78] text-[#C83757]';
                else cls = 'bg-[#FAF5F2] border-[#EFE2DA] text-[#A28D90] opacity-70';
              }
              return (
                <button
                  key={c}
                  disabled={answered}
                  onClick={() => choose(c)}
                  className={`px-4 py-4 rounded-2xl border-2 text-lg sm:text-xl font-bold tracking-wider transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {c}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#FFF8F3] border border-[#F4DFD0] p-4">
              <span className={`font-bold ${isRight ? 'text-[#117856]' : 'text-[#C83757]'}`}>
                {isRight
                  ? `答對啦！「${current.prompt.word}」${current.prompt.kind === 'synonym' ? '的近義詞是' : '的反義詞是'}「${current.prompt.answer}」。`
                  : `正確答案是「${current.prompt.answer}」喔！`}
              </span>
              <button
                onClick={next}
                className="btn-bouncy inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#8A63E8] text-white font-bold shadow-[0_3px_0_#5D37B8] cursor-pointer"
              >
                {index + 1 >= items.length ? '領取獎勵' : '下一題'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
