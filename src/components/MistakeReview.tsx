import React, { useMemo, useState } from 'react';
import {
  Volume2,
  Check,
  RotateCcw,
  Sparkles,
  Trash2,
  ArrowRight,
  Coins,
  BookOpen,
} from 'lucide-react';
import type { CatSpecies, Idiom, IdiomDeck, MistakeRecord, PracticeType } from '../types';
import { IDIOM_BY_ID, IDIOMS, getQuestionsByDeck } from '../data/idioms';
import { CatAvatar } from './CatAvatar';
import { playCorrect, playFanfare, playMeow, playWrong, speakChinese } from '../utils/sounds';

interface MistakeReviewProps {
  mistakes: Record<string, MistakeRecord>;
  activeCat: CatSpecies;
  soundEnabled: boolean;
  voiceLang: 'zh-HK' | 'zh-CN';
  equippedItemId?: string;
  onResolveMistake: (idiomId: string, awardCoins?: number) => void;
  onClearAllMistakes: (deck: IdiomDeck) => void;
  onGoPlay: (deck: IdiomDeck) => void;
}

const SOURCE_LABEL: Record<PracticeType, string> = {
  matching: '配對遊戲',
  blanks: '情境填充',
  synonyms: '近義反義',
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface RetryQuestion {
  idiom: Idiom;
  sentence: string;
  choices: Idiom[];
}

export const MistakeReview: React.FC<MistakeReviewProps> = ({
  mistakes,
  activeCat,
  soundEnabled,
  voiceLang,
  equippedItemId,
  onResolveMistake,
  onClearAllMistakes,
  onGoPlay,
}) => {
  const [deck, setDeck] = useState<IdiomDeck>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  // Targeted retry quiz state
  const [retryQueue, setRetryQueue] = useState<RetryQuestion[] | null>(null);
  const [retryIndex, setRetryIndex] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [clearedInSession, setClearedInSession] = useState<string[]>([]);
  const [coinsWon, setCoinsWon] = useState(0);
  const [catMood, setCatMood] = useState<'idle' | 'happy' | 'oops'>('idle');
  const [retryFinished, setRetryFinished] = useState(false);

  const allRecords = useMemo(() => {
    return Object.values(mistakes)
      .filter((r) => Boolean(IDIOM_BY_ID[r.idiomId]))
      .sort((a, b) => b.wrongCount - a.wrongCount || b.lastWrongAt - a.lastWrongAt);
  }, [mistakes]);

  const term1Count = useMemo(
    () => allRecords.filter((r) => IDIOM_BY_ID[r.idiomId]?.deck === 'set1').length,
    [allRecords]
  );
  const term2Count = useMemo(
    () => allRecords.filter((r) => IDIOM_BY_ID[r.idiomId]?.deck === 'set2').length,
    [allRecords]
  );

  const filteredRecords = useMemo(() => {
    if (deck === 'all') return allRecords;
    return allRecords.filter((r) => IDIOM_BY_ID[r.idiomId]?.deck === deck);
  }, [allRecords, deck]);

  const startRetryQuiz = () => {
    if (filteredRecords.length === 0) return;
    const pool: RetryQuestion[] = shuffle(filteredRecords).map((rec) => {
      const idiom = IDIOM_BY_ID[rec.idiomId];
      // Prefer the exact sentence she got wrong; otherwise pick a fresh worksheet sentence
      let sentence = rec.lastSentence;
      if (!sentence) {
        const matchedQ = getQuestionsByDeck(idiom.deck).find((q) => q.idiomId === idiom.id);
        sentence = matchedQ ? matchedQ.sentence : idiom.exampleBlank;
      }
      const distractors = shuffle(
        IDIOMS.filter((i) => i.id !== idiom.id && i.deck === idiom.deck)
      ).slice(0, 3);
      return {
        idiom,
        sentence,
        choices: shuffle([idiom, ...distractors]),
      };
    });

    setRetryQueue(pool);
    setRetryIndex(0);
    setPickedId(null);
    setClearedInSession([]);
    setCoinsWon(0);
    setRetryFinished(false);
    setCatMood('idle');
    playMeow(soundEnabled, activeCat.meowPitch);
  };

  const handleChooseRetry = (choice: Idiom) => {
    if (!retryQueue || pickedId !== null) return;
    const current = retryQueue[retryIndex];
    setPickedId(choice.id);

    if (choice.id === current.idiom.id) {
      playCorrect(soundEnabled, clearedInSession.length + 1);
      setCatMood('happy');
      setClearedInSession((prev) => [...prev, current.idiom.id]);
      setCoinsWon((c) => c + 10);
      onResolveMistake(current.idiom.id, 10);
    } else {
      playWrong(soundEnabled);
      setCatMood('oops');
    }
  };

  const handleNextRetry = () => {
    if (!retryQueue) return;
    if (retryIndex + 1 >= retryQueue.length) {
      playFanfare(soundEnabled);
      setCatMood('happy');
      setRetryFinished(true);
    } else {
      setRetryIndex((i) => i + 1);
      setPickedId(null);
      setCatMood('idle');
    }
  };

  const exitRetry = () => {
    setRetryQueue(null);
    setRetryFinished(false);
    setPickedId(null);
    setCatMood('idle');
  };

  // ===== RETRY QUIZ VIEW =====
  if (retryQueue) {
    if (retryFinished) {
      return (
        <div className="anim-card-pop bg-white rounded-[32px] border border-[#F4DFD0] p-8 text-center shadow-sm bg-paw-dots">
          <div className="flex justify-center mb-3">
            <CatAvatar
              cat={activeCat}
              size={140}
              mood="happy"
              equippedItemId={equippedItemId}
            />
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#3D2B2E]">
            錯題重溫完成！
          </h3>
          <p className="text-sm text-[#7B6165] mt-1 tabular-nums">
            今次成功清除 {clearedInSession.length} / {retryQueue.length} 個錯題
          </p>

          <div className="mt-6 flex items-center justify-center gap-4">
            <div className="flex items-center gap-2.5 bg-[#FFF7DF] border border-[#FFE099] rounded-2xl px-5 py-3">
              <Coins className="w-6 h-6 text-[#F5A623]" />
              <div className="text-left">
                <div className="text-xs font-bold text-[#A57114]">重溫獎勵</div>
                <div className="text-xl font-display font-bold text-[#C66F00] tabular-nums">
                  +{coinsWon}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              onClick={exitRetry}
              className="btn-bouncy px-7 py-3 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white font-bold shadow-[0_4px_0_#C73652] cursor-pointer"
            >
              返回錯題本
            </button>
            <button
              onClick={() => onGoPlay(deck)}
              className="btn-bouncy px-6 py-3 rounded-2xl bg-[#FFF4EC] text-[#3D2B2E] font-bold cursor-pointer"
            >
              繼續玩遊戲
            </button>
          </div>
        </div>
      );
    }

    const current = retryQueue[retryIndex];
    const isAnswered = pickedId !== null;
    const isCorrect = isAnswered && pickedId === current.idiom.id;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl border border-[#F4DFD0] px-5 py-3.5 shadow-sm">
          <button
            onClick={exitRetry}
            className="px-3.5 py-2 rounded-2xl text-sm font-bold text-[#7B6165] bg-[#FFF4EC] hover:bg-[#FFE8DB] cursor-pointer"
          >
            ← 返回錯題本
          </button>
          <span className="text-sm font-bold text-[#D6405D] tabular-nums">
            錯題重溫第 {retryIndex + 1} / {retryQueue.length} 題
          </span>
          <span className="text-xs font-bold text-[#18A87A] tabular-nums">
            已清除 {clearedInSession.length} 題
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 bg-white rounded-[32px] border border-[#F4DFD0] p-6 sm:p-8 shadow-sm">
            <div className="text-xs font-bold text-[#9A7F83] mb-3">
              {current.idiom.deck === 'set1' ? '第一學期' : '第二學期'} · 針對性重溫
            </div>

            <div className="bg-[#FFF9F4] border border-[#F4DFD0] rounded-3xl p-6">
              <p className="text-xl sm:text-2xl font-bold text-[#3D2B2E] leading-relaxed">
                {current.sentence.split('＿＿＿').map((part, i, arr) => (
                  <React.Fragment key={i}>
                    {part}
                    {i < arr.length - 1 && (
                      <span
                        className={`inline-block mx-1.5 px-4 py-0.5 rounded-xl border-b-4 ${
                          isAnswered
                            ? isCorrect
                              ? 'bg-[#E5F9EE] border-[#18A87A] text-[#117856]'
                              : 'bg-[#FFEBEF] border-[#F25C78] text-[#C83757]'
                            : 'bg-white border-[#F5A623] text-[#C66F00]'
                        }`}
                      >
                        {isAnswered ? current.idiom.word : '＿＿＿＿'}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </p>

              <p className="mt-3 text-sm text-[#7B6165]">
                提示：{current.idiom.shortMeaning}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6">
              {current.choices.map((c) => {
                const chosen = pickedId === c.id;
                const right = c.id === current.idiom.id;
                let style =
                  'bg-white border-[#F4DFD0] text-[#3D2B2E] hover:border-[#F25C78] shadow-[0_3px_0_#F4DFD0]';
                if (isAnswered) {
                  if (right) style = 'bg-[#EAFBF3] border-[#18A87A] text-[#117856]';
                  else if (chosen) style = 'anim-shake-soft bg-[#FFEBEF] border-[#F25C78] text-[#C83757]';
                  else style = 'bg-[#FAF5F2] border-[#EFE2DA] text-[#A28D90] opacity-70';
                }
                return (
                  <button
                    key={c.id}
                    disabled={isAnswered}
                    onClick={() => handleChooseRetry(c)}
                    className={`px-5 py-4 rounded-2xl border-2 text-xl font-bold tracking-widest transition-all cursor-pointer disabled:cursor-default ${style}`}
                  >
                    {c.word}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                className={`anim-card-pop mt-6 rounded-3xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCorrect ? 'bg-[#EAFBF3] border-[#B6EAD4]' : 'bg-[#FFF3F5] border-[#FBCBD4]'
                }`}
              >
                <div>
                  <div className={`font-bold ${isCorrect ? 'text-[#117856]' : 'text-[#C83757]'}`}>
                    {isCorrect
                      ? '太棒喇！已自動移出錯題本，仲賞你 +10 金幣！'
                      : `唔緊要，記住正確答案係「${current.idiom.word}」！`}
                  </div>
                  <p className="text-sm text-[#4F3B3E] mt-1">
                    {current.idiom.meaning}
                  </p>
                </div>
                <button
                  onClick={handleNextRetry}
                  className="btn-bouncy inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-2xl bg-[#F25C78] text-white font-bold shadow-[0_4px_0_#C73652] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {retryIndex + 1 >= retryQueue.length ? '查看結果' : '下一題'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 bg-white rounded-[32px] border border-[#F4DFD0] p-6 shadow-sm flex flex-col items-center justify-center text-center bg-paw-dots">
            <CatAvatar
              cat={activeCat}
              size={150}
              mood={catMood}
              equippedItemId={equippedItemId}
            />
            <div className="mt-3 text-lg font-bold text-[#3D2B2E]">{activeCat.nameZh}</div>
            <p className="mt-2 text-sm font-bold text-[#6B4F53] bg-[#FFF4EC] rounded-2xl px-4 py-3">
              {!isAnswered
                ? '再試多次，答啱就可以將呢個成語移出錯題本！'
                : isCorrect
                  ? '進步得好快呀！你真係好勤力！'
                  : '繼續加油，下次一定記得！'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ===== MISTAKE NOTEBOOK LIST =====
  return (
    <div className="space-y-6">
      {/* Header panel */}
      <div className="bg-white rounded-[32px] border border-[#F4DFD0] p-6 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#3D2B2E]">錯題重溫專區</h2>
          <p className="text-sm text-[#7B6165] mt-1 tabular-nums">
            自動收集你在配對遊戲、情境填充同近義反義中答錯的成語（目前共 {allRecords.length} 個）
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-[#FFF4EC] rounded-2xl">
            {([
              { id: 'all', label: `全部（${allRecords.length}）` },
              { id: 'set1', label: `第一學期（${term1Count}）` },
              { id: 'set2', label: `第二學期（${term2Count}）` },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setDeck(tab.id);
                  setConfirmClear(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  deck === tab.id ? 'bg-white text-[#D6405D] shadow-sm' : 'text-[#7B6165]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredRecords.length > 0 && (
            <button
              onClick={startRetryQuiz}
              className="btn-bouncy inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#F25C78] hover:bg-[#D6405D] text-white text-sm font-bold shadow-[0_3px_0_#C73652] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              開始重溫測驗
            </button>
          )}
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="bg-white rounded-[32px] border border-[#F4DFD0] p-10 text-center shadow-sm bg-paw-dots">
          <div className="flex justify-center mb-3">
            <CatAvatar
              cat={activeCat}
              size={140}
              mood="happy"
              equippedItemId={equippedItemId}
            />
          </div>
          <h3 className="text-2xl font-bold text-[#3D2B2E]">
            {allRecords.length === 0 ? '太叻啦！目前未有錯題！' : '這個學期暫時無錯題！'}
          </h3>
          <p className="text-sm text-[#7B6165] mt-1.5 max-w-md mx-auto">
            日後你在配對遊戲、情境填充或近義反義練習中答錯任何成語，都會自動收錄喺呢度方便隨時重溫。
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => onGoPlay(deck === 'all' ? 'set1' : deck)}
              className="btn-bouncy inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#F25C78] text-white font-bold shadow-[0_4px_0_#C73652] cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              去玩成語練習
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRecords.map((rec) => {
              const idiom = IDIOM_BY_ID[rec.idiomId];
              if (!idiom) return null;

              return (
                <div
                  key={rec.idiomId}
                  className="bg-white rounded-[28px] border border-[#F4DFD0] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold mb-2">
                      <span className={idiom.deck === 'set1' ? 'text-[#D6405D]' : 'text-[#2D67C8]'}>
                        {idiom.deck === 'set1' ? '第一學期' : '第二學期'} ·{' '}
                        {rec.sources.map((s) => SOURCE_LABEL[s]).join('、')}
                      </span>
                      <span className="text-[#C83757] tabular-nums">
                        答錯 {rec.wrongCount} 次
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-2xl font-bold text-[#3D2B2E] tracking-widest">
                          {idiom.word}
                        </h3>
                        <div className="text-xs font-medium text-[#9A7F83] mt-0.5">
                          {idiom.pinyin}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(idiom.word, voiceLang)}
                        aria-label={`朗讀${idiom.word}`}
                        className="p-2.5 rounded-xl bg-[#FFF4EC] text-[#D6405D] hover:bg-[#FFE3D5] cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm text-[#4F3B3E] leading-relaxed mt-3">
                      {idiom.meaning}
                    </p>

                    {(idiom.synonyms.length > 0 || idiom.antonyms.length > 0) && (
                      <div className="mt-2 text-xs text-[#7B6165] space-x-3">
                        {idiom.synonyms.length > 0 && (
                          <span>近義：{idiom.synonyms.join('、')}</span>
                        )}
                        {idiom.antonyms.length > 0 && (
                          <span>反義：{idiom.antonyms.join('、')}</span>
                        )}
                      </div>
                    )}

                    {idiom.tip && (
                      <p className="mt-2 text-xs font-bold text-[#B86E00] bg-[#FFF4D6] rounded-xl px-3 py-1.5 inline-block">
                        {idiom.tip}
                      </p>
                    )}

                    <div className="mt-3 rounded-2xl bg-[#FFF8F3] border border-[#F4DFD0] px-4 py-2.5 text-xs sm:text-sm text-[#5E464A] leading-relaxed">
                      {rec.lastSentence ? (
                        <>
                          <span className="font-bold text-[#9A7F83]">上次錯題：</span>
                          {rec.lastSentence.replace('＿＿＿', `「${idiom.word}」`)}
                        </>
                      ) : (
                        <>
                          <span className="font-bold text-[#9A7F83]">例句：</span>
                          {idiom.example}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F6ECE6]">
                    <button
                      onClick={() => onResolveMistake(idiom.id, 0)}
                      className="btn-bouncy inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EAFBF3] hover:bg-[#D4F5E5] text-[#117856] text-xs font-bold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      我已學會
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={startRetryQuiz}
              className="btn-bouncy inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FFF7DF] text-[#B86E00] border border-[#FFE099] text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              重考以上全部錯題
            </button>

            {confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#7B6165]">確定清空？</span>
                <button
                  onClick={() => {
                    onClearAllMistakes(deck);
                    setConfirmClear(false);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#F25C78] text-white text-xs font-bold cursor-pointer"
                >
                  確定清空
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-white border border-[#F4DFD0] text-[#7B6165] text-xs font-bold cursor-pointer"
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#9A7F83] hover:text-[#D6405D] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                清空目前篩選錯題
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
