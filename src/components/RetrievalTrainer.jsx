import React, { useState, useEffect, useCallback } from 'react';
import {
  Shuffle,
  ListChecks,
  SquarePlay,
  SkipForward,
  SkipBack,
  CheckCircle2,
  Circle,
  Music2,
  Sparkles,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  generateRetrievalSetlist,
  generateQuietSetlist,
} from '../data/retrievalSongs';
import { speakRetrievalScale, cancelScaleSpeech } from '../utils/scaleSpeech';

const CATEGORY_STYLES = {
  hijaz: {
    badge: 'bg-orange-500/20 text-orange-300 border-orange-500/45',
    cardBorder: 'border-orange-500/35 from-orange-500/[0.08]',
    dot: 'bg-orange-400',
  },
  phrygian: {
    badge: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/45',
    cardBorder: 'border-fuchsia-500/35 from-fuchsia-500/[0.08]',
    dot: 'bg-fuchsia-400',
  },
  major: {
    badge: 'bg-amber-500/20 text-amber-300 border-amber-400/45',
    cardBorder: 'border-amber-500/35 from-amber-500/[0.08]',
    dot: 'bg-amber-400',
  },
  minor: {
    badge: 'bg-sky-500/20 text-sky-300 border-sky-400/45',
    cardBorder: 'border-sky-500/35 from-sky-500/[0.08]',
    dot: 'bg-sky-400',
  },
};

export default function RetrievalTrainer({ saxMode, onSaxModeChange }) {
  // Sub-tab: 'upbeat' (קצבי - 40 songs) | 'quiet' (שקט - 19 songs)
  const [subTab, setSubTab] = useState('upbeat');

  // Fresh random shuffle on every mount / page refresh
  const [hijazPercent, setHijazPercent] = useState(25);
  const [majorPercent, setMajorPercent] = useState(30);
  const [distributionMode, setDistributionMode] = useState('default'); // 'default' | 'weighted'
  const [viewMode, setViewMode] = useState('cue'); // 'cue' | 'list'
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [roundNumber, setRoundNumber] = useState(1);

  const buildForState = useCallback((tab, distMode, hPct, mPct) => {
    if (tab === 'quiet') {
      return generateQuietSetlist({
        majorPercent: mPct,
        distributionMode: distMode === 'default' ? 'all19' : 'weighted',
      });
    }
    return generateRetrievalSetlist({
      hijazPercent: hPct,
      distributionMode: distMode === 'default' ? 'all40' : 'weighted',
    });
  }, []);

  const [setlistData, setSetlistData] = useState(() =>
    generateRetrievalSetlist({ hijazPercent: 25, distributionMode: 'all40' })
  );
  const [checkedIds, setCheckedIds] = useState(() => new Set());
  const [cueIndex, setCueIndex] = useState(0);

  const regenerate = useCallback(
    (
      nextTab = subTab,
      nextDistMode = distributionMode,
      nextH = hijazPercent,
      nextM = majorPercent,
      bumpRound = false
    ) => {
      const next = buildForState(nextTab, nextDistMode, nextH, nextM);
      setSetlistData(next);
      setCheckedIds(new Set());
      setCueIndex(0);
      if (bumpRound) {
        setRoundNumber((r) => r + 1);
      }
    },
    [subTab, distributionMode, hijazPercent, majorPercent, buildForState]
  );

  const handleSwitchSubTab = (nextTab) => {
    if (nextTab === subTab) return;
    cancelScaleSpeech();
    setSubTab(nextTab);
    setDistributionMode('default');
    setRoundNumber(1);
    regenerate(nextTab, 'default', hijazPercent, majorPercent, false);
  };

  const handleSliderChange = (val) => {
    setDistributionMode('weighted');
    if (subTab === 'quiet') {
      setMajorPercent(val);
      regenerate('quiet', 'weighted', hijazPercent, val, false);
    } else {
      setHijazPercent(val);
      regenerate('upbeat', 'weighted', val, majorPercent, false);
    }
  };

  const handleSwitchDistribution = (mode) => {
    setDistributionMode(mode);
    regenerate(subTab, mode, hijazPercent, majorPercent, false);
  };

  const toggleChecked = (id) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const items = setlistData.items;
  const currentCue = items[cueIndex] || items[0];
  const isLastCue = items.length > 0 && cueIndex === items.length - 1;
  const isListComplete = items.length > 0 && checkedIds.size === items.length;

  const handleNextCue = useCallback(() => {
    if (items.length === 0) return;
    if (cueIndex >= items.length - 1) {
      regenerate(subTab, distributionMode, hijazPercent, majorPercent, true);
    } else {
      setCueIndex((idx) => idx + 1);
    }
  }, [items.length, cueIndex, regenerate, subTab, distributionMode, hijazPercent, majorPercent]);

  const handlePrevCue = useCallback(() => {
    if (items.length === 0) return;
    setCueIndex((idx) => (idx > 0 ? idx - 1 : 0));
  }, [items.length]);

  // Automatic spoken song + scale announcement whenever cue card or sax transposition changes
  useEffect(() => {
    if (viewMode === 'cue' && voiceEnabled && currentCue) {
      speakRetrievalScale(currentCue, saxMode);
    }
  }, [viewMode, voiceEnabled, currentCue?.id, saxMode]);

  useEffect(() => {
    return () => cancelScaleSpeech();
  }, []);

  // Spacebar / Arrow shortcuts for fast live cue-card retrieval
  useEffect(() => {
    if (viewMode !== 'cue') return;
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'button') return;
      if (e.code === 'Space' || e.code === 'ArrowLeft') {
        e.preventDefault();
        handleNextCue();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handlePrevCue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, handleNextCue, handlePrevCue]);

  const isQuiet = subTab === 'quiet';
  const activeSliderVal = isQuiet ? majorPercent : hijazPercent;

  return (
    <div className="space-y-5 animate-fade-slide-up">
      {/* Sub-Tab Switcher: קצבי (Upbeat) vs שקט (Slow/Ballads) */}
      <div className="flex items-center justify-center">
        <div
          role="tablist"
          aria-label="סגנון אימון שליפות"
          className="inline-flex p-1 rounded-full bg-slate-900/90 border border-slate-800 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isQuiet}
            onClick={() => handleSwitchSubTab('upbeat')}
            className={`px-5 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              !isQuiet
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_14px_rgba(245,158,11,0.35)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            קצבי (40 שירים)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isQuiet}
            onClick={() => handleSwitchSubTab('quiet')}
            className={`px-5 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              isQuiet
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_14px_rgba(245,158,11,0.35)]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            שקט (19 שירים)
          </button>
        </div>
      </div>

      {/* Distribution Control Banner */}
      <section className="rounded-2xl bg-slate-900/80 border border-amber-500/30 p-4 sm:p-5 backdrop-blur-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-slate-50">
                {distributionMode === 'default'
                  ? isQuiet
                    ? 'כל 19 השירים השקטים (ברירת מחדל — ללא חזרות)'
                    : 'כל 40 השירים הקצביים (ברירת מחדל — ללא חזרות)'
                  : isQuiet
                  ? `אחוז שירי מז'ור באימון: ${majorPercent}%`
                  : `אחוז שירי חיג'אז באימון: ${hijazPercent}%`}
              </h2>
              <span className="text-[11px] font-mono-music px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
                סבב #{roundNumber}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {distributionMode === 'default'
                ? isQuiet
                  ? 'כל 19 השירים הייחודיים מופיעים פעם אחת בלבד בסדר אקראי ועם סולמות חדשים בכל סבב.'
                  : 'כל 40 השירים הייחודיים מופיעים פעם אחת בלבד בסדר אקראי ועם סולמות חדשים בכל סבב.'
                : isQuiet
                ? "במצב מותאם אישית: שירי המז'ור יכולים לחזור בסולמות מז'ור שונים לתרגול ממוקד, בעוד שירי המינור והחיג'אז מופיעים פעם אחת בלבד ללא חזרות."
                : "במצב מותאם אישית: שירי החיג'אז יכולים לחזור בסולמות חיג'אז שונים לתרגול ממוקד, בעוד שאר השירים (מינור, מז'ור ופריג'י) מופיעים פעם אחת בלבד ללא חזרות."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-full bg-slate-950/90 border border-slate-800 gap-0.5">
              <button
                type="button"
                onClick={() => handleSwitchDistribution('default')}
                className={`px-3 py-1 rounded-full text-[11.5px] font-semibold transition-all cursor-pointer ${
                  distributionMode === 'default'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isQuiet ? 'כל 19 השירים (ברירת מחדל)' : 'כל 40 השירים (ברירת מחדל)'}
              </button>
              <button
                type="button"
                onClick={() => handleSwitchDistribution('weighted')}
                className={`px-3 py-1 rounded-full text-[11.5px] font-semibold transition-all cursor-pointer ${
                  distributionMode === 'weighted'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isQuiet ? "לפי אחוז מז'ור" : "לפי אחוז חיג'אז"}
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                regenerate(subTab, distributionMode, hijazPercent, majorPercent, true)
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shadow-[0_0_16px_rgba(245,158,11,0.3)] transition-all cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>ערבב רשימה חדשה</span>
            </button>
          </div>
        </div>

        {/* Native RTL Percentage Slider — visible ONLY in custom percentage mode */}
        <div className="space-y-2">
          {distributionMode === 'weighted' && (
            <div className="flex items-center gap-3" dir="rtl">
              <span className="text-xs font-mono-music text-slate-400 w-9 text-right">0%</span>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={activeSliderVal}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                aria-label={isQuiet ? "אחוז שירי מז'ור באימון" : "אחוז שירי חיג'אז באימון"}
                dir="rtl"
                className="brass-slider flex-1 cursor-pointer"
              />
              <span className="text-xs font-mono-music text-amber-300 font-bold w-11 text-left">
                100%
              </span>
            </div>
          )}

          {/* Live Category Distribution Chips */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/90 text-slate-200 border border-slate-700 font-bold">
                סה&quot;כ בסבב: {items.length} שירים
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 font-semibold">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                מינור: {setlistData.counts.minor || 0}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                מז&apos;ור: {setlistData.counts.major || 0}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/30 font-semibold">
                <span className="w-2 h-2 rounded-full bg-orange-400" />
                חיג&apos;אז: {setlistData.counts.hijaz || 0}
              </span>
              {!isQuiet && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
                  פריג&apos;י: {setlistData.counts.phrygian || 0}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Controls: View Switcher + Voice Toggle + Sax Transposition */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          {/* Dual View Switcher */}
          <div className="inline-flex p-1 rounded-full bg-slate-950/90 border border-slate-800 gap-0.5">
            <button
              type="button"
              onClick={() => setViewMode('cue')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'cue'
                  ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SquarePlay className="w-3.5 h-3.5" />
              <span>תרגול שליפה אחד-אחד</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>תצוגת רשימה מלאה ({items.length})</span>
            </button>
          </div>

          {/* Voice Announcement Toggle + Sax Transposition Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setVoiceEnabled((v) => {
                  if (v) cancelScaleSpeech();
                  return !v;
                });
              }}
              title="הפעל או השתק הקראה קולית של השיר והסולם"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-semibold border transition-all cursor-pointer ${
                voiceEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/20'
                  : 'bg-slate-900/90 border-slate-700/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
              )}
              <span>הקראה קולית</span>
            </button>

            <div className="flex items-center gap-1 text-xs font-semibold text-amber-400/90">
              <Music2 className="w-3.5 h-3.5" />
              <span>טרנספוזיציה:</span>
            </div>
            <div className="inline-flex p-1 rounded-full bg-slate-950/85 border border-slate-800/90 gap-0.5">
              {[
                { value: 'concert', label: 'קונצרט' },
                { value: 'eb', label: 'אלט/בריטון E♭' },
                { value: 'bb', label: 'טנור/סופרן B♭' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSaxModeChange(opt.value)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    saxMode === opt.value
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VIEW 1: Live Cue Card Drill (אחד-אחד) */}
      {viewMode === 'cue' && currentCue && (
        <section
          className={`rounded-3xl border bg-gradient-to-b to-slate-900/90 p-6 sm:p-10 backdrop-blur-sm text-center space-y-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] ${
            CATEGORY_STYLES[currentCue.categoryId].cardBorder
          }`}
        >
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-extrabold border ${
                CATEGORY_STYLES[currentCue.categoryId].badge
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  CATEGORY_STYLES[currentCue.categoryId].dot
                }`}
              />
              {currentCue.categoryLabel}
            </span>

            <span className="font-mono-music text-slate-400 bg-slate-950/70 px-3 py-1 rounded-full border border-slate-800">
              {cueIndex + 1} / {items.length}
            </span>
          </div>

          {/* Stage-Readable Song Name */}
          <div className="py-2 sm:py-4 space-y-4">
            <h3 className="text-3xl sm:text-5xl font-extrabold text-slate-50 tracking-tight leading-tight">
              {currentCue.song}
            </h3>

            {/* Huge Target Scale + Mode Badge */}
            <div className="inline-flex flex-wrap items-center justify-center gap-3 px-6 py-3.5 rounded-2xl bg-slate-950/85 border border-amber-500/40 shadow-[0_0_28px_rgba(245,158,11,0.16)]">
              <span
                dir="ltr"
                className="music-ltr font-mono-music text-4xl sm:text-5xl font-black text-amber-300 tracking-tight"
              >
                {currentCue.scale}
              </span>
              {currentCue.modeTag && (
                <span
                  className={`text-lg sm:text-2xl font-extrabold px-3 py-1 rounded-xl border ${
                    CATEGORY_STYLES[currentCue.categoryId].badge
                  }`}
                >
                  {currentCue.modeTag}
                </span>
              )}
            </div>

            {/* Replay Voice Button & Optional Sax Transposition */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => speakRetrievalScale(currentCue, saxMode)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-bold text-amber-200 transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span>השמע שיר וסולם</span>
              </button>

              {saxMode === 'eb' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-200 font-semibold">
                  <span>אלט / בריטון (E♭) מנגן:</span>
                  <span dir="ltr" className="music-ltr font-mono-music font-extrabold text-amber-100">
                    {currentCue.info.ebWritten}
                  </span>
                </span>
              )}

              {saxMode === 'bb' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-500/35 text-xs text-sky-200 font-semibold">
                  <span>טנור / סופרן (B♭) מנגן:</span>
                  <span dir="ltr" className="music-ltr font-mono-music font-extrabold text-sky-100">
                    {currentCue.info.bbWritten}
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={cueIndex === 0}
              onClick={handlePrevCue}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-default border border-slate-700 text-sm font-bold text-slate-200 transition-all cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
              <span>הקודם</span>
            </button>

            <button
              type="button"
              onClick={handleNextCue}
              className={`inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl active:scale-[0.98] text-base font-extrabold transition-all cursor-pointer ${
                isLastCue
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)]'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.4)]'
              }`}
            >
              {isLastCue ? (
                <>
                  <Shuffle className="w-5 h-5" />
                  <span>סבב חדש עם סולמות חדשים</span>
                </>
              ) : (
                <>
                  <span>הבא</span>
                  <SkipForward className="w-5 h-5" />
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-slate-500">
            טיפ לבמה: לחץ על מקש{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono-music">
              Space
            </kbd>{' '}
            כדי לעבור מיד לשיר הבא (בסיום הסבב יתבצע ערבוב חדש אוטומטית)
          </p>
        </section>
      )}

      {/* VIEW 2: Full Shuffled Setlist (רשימה מלאה) */}
      {viewMode === 'list' && (
        <section className="rounded-2xl bg-slate-900/70 border border-slate-800/85 p-4 sm:p-5 backdrop-blur-sm space-y-4">
          {/* Round Completed Banner */}
          {isListComplete && (
            <div className="rounded-xl bg-emerald-950/55 border border-emerald-500/45 p-4 flex flex-wrap items-center justify-between gap-3 animate-fade-slide-up">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span className="text-sm font-bold text-emerald-200">
                  כל הכבוד! סיימת את כל {items.length} השירים בסבב #{roundNumber}.
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  regenerate(subTab, distributionMode, hijazPercent, majorPercent, true)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>התחל סבב חדש עם סולמות חדשים</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
            <div className="text-xs sm:text-sm font-bold text-slate-200">
              בוצעו{' '}
              <span className="text-emerald-400 font-mono-music">{checkedIds.size}</span>{' '}
              מתוך{' '}
              <span className="text-amber-300 font-mono-music">{items.length}</span> שירים
            </div>

            <div className="flex items-center gap-2">
              {checkedIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIds(new Set())}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>נקה סימונים</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  regenerate(subTab, distributionMode, hijazPercent, majorPercent, true)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-bold text-amber-200 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>ערבב מחדש</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {items.map((item, idx) => {
              const checked = checkedIds.has(item.id);
              const catStyle = CATEGORY_STYLES[item.categoryId];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleChecked(item.id)}
                  className={`w-full text-right flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border transition-all cursor-pointer ${
                    checked
                      ? 'bg-emerald-950/30 border-emerald-500/35 opacity-65'
                      : 'bg-slate-950/70 border-slate-800/90 hover:border-amber-500/45 hover:bg-slate-900/90'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {checked ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600 shrink-0" />
                    )}
                    <span className="text-[11px] font-mono-music text-slate-500 w-5 shrink-0">
                      {idx + 1}.
                    </span>
                    <span
                      className={`text-sm sm:text-base font-bold truncate ${
                        checked ? 'line-through text-slate-400' : 'text-slate-100'
                      }`}
                    >
                      {item.song}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        speakRetrievalScale(item, saxMode);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          speakRetrievalScale(item, saxMode);
                        }
                      }}
                      title="השמע שיר וסולם בקול"
                      aria-label={`השמע שיר וסולם עבור ${item.song}`}
                      className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-amber-500/20 text-slate-400 hover:text-amber-300 border border-slate-700/80 transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </span>
                    {saxMode !== 'concert' && (
                      <span
                        dir="ltr"
                        className="music-ltr hidden sm:inline-block text-[10.5px] font-mono-music px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700"
                        title={saxMode === 'eb' ? 'סקסופון אלט/בריטון' : 'סקסופון טנור/סופרן'}
                      >
                        🎷 {saxMode === 'eb' ? item.info.ebWritten : item.info.bbWritten}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs sm:text-sm font-extrabold ${catStyle.badge}`}
                    >
                      <span dir="ltr" className="music-ltr font-mono-music">
                        {item.scale}
                      </span>
                      {item.modeTag && <span className="text-[11px]">{item.modeTag}</span>}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
