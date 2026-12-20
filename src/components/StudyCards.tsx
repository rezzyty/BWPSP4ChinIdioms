import React, { useMemo, useState } from 'react';
import { Volume2, RotateCw, CheckCircle2, Sparkles } from 'lucide-react';
import type { IdiomDeck } from '../types';
import { getIdiomsByDeck } from '../data/idioms';
import { playCardFlip, speakChinese } from '../utils/sounds';

interface StudyCardsProps {
  deck: IdiomDeck;
  onChangeDeck: (deck: IdiomDeck) => void;
  idiomMastery: Record<string, number>;
  soundEnabled: boolean;
  voiceLang: 'zh-HK' | 'zh-CN';
  onToggleVoiceLang: () => void;
}

export const StudyCards: React.FC<StudyCardsProps> = ({
  deck,
  onChangeDeck,
  idiomMastery,
  soundEnabled,
  voiceLang,
  onToggleVoiceLang,
}) => {
  const [search, setSearch] = useState('');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  const list = useMemo(() => {
    const base = getIdiomsByDeck(deck);
    const q = search.trim();
    if (!q) return base;
    return base.filter(
      (i) =>
        i.word.includes(q) ||
        i.meaning.includes(q) ||
        i.synonyms.some((s) => s.includes(q)) ||
        i.antonyms.some((a) => a.includes(q))
    );
  }, [deck, search]);

  const masteredCount = useMemo(
    () => list.filter((i) => (idiomMastery[i.id] || 0) >= 1).length,
    [list, idiomMastery]
  );

  const toggleFlip = (id: string) => {
    playCardFlip(soundEnabled);
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & filter controls */}
      <div className="bg-white rounded-[28px] border border-[#F4DFD0] p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#3D2B2E]">小四成語温習卡</h2>
          <p className="text-sm text-[#7B6165] mt-1 tabular-nums">
            共 {list.length} 個重點成語 · 已答對掌握 {masteredCount} 個 · 點撃卡片翻轉睇解釋及例句
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-[#FFF4EC] rounded-2xl">
            {([
              { id: 'set1', label: '第一學期（15）' },
              { id: 'set2', label: '第二學期（19）' },
              { id: 'all', label: '全部（34）' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => onChangeDeck(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  deck === tab.id ? 'bg-white text-[#D6405D] shadow-sm' : 'text-[#7B6165]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋成語或解釋…"
            className="px-4 py-2 rounded-2xl border border-[#F4DFD0] bg-[#FFFBF8] text-sm text-[#3D2B2E] placeholder:text-[#B49A9E] focus:outline-none focus:ring-2 focus:ring-[#F25C78]/30 w-44"
          />

          <button
            onClick={onToggleVoiceLang}
            className="px-3 py-2 rounded-2xl border border-[#F4DFD0] bg-[#EEF5FF] text-[#2D67C8] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            讀音：{voiceLang === 'zh-HK' ? '廣東話' : '普通話'}
          </button>
        </div>
      </div>

      {/* Flip Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((idiom) => {
          const isFlipped = !!flippedIds[idiom.id];
          const hits = idiomMastery[idiom.id] || 0;
          const isMastered = hits >= 1;

          return (
            <div key={idiom.id} className="perspective-1000 h-64">
              <div
                onClick={() => toggleFlip(idiom.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') toggleFlip(idiom.id);
                }}
                className={`relative w-full h-full transform-style-3d transition-transform duration-500 cursor-pointer ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* FRONT */}
                <div className="backface-hidden absolute inset-0 bg-white rounded-[28px] border border-[#F4DFD0] p-6 flex flex-col justify-between shadow-sm hover:border-[#F6A6B5] transition-colors">
                  <div className="flex items-center justify-between text-xs font-bold text-[#9A7F83]">
                    <span>{idiom.deck === 'set1' ? '第一學期（15）' : '第二學期（19）'}</span>
                    {isMastered ? (
                      <span className="inline-flex items-center gap-1 text-[#18A87A] tabular-nums">
                        <CheckCircle2 className="w-4 h-4" />
                        答對 {hits} 次
                      </span>
                    ) : (
                      <span>未練習</span>
                    )}
                  </div>

                  <div className="text-center">
                    <div className="text-3xl font-bold text-[#3D2B2E] tracking-widest">
                      {idiom.word}
                    </div>
                    <div className="text-sm font-medium text-[#9A7F83] mt-1.5">
                      {idiom.pinyin}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(idiom.word, voiceLang);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF4EC] text-[#D6405D] text-xs font-bold hover:bg-[#FFE3D5] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      朗讀
                    </button>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B49A9E]">
                      <RotateCw className="w-3.5 h-3.5" />
                      翻面睇解釋
                    </span>
                  </div>
                </div>

                {/* BACK */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 bg-[#FFFBF6] rounded-[28px] border-2 border-[#F5D3C0] p-5 flex flex-col justify-between shadow-sm overflow-y-auto">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-base text-[#D6405D]">{idiom.word}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakChinese(idiom.example, voiceLang);
                        }}
                        className="p-1.5 rounded-lg bg-white border border-[#F4DFD0] text-[#7B6165] hover:text-[#F25C78] cursor-pointer"
                        aria-label="朗讀例句"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-medium text-[#3D2B2E] leading-relaxed">
                      {idiom.meaning}
                    </p>
                    {(idiom.synonyms.length > 0 || idiom.antonyms.length > 0) && (
                      <div className="mt-2 text-xs text-[#7B6165] space-y-0.5">
                        {idiom.synonyms.length > 0 && (
                          <div>近義：{idiom.synonyms.join('、')}</div>
                        )}
                        {idiom.antonyms.length > 0 && (
                          <div>反義：{idiom.antonyms.join('、')}</div>
                        )}
                      </div>
                    )}
                    {idiom.tip && (
                      <div className="mt-2 text-xs font-bold text-[#B86E00] bg-[#FFF4D6] rounded-xl px-2.5 py-1 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {idiom.tip}
                      </div>
                    )}
                  </div>
                  <p className="mt-2 pt-2 border-t border-[#F4DFD0] text-xs text-[#5E464A] leading-relaxed">
                    例句：{idiom.example}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
