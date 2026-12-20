import React, { useCallback, useEffect, useState } from 'react';
import { Lightbulb, Volume2, ArrowRight, RotateCcw, Coins, Sparkles } from 'lucide-react';
import type { BlankQuestion, CatSpecies, Idiom, IdiomDeck, SpecialItem } from '../types';
import { IDIOM_BY_ID, getIdiomsByDeck, getQuestionsByDeck } from '../data/idioms';
import { rollRandomItem } from '../data/items';
import { CatAvatar } from './CatAvatar';
import { playCorrect, playFanfare, playMeow, playWrong, speakChinese } from '../utils/sounds';

interface BlankQuizGameProps {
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
    mode: 'blanks';
  }) => void;
  onMistake: (idiomId: string, source: 'blanks', sentence?: string) => void;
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

interface QuizItem {
  question: BlankQuestion;
  answer: Idiom;
  choices: Idiom[];
}

export const BlankQuizGame: React.FC<BlankQuizGameProps> = ({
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
  const [questionCount, setQuestionCount] = useState<6 | 8 | 10>(8);
  const [items, setItems] = useState<QuizItem[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showPinyin, setShowPinyin] = useState(false);

  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [catMood, setCatMood] = useState<'idle' | 'happy' | 'oops'>('idle');
  const [summary, setSummary] = useState<{
    coins: number;
    item?: SpecialItem;
    isPerfect: boolean;
    correctTotal: number;
  } | null>(null);

  const startQuiz = useCallback(
    (count: 6 | 8 | 10 = questionCount) => {
      const qPool = shuffle(getQuestionsByDeck(deck));
      const allDeckIdioms = getIdiomsByDeck(deck);
      const pickedQuestions = qPool.slice(0, Math.min(count, qPool.length));

      const built: QuizItem[] = pickedQuestions.map((q) => {
        const answer = IDIOM_BY_ID[q.idiomId];
        const distractors = shuffle(
          allDeckIdioms.filter((i) => i.id !== answer.id)
        ).slice(0, 3);
        return {
          question: q,
          answer,
          choices: shuffle([answer, ...distractors]),
        };
      });

      setItems(built);
      setIndex(0);
      setSelectedId(null);
      setShowHint(false);
      setCorrectIds([]);
      setWrongCount(0);
      setCombo(0);
      setMaxCombo(0);
      setCatMood('idle');
      setSummary(null);
    },
    [deck, questionCount]
  );

  useEffect(() => {
    startQuiz(questionCount);
  }, [deck, questionCount, startQuiz]);

  const current = items[index];
  const isAnswered = selectedId !== null;
  const isCorrect = isAnswered && selectedId === current?.answer.id;

  const handleChoose = (choice: Idiom) => {
    if (!current || isAnswered) return;
    setSelectedId(choice.id);

    if (choice.id === current.answer.id) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectIds((prev) => Array.from(new Set([...prev, current.answer.id])));
      setCatMood('happy');
      playCorrect(soundEnabled, nextCombo);
    } else {
      setCombo(0);
      setWrongCount((w) => w + 1);
      setCatMood('oops');
      playWrong(soundEnabled);
      onMistake(current.answer.id, 'blanks', current.question.sentence);
    }
  };

  const handleNext = () => {
    if (!current) return;
    if (index + 1 >= items.length) {
      const correctTotal = items.length - wrongCount;
      const isPerfect = wrongCount === 0;
      const coinsEarned = correctTotal * 4 + Math.min(maxCombo, 6) + (isPerfect ? 10 : 0);
      const itemDropped = rollRandomItem(isPerfect);
      playFanfare(soundEnabled);
      setCatMood('happy');
      setSummary({ coins: coinsEarned, item: itemDropped, isPerfect, correctTotal });
      onRoundComplete({
        correctIds,
        coinsEarned,
        itemDropped,
        bestCombo: maxCombo,
        isPerfect,
        mode: 'blanks',
      });
    } else {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setShowHint(false);
      setCatMood('idle');
    }
  };

  if (!current && !summary) return null;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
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
          <div className="flex items-center gap-1 p-1 bg-[#FFF4EC] rounded-2xl">
            {([6, 8, 10] as const).map((n) => (
              <button
                key={n}
                onClick={() => setQuestionCount(n)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  questionCount === n
                    ? 'bg-white text-[#D6405D] shadow-sm'
                    : 'text-[#7B6165] hover:text-[#3D2B2E]'
                }`}
              >
                {n} 題
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPinyin((v) => !v)}
            className={`px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
              showPinyin
                ? 'bg-[#EEF5FF] text-[#2D67C8] border-[#C9DDFF]'
                : 'bg-white text-[#7B6165] border-[#F4DFD0]'
            }`}
          >
            {showPinyin ? '隱藏拼音' : '顯示拼音'}
          </button>
          <button
            onClick={() => startQuiz(questionCount)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-bold bg-[#FFF4EC] text-[#7B6165] hover:bg-[#FFE6D8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            重新開始
          </button>
        </div>
      </div>

      {summary ? (
        <div className="anim-card-pop bg-white rounded-[32px] border border-[#F4DFD0] p-8 text-center shadow-sm bg-paw-dots">
          <div className="flex justify-center mb-3">
            <CatAvatar cat={activeCat} size={140} mood="happy" equippedItemId={equippedItemId} />
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#3D2B2E]">
            {summary.isPerfect ? '滿分填充小狀元！' : '完成情境填充大挑戰！'}
          </h3>
          <p className="text-sm text-[#7B6165] mt-1 tabular-nums">
            答對 {summary.correctTotal} / {items.length} 題 · 最高連擊 {maxCombo} 次
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2.5 bg-[#FFF7DF] border border-[#FFE099] rounded-2xl px-5 py-3">
              <Coins className="w-6 h-6 text-[#F5A623]" />
              <div className="text-left">
                <div className="text-xs font-bold text-[#A57114]">獲得金幣</div>
                <div className="text-xl font-display font-bold text-[#C66F00] tabular-nums">
                  +{summary.coins}
                </div>
              </div>
            </div>
            {summary.item && (
              <div
                className="flex items-center gap-2.5 border border-[#F4DFD0] rounded-2xl px-5 py-3"
                style={{ backgroundColor: summary.item.color }}
              >
                <span className="text-2xl">{summary.item.icon}</span>
                <div className="text-left">
                  <div className="text-xs font-bold text-[#7B6165]">獲得特別道具</div>
                  <div className="text-base font-bold text-[#3D2B2E]">{summary.item.nameZh}</div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => startQuiz(questionCount)}
              className="btn-bouncy inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white font-bold shadow-[0_4px_0_#C73652] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              再挑戰一次
            </button>
            <button
              onClick={onBack}
              className="btn-bouncy px-6 py-3 rounded-2xl bg-[#FFF4EC] hover:bg-[#FFE6D8] text-[#3D2B2E] font-bold cursor-pointer"
            >
              返回遊戲大廳
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Main question card */}
          <div className="lg:col-span-8 bg-white rounded-[32px] border border-[#F4DFD0] p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#9A7F83] mb-3 tabular-nums">
                <span>
                  第 {index + 1} / {items.length} 題 ·{' '}
                  {current.question.deck === 'set1' ? '第一學期' : '第二學期'}「{current.question.sourceSet}」
                </span>
                <span>連擊 {combo} 次</span>
              </div>
              <div className="h-2.5 bg-[#FFF1E8] rounded-full overflow-hidden mb-6">
                <div
                  className="h-full bg-gradient-to-r from-[#4D88F7] to-[#18A87A] rounded-full transition-all duration-300"
                  style={{ width: `${((index + (isAnswered ? 1 : 0)) / items.length) * 100}%` }}
                />
              </div>

              {/* Sentence display */}
              <div className="bg-[#FFF9F4] border border-[#F4DFD0] rounded-3xl p-6 sm:p-7">
                <p className="text-xl sm:text-2xl font-bold text-[#3D2B2E] leading-relaxed tracking-wide">
                  {current.question.sentence.split('＿＿＿').map((part, i, arr) => (
                    <React.Fragment key={i}>
                      {part}
                      {i < arr.length - 1 && (
                        <span
                          className={`inline-block mx-1.5 px-4 py-0.5 rounded-xl border-b-4 align-baseline ${
                            isAnswered
                              ? isCorrect
                                ? 'bg-[#E5F9EE] border-[#18A87A] text-[#117856]'
                                : 'bg-[#FFEBEF] border-[#F25C78] text-[#C83757]'
                              : 'bg-white border-[#F5A623] text-[#C66F00]'
                          }`}
                        >
                          {isAnswered ? current.answer.word : '＿＿＿＿'}
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakChinese(current.question.sentence.replace('＿＿＿', isAnswered ? current.answer.word : '什麼'), voiceLang)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#F4DFD0] text-xs font-bold text-[#7B6165] hover:text-[#F25C78] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    朗讀句子
                  </button>
                  {!isAnswered && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowHint(true);
                        playMeow(soundEnabled, activeCat.meowPitch);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF7DF] border border-[#FFE099] text-xs font-bold text-[#B86E00] cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      貓咪提示
                    </button>
                  )}
                </div>

                {showHint && !isAnswered && (
                  <p className="mt-3 text-sm font-bold text-[#A57114] bg-[#FFF4D1] rounded-2xl px-4 py-2.5">
                    提示：這個成語的意思是「{current.answer.shortMeaning}」
                    {current.answer.synonyms.length > 0 && `（近義：${current.answer.synonyms[0]}）`}
                  </p>
                )}
              </div>

              {/* 4 Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6">
                {current.choices.map((choice) => {
                  const chosen = selectedId === choice.id;
                  const rightAnswer = choice.id === current.answer.id;

                  let style =
                    'bg-white border-[#F4DFD0] text-[#3D2B2E] hover:border-[#F25C78] hover:bg-[#FFF8FA] shadow-[0_3px_0_#F4DFD0]';
                  if (isAnswered) {
                    if (rightAnswer) {
                      style = 'bg-[#EAFBF3] border-[#18A87A] text-[#117856] shadow-[0_3px_0_#7FDAB8]';
                    } else if (chosen && !rightAnswer) {
                      style = 'anim-shake-soft bg-[#FFEBEF] border-[#F25C78] text-[#C83757]';
                    } else {
                      style = 'bg-[#FAF5F2] border-[#EFE2DA] text-[#A28D90] opacity-70';
                    }
                  }

                  return (
                    <button
                      key={choice.id}
                      disabled={isAnswered}
                      onClick={() => handleChoose(choice)}
                      className={`px-5 py-4 rounded-2xl border-2 text-center transition-all cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <div className="text-xl font-bold tracking-widest">{choice.word}</div>
                      {showPinyin && (
                        <div className="text-xs font-medium opacity-80 mt-0.5">{choice.pinyin}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instant Explanation + Next */}
            {isAnswered && (
              <div className={`anim-card-pop mt-6 rounded-3xl p-5 border ${
                isCorrect ? 'bg-[#EAFBF3] border-[#B6EAD4]' : 'bg-[#FFF3F5] border-[#FBCBD4]'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className={`text-base font-bold ${isCorrect ? 'text-[#117856]' : 'text-[#C83757]'}`}>
                      {isCorrect ? '答啱啦！加 4 金幣！' : `唔緊要！正確答案係「${current.answer.word}」`}
                    </div>
                    <p className="text-sm text-[#4F3B3E] leading-relaxed">
                      {current.answer.meaning}
                      {current.answer.tip ? ` ${current.answer.tip}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={handleNext}
                    className="btn-bouncy inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white font-bold shadow-[0_4px_0_#C73652] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {index + 1 >= items.length ? '睇成績領獎' : '下一題'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right companion cat panel */}
          <div className="lg:col-span-4 bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm flex flex-col items-center justify-center text-center bg-paw-dots">
            <CatAvatar
              cat={activeCat}
              size={156}
              mood={catMood}
              equippedItemId={equippedItemId}
              interactive
              onClick={() => {
                playMeow(soundEnabled, activeCat.meowPitch);
                setCatMood('happy');
                window.setTimeout(() => setCatMood('idle'), 600);
              }}
            />
            <div className="mt-3 text-lg font-bold text-[#3D2B2E]">{activeCat.nameZh}</div>
            <div className="text-xs font-bold text-[#9A7F83]">{activeCat.nameEn}</div>
            <p className="mt-3 text-sm font-bold text-[#6B4F53] bg-[#FFF4EC] rounded-2xl px-4 py-3 leading-relaxed">
              {!isAnswered
                ? showHint
                  ? '睇睇提示，你一定搵到正確成語！'
                  : '喵～細心讀完句中嘅提示詞再揀答案！'
                : isCorrect
                  ? `太勁喇！${activeCat.favoritePhrase}`
                  : '記住呢個成語嘅意思，下次一定答啱！'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
