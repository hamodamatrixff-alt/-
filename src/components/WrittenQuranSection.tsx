/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Book,
  BookOpen,
  ZoomIn,
  ZoomOut,
  Bookmark,
  Sparkles,
  RefreshCw,
  BookMarked,
  Layers,
  Check,
  ChevronRight,
  ChevronLeft,
  Grid,
  Search,
  BookOpenCheck,
  Sunset,
  Eye,
  Settings
} from 'lucide-react';
import { writtenSurahs } from '../data/quranWritten';
import { surahs as allSurahsList } from '../data/surahs';
import { motion, AnimatePresence } from 'motion/react';

interface ApiVerse {
  number: number;
  numberInSurah: number;
  text: string;
}

// Convert standard Arabic numerals to Eastern Arabic calligraphic numerals (e.g. 126 -> ١٢٦)
const toArabicDigits = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

// Maps Surah ID to its corresponding Juz Name
const getSurahJuzName = (id: number): string => {
  if (id === 1) return 'الجُزْءُ الأَوَّلُ';
  if (id === 2) return 'الجُزْءُ الأَوَّلُ / الثَّانِي';
  if (id === 3) return 'الجُزْءُ الثَّالِثُ';
  if (id === 4) return 'الجُزْءُ الرَّابِعُ / الخَامِسُ';
  if (id === 5) return 'الجُزْءُ السَّادِسُ';
  if (id === 6) return 'الجُزْءُ السَّابِعُ';
  if (id === 7) return 'الجُزْءُ الثَّامِنُ';
  if (id === 8) return 'الجُزْءُ التَّاسِعُ';
  if (id === 9) return 'الجُزْءُ العَاشِرُ';
  if (id >= 10 && id <= 11) return 'الجُزْءُ الحَادِي عَشَرَ';
  if (id >= 12 && id <= 14) return 'الجُزْءُ الثَّانِي عَشَرَ';
  if (id >= 15 && id <= 16) return 'الجُزْءُ الثَّالِثَ عَشَرَ';
  if (id === 17) return 'الجُزْءُ الخَامِسَ عَشَرَ';
  if (id === 18) return 'الجُزْءُ الخَامِسَ عَشَرَ';
  if (id === 19) return 'الجُزْءُ السَّادِسَ عَشَرَ';
  if (id === 20) return 'الجُزْءُ السَّادِسَ عَشَرَ'; // Match screenshot of Surah Ta-Ha!
  if (id >= 21 && id <= 22) return 'الجُزْءُ السَّابِعَ عَشَرَ';
  if (id >= 23 && id <= 25) return 'الجُزْءُ الثَّامِنَ عَشَرَ';
  if (id >= 26 && id <= 27) return 'الجُزْءُ التَّاسِعَ عَشَرَ';
  if (id >= 28 && id <= 30) return 'الجُزْءُ العِشْرُونَ';
  if (id >= 31 && id <= 34) return 'الجُزْءُ الحَادِي وَالعِشْرُونَ';
  if (id >= 35 && id <= 37) return 'الجُزْءُ الثَّانِي وَالعِشْرُونَ';
  if (id >= 38 && id <= 40) return 'الجُزْءُ الثَّالِثُ وَالعِشْرُونَ';
  if (id >= 41 && id <= 45) return 'الجُزْءُ الرَّابِعُ وَالعِشْرُونَ';
  if (id >= 46 && id <= 50) return 'الجُزْءُ الخَامِسُ وَالعِشْرُونَ';
  if (id >= 51 && id <= 57) return 'الجُزْءُ السَّابِعُ وَالعِشْرُونَ';
  if (id >= 58 && id <= 66) return 'الجُزْءُ الثَّامِنُ وَالعِشْرُونَ';
  if (id >= 67 && id <= 77) return 'الجُزْءُ التَّاسِعُ وَالعِشْرُونَ (تَبَارَكَ)';
  return 'الجُزْءُ الثَّلَاثُونَ (عَمَّ)';
};

// Simulated Page Number exactly aligned with Quranic distribution
const getSurahPageNumberStr = (id: number): string => {
  if (id === 1) return '١';
  if (id === 20) return '٣٢١'; // Match screenshot page exactly
  if (id === 67) return '٥٦٢';
  if (id === 114) return '٦٠٤';
  const calculated = Math.floor(2 + (id * 5.2));
  return toArabicDigits(calculated);
};

export default function WrittenQuranSection({ initialTafsirMode = false }: { initialTafsirMode?: boolean }) {
  const [selectedSurahId, setSelectedSurahId] = useState<number>(20); // Default to Surah Ta-ha (20) which has gorgeous calligraphy
  const [narration, setNarration] = useState<'hafs' | 'warsh'>('hafs');
  const [fontSize, setFontSize] = useState<number>(26); // Default classical readable layout size
  const [highlightDifferences, setHighlightDifferences] = useState<boolean>(true);
  
  // Custom viewing style matching user screenshot: Classic Ivory Paper vs Modern Dark Slate
  const [mushafViewMode, setMushafViewMode] = useState<'classical' | 'modern'>('classical');
  
  // Layout format state: 'mushaf' represents the authentic page sheet grid, 'modern_cards' represents modern vertical callouts
  const [quranLayoutMode, setQuranLayoutMode] = useState<'mushaf' | 'modern_cards'>(() => {
    return (localStorage.getItem('quran_layout_mode') as 'mushaf' | 'modern_cards') || 'mushaf';
  });

  const [isSelectorOpen, setIsSelectorOpen] = useState<boolean>(false);
  const [surahSearchText, setSurahSearchText] = useState<string>('');

  // Dynamic API states
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Memory-cached fetched verses to prevent redundant calls
  const [apiCacheHafs, setApiCacheHafs] = useState<Record<number, ApiVerse[]>>({});
  const [apiCacheWarsh, setApiCacheWarsh] = useState<Record<number, ApiVerse[]>>({});
  const [apiCacheTafsir, setApiCacheTafsir] = useState<Record<number, string[]>>({}); // verseId -> tafsir string

  // Bookmark / Current read saver state
  const [savedBookmark, setSavedBookmark] = useState<{ surahId: number; verseId?: number } | null>(() => {
    const saved = localStorage.getItem('noor_quran_bookmark');
    return saved ? JSON.parse(saved) : null;
  });

  // Selected verse for Tafsir/Details modal panel
  const [activeVerseIndex, setActiveVerseIndex] = useState<number | null>(null);
  const [isTafsirMode, setIsTafsirMode] = useState<boolean>(initialTafsirMode);

  // Sync initialTafsirMode if it changes
  useEffect(() => {
    setIsTafsirMode(initialTafsirMode);
  }, [initialTafsirMode]);

  // Sync quranLayoutMode to localStorage
  useEffect(() => {
    localStorage.setItem('quran_layout_mode', quranLayoutMode);
  }, [quranLayoutMode]);

  // Read local premium comparisons if selected, else fetch from Alquran API
  const localSurah = writtenSurahs.find(s => s.id === selectedSurahId);

  // Trigger loading & API calls whenever selectedSurahId or narration changes
  useEffect(() => {
    if (localSurah) {
      // Local surah exists (1, 67, 112, 113, 114) — no network request required
      setLoading(false);
      setErrorMessage(null);
      setActiveVerseIndex(null);
      return;
    }

    const fetchSurahFromApi = async () => {
      setLoading(true);
      setErrorMessage(null);
      setActiveVerseIndex(null);

      try {
        const cacheH = apiCacheHafs[selectedSurahId];
        const cacheW = apiCacheWarsh[selectedSurahId];

        const fetchHafs = !cacheH;
        const fetchWarsh = narration === 'warsh' && !cacheW;

        let hafsData: ApiVerse[] = cacheH || [];
        let warshData: ApiVerse[] = cacheW || [];

        // 1. Fetch Hafs edition on-demand
        if (fetchHafs) {
          const res = await fetch(`https://api.alquran.cloud/v1/surah/${selectedSurahId}/ar.hafs`);
          if (!res.ok) throw new Error('فشل جلب نص المصحف الشريف من الخادم الفلكي.');
          const json = await res.json();
          if (json.code === 200 && json.data?.ayahs) {
            hafsData = json.data.ayahs;
            setApiCacheHafs(prev => ({ ...prev, [selectedSurahId]: json.data.ayahs }));
          } else {
            throw new Error('الاستجابة المحملة غير صالحة.');
          }
        }

        // 2. Fetch Warsh edition on-demand if user requested Warsh
        if (fetchWarsh) {
          try {
            const res = await fetch(`https://api.alquran.cloud/v1/surah/${selectedSurahId}/ar.warsh`);
            if (res.ok) {
              const json = await res.json();
              if (json.code === 200 && json.data?.ayahs) {
                warshData = json.data.ayahs;
                setApiCacheWarsh(prev => ({ ...prev, [selectedSurahId]: json.data.ayahs }));
              }
            }
          } catch (e) {
            console.warn('Warsh fetch failed, using Hafs text fallback:', e);
            warshData = hafsData;
          }
        }

        // 3. Fetch Tafsir (ar.jalalayn or ar.muyassar) for active surah on-demand to display as footnotes
        if (!apiCacheTafsir[selectedSurahId]) {
          try {
            // Using Al-Muyassar Tafsir for modern easy-to-understand arabic
            const res = await fetch(`https://api.alquran.cloud/v1/surah/${selectedSurahId}/ar.muyassar`);
            if (res.ok) {
              const json = await res.json();
              if (json.code === 200 && json.data?.ayahs) {
                const arr = json.data.ayahs.map((v: any) => v.text);
                setApiCacheTafsir(prev => ({ ...prev, [selectedSurahId]: arr }));
              }
            }
          } catch (tError) {
            console.error('Tafsir fetch error:', tError);
          }
        }

      } catch (err: any) {
        setErrorMessage(err.message || 'حدث خطأ أثناء تحميل السورة. يرجى التحقق من اتصالك بالإنترنت والتحميل مجدداً.');
      } finally {
        setLoading(false);
      }
    };

    fetchSurahFromApi();
  }, [selectedSurahId, narration]);

  const increaseFont = () => setFontSize(prev => Math.min(prev + 2, 42));
  const decreaseFont = () => setFontSize(prev => Math.max(prev - 2, 18));

  const handleSaveBookmark = () => {
    const b = { surahId: selectedSurahId };
    localStorage.setItem('noor_quran_bookmark', JSON.stringify(b));
    setSavedBookmark(b);
  };

  const handleLoadBookmark = () => {
    if (savedBookmark) {
      setSelectedSurahId(savedBookmark.surahId);
    }
  };

  // Flip Surah for very simplified user-friendly navigation (Next / Previous buttons)
  const handlePrevSurah = () => {
    if (selectedSurahId > 1) {
      setSelectedSurahId(selectedSurahId - 1);
    }
  };

  const handleNextSurah = () => {
    if (selectedSurahId < 114) {
      setSelectedSurahId(selectedSurahId + 1);
    }
  };

  // Build list of verses to display
  const getRenderVerses = () => {
    if (localSurah) {
      // Offline mode
      return localSurah.verses.map(v => ({
        id: v.id,
        text: narration === 'hafs' ? v.hafs : v.warsh,
        isDiff: v.isDiff,
        explanation: v.diffExplanation || null
      }));
    }

    // Dynamic API mode
    const hafsList = apiCacheHafs[selectedSurahId] || [];
    const warshList = apiCacheWarsh[selectedSurahId] || [];

    return hafsList.map((hVerse, idx) => {
      const wVerse = warshList[idx];
      const hasWarshText = wVerse && wVerse.text;
      
      const isDiff = hasWarshText && hVerse.text !== wVerse.text;
      const textToDisplay = (narration === 'warsh' && hasWarshText) ? wVerse.text : hVerse.text;

      // Tafsir reference if available
      const localTafsirArr = apiCacheTafsir[selectedSurahId];
      const explanation = localTafsirArr && localTafsirArr[idx] 
        ? `التفسير الميسر للآية: ${localTafsirArr[idx]}` 
        : null;

      return {
        id: hVerse.numberInSurah,
        text: textToDisplay,
        isDiff: isDiff,
        explanation: explanation
      };
    });
  };

  const versesToRender = getRenderVerses();

  // Selected single helper information values
  const currentSurahMeta = allSurahsList.find(s => s.id === selectedSurahId) || allSurahsList[0];

  // Filter surahs for custom searchable picker
  const filteredSurahs = allSurahsList.filter(s => 
    s.name.includes(surahSearchText) || 
    s.englishName.toLowerCase().includes(surahSearchText.toLowerCase()) ||
    s.id.toString() === surahSearchText
  );

  return (
    <div className="space-y-6 font-sans">
      
      {/* Top Configuration Toolbar - Beautiful Cream Ivory tint option with simplified controls */}
      <div className="bg-stone-900/60 rounded-2xl border border-emerald-500/10 p-4 flex flex-col md:flex-row gap-4 justify-between items-center text-right">
        
        {/* Navigation Selector Trigger Button (Matches "Easy Menu/List" goal) */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-center">
          
          <button
            onClick={() => setIsSelectorOpen(!isSelectorOpen)}
            className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 select-none active:scale-95 transition-all shadow-md"
          >
            <Grid className="w-4.5 h-4.5" />
            <span>اختر سورة من الفهرس الميسر</span>
          </button>

          {/* Quick Step Nav Buttons */}
          <div className="flex bg-stone-950/80 p-1.5 rounded-xl border border-stone-850">
            <button
              onClick={handlePrevSurah}
              disabled={selectedSurahId === 1}
              className="p-1 px-3.5 text-xs font-bold text-stone-300 disabled:opacity-30 disabled:pointer-events-none hover:text-white transition-all flex items-center gap-1"
              title="السورة السابقة"
            >
              <span>السابق</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            
            <span className="w-[1px] bg-stone-800 self-stretch my-1" />

            <button
              onClick={handleNextSurah}
              disabled={selectedSurahId === 114}
              className="p-1 px-3.5 text-xs font-bold text-stone-300 disabled:opacity-30 disabled:pointer-events-none hover:text-white transition-all flex items-center gap-1"
              title="السورة التالية"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>التالي</span>
            </button>
          </div>

        </div>

        {/* Color and Font Style Config Toggles */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-center">

          {/* Aesthetic Layout Chooser: Classic Page vs Modern Vertical card */}
          <div className="flex bg-stone-950/85 p-1 rounded-xl border border-stone-800">
            <button
              onClick={() => setQuranLayoutMode('mushaf')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                quranLayoutMode === 'mushaf'
                  ? 'bg-amber-100 text-stone-950 font-extrabold shadow-sm'
                  : 'text-stone-400 hover:text-stone-250'
              }`}
              title="عرض النص كصفحة متكاملة متصلة تماثل المصاحف الورقية الشريفة"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>عرض متصل</span>
            </button>
            <button
              onClick={() => setQuranLayoutMode('modern_cards')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                quranLayoutMode === 'modern_cards'
                  ? 'bg-emerald-500 text-stone-950 font-extrabold shadow-sm'
                  : 'text-stone-400 hover:text-stone-250'
              }`}
              title="عرض كل آية في بطاقة تفاعلية عصرية مريحة للعين"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>آيات منفصلة ✨</span>
            </button>
          </div>
          
          {/* Aesthetic Theme Chooser: Classic Ivory vs Dark Mode */}
          <div className="flex bg-stone-950/85 p-1 rounded-xl border border-stone-800">
            <button
              onClick={() => setMushafViewMode('classical')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                mushafViewMode === 'classical'
                  ? 'bg-amber-100 text-stone-950 font-extrabold shadow-sm'
                  : 'text-stone-400 hover:text-stone-250'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-600/30" />
              ورقي كلاسيكي
            </button>
            <button
              onClick={() => setMushafViewMode('modern')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                mushafViewMode === 'modern'
                  ? 'bg-emerald-500 text-stone-950 font-extrabold shadow-sm'
                  : 'text-stone-400 hover:text-stone-250'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-emerald-500/30" />
              المظهر الغامق
            </button>
          </div>

          {/* Quick-toggle direct Tafsir Mode */}
          <button
            onClick={() => setIsTafsirMode(!isTafsirMode)}
            className={`px-3 py-2 rounded-xl text-xs font-bold font-sans transition-all flex items-center gap-1.5 border ${
              isTafsirMode 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' 
                : 'bg-stone-950/60 text-stone-400 border-stone-850 hover:text-stone-200'
            }`}
            title="تفعيل التفسير الميسر أسفل الصفحة عند لمس الآية"
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>عرض التفسير</span>
          </button>

          {/* Saveload Bookmarks hooks */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleSaveBookmark}
              className="p-2 py-2.5 rounded-xl bg-stone-950/60 border border-stone-850 text-stone-300 hover:text-emerald-400 font-sans text-xs font-semibold hover:border-emerald-500/20 flex items-center gap-1 transition-all active:scale-95"
              title="احفظ السورة المقروءة للرجوع إليها لاحقاً"
            >
              <Bookmark className="w-3.5 h-3.5 text-emerald-400" />
              <span>حفظ علامة مخصصة</span>
            </button>

            {savedBookmark && (
              <button
                onClick={handleLoadBookmark}
                className="p-2 py-2.5 rounded-xl bg-stone-950/60 border border-stone-850 text-amber-400 hover:text-amber-300 font-sans text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 animate-pulse"
                title="عد إلى السورة التي حفظتها مؤخراً"
              >
                <Check className="w-3.5 h-3.5" />
                <span>المحفوظة</span>
              </button>
            )}
          </div>

          {/* Font resizing zoom widget */}
          <div className="flex items-center gap-2 bg-stone-950/80 px-2.5 py-1.5 rounded-xl border border-stone-850">
            <button
              onClick={decreaseFont}
              className="p-1 text-stone-400 hover:text-stone-100 transition-colors"
              title="تصغير خط الكتابة"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-stone-300 font-mono w-8 text-center">{fontSize}px</span>
            <button
              onClick={increaseFont}
              className="p-1 text-stone-400 hover:text-stone-100 transition-colors"
              title="تكبير خط الكتابة"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>

      {/* SEARCH INDEX DRAWER POPUP ("فهرس سور ميسر وسهل") */}
      <AnimatePresence>
        {isSelectorOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-stone-950/90 rounded-2xl border border-emerald-500/20 p-5 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 border-b border-stone-850 pb-3 mb-4">
              <h4 className="text-sm font-extrabold text-amber-300 flex items-center gap-1.5">
                <BookOpenCheck className="w-4 h-4 text-emerald-400" />
                فهرس سور القرآن الكريم كاملًا (١١٤ سورة)
              </h4>
              
              <button
                onClick={() => setIsSelectorOpen(false)}
                className="text-stone-500 hover:text-stone-300 text-xs font-bold"
              >
                إغلاق الفهرس [x]
              </button>
            </div>

            {/* Quick search inside Arabic Index */}
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="ابحث باسم السورة أو رقمها (مثال: طه، ٣٦، الملك)..."
                value={surahSearchText}
                onChange={(e) => setSurahSearchText(e.target.value)}
                className="w-full bg-stone-900 border border-stone-850 rounded-xl px-4 py-3 text-sm text-stone-200 placeholder-stone-500 text-right focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <Search className="w-4 h-4 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2" />
            </div>

            {/* Grid of Surahs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-[250px] overflow-y-auto pr-1">
              {filteredSurahs.map((s) => {
                const isSelected = s.id === selectedSurahId;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedSurahId(s.id);
                      setIsSelectorOpen(false);
                      setSurahSearchText('');
                    }}
                    className={`p-2.5 rounded-lg text-xs font-bold transition-all text-right flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-500 text-black font-extrabold'
                        : 'bg-stone-900 hover:bg-stone-850 text-stone-300 border border-stone-850'
                    }`}
                  >
                    <span className="text-stone-500 font-mono text-[10px]">{s.id}</span>
                    <span className="truncate">سورة {s.name}</span>
                  </button>
                );
              })}
              {filteredSurahs.length === 0 && (
                <div className="col-span-full py-4 text-center text-stone-500 text-xs">
                  لا توجد نتائج مطابقة لبحثك..
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Quran Paper Canvas - Redesigned to look exactly like the classical ivory/beige mushaf paper uploaded! */}
      <div 
        className={`relative rounded-3xl border transition-all shadow-2xl p-6 md:p-12 min-h-[480px] select-text overflow-hidden ${
          mushafViewMode === 'classical'
            ? 'bg-[#fcfbf7] border-[#ebdcb9] text-[#1e2522] gold-glow'
            : 'bg-stone-950/70 border-stone-900 text-stone-100'
        }`}
      >
        {/* Ornate Holy Mushaf margin guidelines/frame */}
        <div 
          className={`absolute inset-4 rounded-[20px] pointer-events-none border ${
            mushafViewMode === 'classical'
              ? 'border-[#dfd0aa]/30 bg-gradient-to-b from-[#f3ead7]/10 via-[#ffffff]/0 to-[#f3ead7]/10'
              : 'border-emerald-500/5'
          }`} 
        />
        
        {/* Subtle decorative gold star details in corners of the frame */}
        {mushafViewMode === 'classical' && (
          <>
            <div className="absolute top-5 right-5 text-[#c1af82]/30 text-xs font-mono select-none">❖</div>
            <div className="absolute top-5 left-5 text-[#c1af82]/30 text-xs font-mono select-none">❖</div>
            <div className="absolute bottom-5 right-5 text-[#c1af82]/30 text-xs font-mono select-none">❖</div>
            <div className="absolute bottom-5 left-5 text-[#c1af82]/30 text-xs font-mono select-none">❖</div>
          </>
        )}

        {/* Loading overlay spinner */}
        {loading ? (
          <div className="absolute inset-0 bg-white/80 dark:bg-stone-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 space-y-4 z-40 rounded-3xl">
            <RefreshCw className="w-10 h-10 text-amber-500 animate-spin" />
            <p className="text-xs font-bold text-stone-700 dark:text-stone-300">
              يرجى الانتظار، جاري تحميل كلام الله كاملاً بالرواية والتشكيل والضبط...
            </p>
            <span className="text-[10px] text-stone-400">مصحف نور القرآن الإلكتروني الموثق</span>
          </div>
        ) : errorMessage ? (
          <div className="absolute inset-0 bg-white/90 dark:bg-stone-950/90 flex flex-col items-center justify-center p-6 text-center space-y-4 z-40 rounded-3xl">
            <Sunset className="w-12 h-12 text-amber-600 animate-pulse" />
            <h4 className="font-bold text-stone-800 dark:text-stone-100">تحميل الآيات الكريمة...</h4>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed max-w-sm">
              {errorMessage}
            </p>
            <button
              onClick={() => setSelectedSurahId(67)}
              className="bg-emerald-500 text-black px-4 py-2 rounded-xl text-xs font-bold active:scale-95 transition-all"
            >
              عرض سورة الملك (النسخة المتاحة أوفلاين)
            </button>
          </div>
        ) : (
          <div className="space-y-8 select-text relative z-10">
            
            {/* 1. Authentic Header Bar - Inspired exactly by the top of page 321 in the user's uploaded image! */}
            <div 
              className={`flex items-center justify-between text-xs font-bold pb-3.5 border-b select-none font-sans px-1 md:px-4 ${
                mushafViewMode === 'classical'
                  ? 'border-[#dfd0aa]/40 text-[#4c5c53]'
                  : 'border-stone-900 text-stone-400'
              }`}
            >
              <div className="text-right">
                {getSurahJuzName(selectedSurahId)}
              </div>
              
              <div 
                className={`text-center font-bold font-mono text-sm border-2 rounded-full px-2 py-0.5 min-w-[32px] ${
                  mushafViewMode === 'classical'
                    ? 'border-[#cfc09f] text-[#33443a] bg-[#f9f8f2]'
                    : 'border-stone-800 text-amber-400'
                }`}
                title="رقم الصفحة المقدر في المصحف الورقي الشريف"
              >
                {getSurahPageNumberStr(selectedSurahId)}
              </div>

              <div className="text-left font-bold">
                {toArabicDigits(selectedSurahId)} • سُورَةُ {currentSurahMeta.name}
              </div>
            </div>

            {/* 2. Holy Basmalah decoration */}
            {selectedSurahId !== 9 && selectedSurahId !== 1 && (
              <div 
                className={`text-center font-quran text-2xl md:text-3xl py-2 font-medium tracking-wide drop-shadow-sm select-none ${
                  mushafViewMode === 'classical' ? 'text-[#1e2e1e]/90' : 'text-amber-100/90'
                }`}
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            )}
            {quranLayoutMode === 'modern_cards' ? (
              <div className="space-y-4 text-right">
                {versesToRender.map((v, index) => {
                  const isSelected = activeVerseIndex === index;
                  const showBorderDiff = v.isDiff && highlightDifferences;

                  return (
                    <div
                      key={index}
                      onClick={() => setActiveVerseIndex(isSelected ? null : index)}
                      className={`p-5 rounded-2xl border transition-all text-right relative overflow-hidden group cursor-pointer ${
                        isSelected
                          ? mushafViewMode === 'classical'
                            ? 'bg-[#eae3cb]/40 border-amber-600 shadow-md ring-1 ring-amber-500/20'
                            : 'bg-[#08291c]/70 border-emerald-500 shadow-lg ring-1 ring-emerald-500/20'
                          : mushafViewMode === 'classical'
                            ? 'bg-stone-100/5 border-[#dfd0aa]/40 hover:bg-[#eae3cb]/20 hover:border-[#dfd0aa]/80'
                            : 'bg-stone-900/40 border-stone-850 hover:bg-stone-900/60 hover:border-emerald-500/10'
                      }`}
                    >
                      {/* Top bar with Verse Number Badge */}
                      <div className="flex items-center justify-between gap-4 border-b border-stone-800/5 dark:border-stone-850/40 pb-2.5 select-none">
                        <span className="text-[10px] font-sans font-extrabold text-stone-400 dark:text-stone-500">
                          الآية {toArabicDigits(v.id)} من {toArabicDigits(versesToRender.length)}
                        </span>

                        <div className="flex items-center gap-2">
                          {v.isDiff && (
                            <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[9px] px-2 py-0.5 rounded border border-amber-500/10 font-bold font-sans">
                              روايتين
                            </span>
                          )}
                          <span 
                            className={`inline-flex items-center justify-center font-mono text-xs font-bold w-6 h-6 rounded-full border ${
                              isSelected 
                                ? 'bg-amber-400 text-black border-amber-600' 
                                : mushafViewMode === 'classical'
                                  ? 'bg-[#eae3cb] text-[#2c3d33] border-[#cfc4a6]/60'
                                  : 'bg-emerald-950/40 text-emerald-400 border-emerald-500/15'
                            }`}
                          >
                            {toArabicDigits(v.id)}
                          </span>
                        </div>
                      </div>

                      {/* Verse Arabic text with Amiri or Scheherazade calligraphy */}
                      <div className="py-4 select-text">
                        <p 
                          className={`font-quran leading-relaxed md:leading-loose text-right ${
                            mushafViewMode === 'classical' ? 'text-[#1d2721]' : 'text-stone-100'
                          }`}
                          style={{ fontSize: `${fontSize}px` }}
                        >
                          {v.text}
                        </p>
                      </div>

                      {/* Interactive Footer & Integrated Tafsir */}
                      <div className="space-y-2 pt-2 border-t border-stone-800/10 dark:border-stone-850/45">
                        {/* Expandable Tafsir content indicator */}
                        <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 font-sans select-none">
                          <span className="italic">
                            {isSelected ? '👇 انقر لإغلاق تفسير الآية' : '👇 انقر على بطاقة الآية لقراءة تفسيرها الفوري'}
                          </span>
                          <span className={`font-bold flex items-center gap-1 ${isSelected ? 'text-amber-600' : 'text-emerald-500'}`}>
                            <BookOpen className="w-3.5 h-3.5" />
                            {isSelected ? 'إخفاء التفسير الكلي' : 'تفسير الآية الميسر'}
                          </span>
                        </div>

                        {isSelected && v.explanation && (
                          <div className={`p-4 rounded-xl text-xs leading-relaxed border transition-all animate-fadeIn ${
                            mushafViewMode === 'classical'
                              ? 'bg-[#fbf9f3] border-amber-200/50 text-[#303d34]'
                              : 'bg-stone-950 border-emerald-500/10 text-stone-300'
                          }`}>
                            <p className="font-extrabold text-stone-800 dark:text-stone-200 mb-1 flex items-center gap-1 font-sans">
                              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              <span>التفسير الميسر للآية:</span>
                            </p>
                            <p className="font-sans text-[11px] leading-relaxed select-text">
                              {v.explanation.replace('التفسير الميسر للآية: ', '')}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div 
                className={`font-quran leading-[2.6] md:leading-[3.3] tracking-wide text-justify md:text-center select-text relative z-10 px-1 md:px-6 transition-all ${
                  mushafViewMode === 'classical' ? 'text-stone-900' : 'text-stone-200'
                }`}
                style={{ fontSize: `${fontSize}px` }}
              >
                
                {/* Optional background lined pattern to resemble classical physical sheet pages from the image */}
                {mushafViewMode === 'classical' && (
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(235,220,185,0.18)_1px,transparent_1px)] bg-[size:100%_4.2rem] pointer-events-none opacity-80" />
                )}

                {versesToRender.map((v, index) => {
                  const isSelected = activeVerseIndex === index;
                  const showBorderDiff = v.isDiff && highlightDifferences;

                  return (
                    <span
                      key={index}
                      className="inline select-text font-quran break-words"
                    >
                      {/* Interactive inline word clip resembling physical mushaf */}
                      <button
                        onClick={() => {
                          setActiveVerseIndex(isSelected ? null : index);
                        }}
                        className={`inline text-right rounded transition-all focus:outline-none px-1 cursor-pointer leading-relaxed ${
                          isSelected 
                            ? 'text-amber-700 bg-amber-500/10 font-bold underline scale-[101%]' 
                            : showBorderDiff 
                              ? 'text-amber-600 border-b-2 border-dashed border-amber-500/40 hover:bg-amber-500/5 font-semibold'
                              : 'hover:text-amber-600 hover:bg-amber-500/5'
                        }`}
                        title={v.isDiff ? "اضغط للتدبر ومقارنة فروق الروايات الكريمة" : "اضغط لعرض التفسير والتدبر للآية"}
                      >
                        {/* Stylized tajweed representation logic */}
                        <span>{v.text}</span>
                      </button>

                      {/* Classic medallion symbol showing Eastern Arabic digits */}
                      <span 
                        onClick={() => setActiveVerseIndex(isSelected ? null : index)}
                        className={`inline-flex items-center justify-center font-mono text-xs font-bold w-7 h-7 rounded-full mx-1.5 align-middle select-none cursor-pointer border hover:scale-105 active:scale-95 transition-all ${
                          isSelected 
                            ? 'bg-amber-400 text-black border-amber-600' 
                            : mushafViewMode === 'classical'
                              ? 'bg-[#eae3cb] text-[#2c3d33] border-[#cfc4a6]/60 shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)]'
                              : 'bg-emerald-950/40 text-emerald-400 border-emerald-500/15'
                        }`}
                        title={`آية رقم ${toArabicDigits(v.id)} - انقر للتفسير الشامل`}
                      >
                        {toArabicDigits(v.id)}
                      </span>
                    </span>
                  );
                })}
              </div>
            )}

          </div>
        )}

      </div>

      {/* Tafsir / Explanation Card for Selected Verse */}
      <AnimatePresence>
        {activeVerseIndex !== null && versesToRender[activeVerseIndex] && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`rounded-2xl p-5 space-y-4 text-right ${
              mushafViewMode === 'classical'
                ? 'bg-[#f7f5eb] border border-[#dfd0aa] text-[#1e2522]'
                : 'bg-stone-950/80 border border-emerald-500/15 text-stone-200'
            }`}
          >
            <div className="flex items-center justify-between border-b pb-2.5 border-stone-800/10 dark:border-stone-850">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                تحليل وتدبر الآية الكريمة (رقم {toArabicDigits(versesToRender[activeVerseIndex].id)})
              </span>
              
              <button
                onClick={() => setActiveVerseIndex(null)}
                className="text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 text-xs font-bold font-sans"
              >
                إغلاق [x]
              </button>
            </div>

            <p className="font-quran text-xl text-center leading-relaxed font-bold">
              {versesToRender[activeVerseIndex].text}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              
              {/* Tafsir */}
              <div className="p-4 bg-white/60 dark:bg-stone-900/40 rounded-xl border border-stone-150 dark:border-stone-850 space-y-1.5">
                <h5 className="text-[11px] font-extrabold flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
                  التفسير والبيان الميسر للآية الكريمة:
                </h5>
                <p className="text-xs leading-relaxed font-sans mt-1">
                  {versesToRender[activeVerseIndex].explanation || "جارٍ جلب تفاسير الجلالين والبيان الميسر لهذه الآية الكريمة للتلاوة والتدبر والمراجعة..."}
                </p>
              </div>

              {/* Narrating distinctions (Hafs vs Warsh) */}
              <div className="p-4 bg-white/60 dark:bg-stone-900/40 rounded-xl border border-stone-150 dark:border-stone-850 space-y-1.5">
                <h5 className="text-[11px] font-extrabold flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-amber-500" />
                  أحكام الأداء الصوتي والفروقات الصوتية بين الروايتين:
                </h5>
                <p className="text-xs leading-relaxed font-sans mt-1">
                  {versesToRender[activeVerseIndex].isDiff 
                    ? `توجد فروقات صوتية أو نحوية مهمة في هذه الآية بين روايتي حفص عن عاصم (مصاحف المشرق) ورواية ورش عن نافع (مصاحف المغرب العربي) تتعلق بنقل الحركات وتسكين الحروف أو إمالة الألف الكبرى.`
                    : "لا توجد فروقات مميزة في رسم الكلمات أو النطق المتواتر لهذه الآية الكريمة بين القُراء؛ تتطابق الحروف تماماً في سائر المصاحف الإسلامية المعتمدة."
                  }
                </p>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Info Footers explaining aspects of Holy Quran */}
      <div className="flex items-start gap-3 bg-stone-900/30 p-4 rounded-xl border border-stone-850 text-xs text-stone-400 font-sans leading-relaxed text-right">
        <BookOpen className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p>
            <strong>مصحف نور القرآن الميسر بالروايات:</strong> تصفح واقرأ سائر سور القرآن الـ 114 بالكامل مع خيارات عرض خطوط ورقية كلاسيكية تماثل تمامًا طبعات مجمع الملك فهد لطباعة المصحف الشريف.
          </p>
          <p className="text-[11px] text-stone-500">
            * يتم الاستعانة بخوادم المصحف السحابية المفتوحة وقواعد بيانات التفاسير الميسرة.
          </p>
        </div>
      </div>

    </div>
  );
}
