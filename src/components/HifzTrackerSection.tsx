/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Award,
  Sparkles,
  ChevronLeft,
  BookMarked,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { writtenSurahs } from '../data/quranWritten';
import { motion, AnimatePresence } from 'motion/react';

interface HifzPlan {
  surahId: number;
  surahName: string;
  targetVersesCount: number;
  memorizedCount: number;
  dailyTarget: number;
  startedAt: number;
}

interface HifzQuizQuestion {
  id: number;
  prompt: string;
  options: string[];
  correctOption: string;
  surahName: string;
  verseNo: number;
}

export default function HifzTrackerSection() {
  // --- States ---
  const [plans, setPlans] = useState<HifzPlan[]>(() => {
    const saved = localStorage.getItem('quran_m_hifz_plans');
    if (saved) return JSON.parse(saved);
    
    // Default initial plan for Al-Fatiha to populate the screen nicely
    return [{
      surahId: 1,
      surahName: 'الفاتحة',
      targetVersesCount: 7,
      memorizedCount: 4,
      dailyTarget: 2,
      startedAt: Date.now() - 3 * 24 * 60 * 60 * 1000 // 3 days ago
    }];
  });

  const [selectedSurahId, setSelectedSurahId] = useState<number>(1);
  const [dailyTarget, setDailyTarget] = useState<number>(3);
  
  // Quiz states
  const [activeQuizQuestion, setActiveQuizQuestion] = useState<HifzQuizQuestion | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizTotal, setQuizTotal] = useState<number>(0);
  const [quizSelectedAnswer, setQuizSelectedAnswer] = useState<string | null>(null);
  const [quizIsCorrect, setQuizIsCorrect] = useState<boolean | null>(null);

  // Sync plans
  useEffect(() => {
    localStorage.setItem('quran_m_hifz_plans', JSON.stringify(plans));
  }, [plans]);

  // Handle plan creation
  const handleCreatePlan = () => {
    const surah = writtenSurahs.find(s => s.id === selectedSurahId);
    if (!surah) return;

    // Avoid duplicate plans
    if (plans.some(p => p.surahId === selectedSurahId)) {
      alert(`لديك خطة فعالة بالفعل لسورة ${surah.name}`);
      return;
    }

    const newPlan: HifzPlan = {
      surahId: surah.id,
      surahName: surah.name,
      targetVersesCount: surah.verses.length,
      memorizedCount: 0,
      dailyTarget: dailyTarget,
      startedAt: Date.now()
    };

    setPlans(prev => [...prev, newPlan]);
  };

  const handleUpdateProgress = (surahId: number, count: number) => {
    setPlans(prev => prev.map(p => {
      if (p.surahId === surahId) {
        return {
          ...p,
          memorizedCount: Math.min(p.targetVersesCount, Math.max(0, count))
        };
      }
      return p;
    }));
  };

  const handleDeletePlan = (surahId: number) => {
    setPlans(prev => prev.filter(p => p.surahId !== surahId));
  };

  // Generate Hifz interactive test quizzes
  const generateNewQuizQuestion = () => {
    setQuizSelectedAnswer(null);
    setQuizIsCorrect(null);

    // Pick random surah from database that has premium text
    const idx = Math.floor(Math.random() * writtenSurahs.length);
    const surah = writtenSurahs[idx];
    
    // Pick random verse
    const verseIdx = Math.floor(Math.random() * surah.verses.length);
    const verse = surah.verses[verseIdx];
    
    // We will build a prompt: "أكمل الآية..." or ask which word comes next
    const promptText = verse.hafs;
    // Split into words
    const words = promptText.split(' ');
    if (words.length < 3) {
      // Retry
      generateNewQuizQuestion();
      return;
    }

    // Hide the last 2 words as the question
    const answerWordCount = Math.min(2, words.length - 1);
    const hiddenWords = words.slice(words.length - answerWordCount).join(' ');
    const questionText = words.slice(0, words.length - answerWordCount).join(' ') + ' ...';

    // Form some realistic distractor options
    const options = [hiddenWords];
    
    // Grab other random verse endings to mix as distractors
    while (options.length < 3) {
      const randomSurah = writtenSurahs[Math.floor(Math.random() * writtenSurahs.length)];
      const randomVerseIdx = Math.floor(Math.random() * randomSurah.verses.length);
      const randomWords = randomSurah.verses[randomVerseIdx].hafs.split(' ');
      const distractor = randomWords.slice(Math.max(0, randomWords.length - 2)).join(' ');
      
      if (distractor && !options.includes(distractor)) {
        options.push(distractor);
      }
    }

    // Shuffle options
    const shuffledOptions = [...options].sort(() => Math.random() - 0.5);

    setActiveQuizQuestion({
      id: Date.now(),
      prompt: questionText,
      options: shuffledOptions,
      correctOption: hiddenWords,
      surahName: surah.name,
      verseNo: verse.id
    });
  };

  // Launch initial test on loading
  useEffect(() => {
    generateNewQuizQuestion();
  }, []);

  const handleAnswerSubmit = (option: string) => {
    if (quizSelectedAnswer !== null || !activeQuizQuestion) return;

    setQuizSelectedAnswer(option);
    const isCorrect = option === activeQuizQuestion.correctOption;
    setQuizIsCorrect(isCorrect);
    
    setQuizTotal(prev => prev + 1);
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      
      {/* List / Manager Panel (xl:col-span-7) */}
      <div className="xl:col-span-7 bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 space-y-6">
        <div className="flex items-center justify-between border-b border-emerald-500/5 pb-3">
          <h3 className="text-lg font-bold text-stone-100 flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-emerald-400" />
            خطط حفظ مراجعة القرآن الختمية
          </h3>
          <span className="text-xs text-stone-400 font-sans">تثبيت الآيات بانتظام</span>
        </div>

        {/* Plan Creator Form */}
        <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-850 space-y-4">
          <h4 className="text-xs font-bold text-amber-400">إضافة خطة حفظ جديدة:</h4>
          
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="w-full md:w-3/5 space-y-1">
              <label className="text-[10px] text-stone-400 font-sans">اختر سورة لبدء الحفظ:</label>
              <select
                value={selectedSurahId}
                onChange={(e) => setSelectedSurahId(Number(e.target.value))}
                className="w-full bg-stone-900 text-stone-200 rounded-lg border border-stone-800 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
              >
                {writtenSurahs.map(s => (
                  <option key={s.id} value={s.id}>
                    سورة {s.name} ({s.verses.length} آية)
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full md:w-2/5 space-y-1">
              <label className="text-[10px] text-stone-400 font-sans">هدف الحفظ اليومي (آيات):</label>
              <input
                type="number"
                min="1"
                max="20"
                value={dailyTarget}
                onChange={(e) => setDailyTarget(Number(e.target.value))}
                className="w-full bg-stone-900 text-stone-200 rounded-lg border border-stone-800 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            onClick={handleCreatePlan}
            className="w-full bg-emerald-500 hover:bg-emerald-450 text-black font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            إنشاء خطة الحفظ والمتابعة الآن
          </button>
        </div>

        {/* Existing plans list */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-stone-300">خطط الحفظ الحالية ومستشعرات التقدم:</h4>

          {plans.length > 0 ? (
            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
              {plans.map((plan) => {
                const progressPercent = Math.floor((plan.memorizedCount / plan.targetVersesCount) * 100);
                const isPlanFinished = plan.memorizedCount >= plan.targetVersesCount;

                return (
                  <div
                    key={plan.surahId}
                    className="p-4 rounded-xl bg-stone-950/40 border border-stone-900/95 space-y-3 relative overflow-hidden group"
                  >
                    {isPlanFinished && (
                      <div className="absolute top-0 right-0 py-1 px-2.5 bg-amber-400 text-stone-950 text-[10px] font-sans font-black flex items-center gap-1 rounded-bl">
                        <Award className="w-3.5 h-3.5 fill-current" />
                        تم الحفظ بالكامل! هنيئاً لك
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2.5">
                      <div>
                        <h5 className="font-bold text-sm text-stone-100 flex items-center gap-2">
                          <CheckCircle className={`w-4 h-4 ${isPlanFinished ? 'text-amber-400' : 'text-emerald-550'}`} />
                          سورة {plan.surahName}
                        </h5>
                        <span className="text-[10px] text-stone-500 font-sans block mt-1">
                          الهدف اليومي: {plan.dailyTarget} آيات • البداية: {new Date(plan.startedAt).toLocaleDateString('ar-SA')}
                        </span>
                      </div>

                      <button
                        onClick={() => handleDeletePlan(plan.surahId)}
                        className="text-stone-550 hover:text-rose-450 text-[10px] bg-stone-900 hover:bg-stone-850 px-2.5 py-1 rounded-lg border border-stone-800 transition-colors"
                      >
                        حذف الخطة
                      </button>
                    </div>

                    {/* Verse counter controller tracker */}
                    <div className="flex flex-col md:flex-row items-center gap-3 pt-1">
                      <div className="w-full md:w-3/5 space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-stone-400">
                          <span>آيات تم ترويتها وحفظها:</span>
                          <span className="font-mono font-bold text-emerald-400">
                            {plan.memorizedCount} / {plan.targetVersesCount} آية
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max={plan.targetVersesCount}
                          value={plan.memorizedCount}
                          onChange={(e) => handleUpdateProgress(plan.surahId, Number(e.target.value))}
                          className="w-full h-1 accent-emerald-500 bg-stone-900 rounded-lg cursor-pointer"
                        />
                      </div>

                      <div className="w-full md:w-2/5 flex items-center gap-1.5 justify-end mt-1 md:mt-0 font-sans">
                        <button
                          onClick={() => handleUpdateProgress(plan.surahId, plan.memorizedCount - 1)}
                          disabled={plan.memorizedCount === 0}
                          className="px-2 py-1 bg-stone-900 border border-stone-800 rounded text-stone-400 disabled:opacity-30 text-xs"
                        >
                          -١ أية
                        </button>
                        <button
                          onClick={() => handleUpdateProgress(plan.surahId, plan.memorizedCount + 1)}
                          disabled={plan.memorizedCount === plan.targetVersesCount}
                          className="px-2 py-1 bg-stone-900 border border-stone-800 rounded text-stone-300 disabled:opacity-30 text-xs font-bold"
                        >
                          +١ أية
                        </button>
                        <div className="bg-[#0b1311] px-2 py-1 rounded text-xs text-amber-300 font-bold border border-emerald-500/10 min-w-10 text-center font-mono shrink-0">
                          {progressPercent}%
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 text-stone-500 text-xs font-sans border border-dashed border-stone-800 rounded-xl">
              لا توجد خطط حفظ منشأة حالياً. قم باختيار سورة أعلاه لبدء رحلتك.
            </div>
          )}
        </div>
      </div>

      {/* Interactive Quiz / Hifz assessment simulator (xl:col-span-5) */}
      <div className="xl:col-span-5 bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 space-y-5 flex flex-col justify-between">
        
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-500/5 pb-3">
            <h3 className="text-lg font-bold text-stone-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400 animate-pulse" />
              اختبر حفظك للآيات الكريمات
            </h3>
            {quizTotal > 0 && (
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono font-bold px-2 py-0.5 rounded-full">
                النتيجة: {quizScore} / {quizTotal}
              </span>
            )}
          </div>

          <p className="text-xs text-stone-400 leading-relaxed font-sans">
            لتقييم ومتابعة سلامة حفظ آياتك وتثبيتها، قم بقراءة الكلمات والآية المعروضة وأكمل الموضع الناقص بسيناريو الاختيارات المتاحة أدناه.
          </p>

          <AnimatePresence mode="wait">
            {activeQuizQuestion && (
              <div className="bg-stone-950/80 p-5 rounded-2xl border border-stone-850 space-y-4 relative overflow-hidden">
                
                {/* Visual Islamic frame ornament */}
                <div className="absolute top-2 left-2 text-[10px] text-emerald-400 font-sans tracking-wide bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/10">
                  سورة {activeQuizQuestion.surahName} • الآية {activeQuizQuestion.verseNo}
                </div>

                <div className="pt-4 text-center">
                  <span className="text-[10px] text-stone-500 uppercase font-sans tracking-widest block mb-2">أكمل الكلمات الناقصة للآية الكريمة:</span>
                  <p className="text-lg md:text-xl font-bold font-quran text-amber-100/90 leading-relaxed max-w-md mx-auto">
                    « {activeQuizQuestion.prompt} »
                  </p>
                </div>

                {/* Grid Choice list options */}
                <div className="space-y-2.5 pt-2">
                  {activeQuizQuestion.options.map((option, index) => {
                    const isSelected = quizSelectedAnswer === option;
                    const isCorrectOption = option === activeQuizQuestion.correctOption;
                    const showsFeedback = quizSelectedAnswer !== null;

                    let buttonStyles = "bg-stone-900 border-stone-800 text-stone-200 hover:bg-stone-850 hover:border-emerald-500/25";
                    if (showsFeedback) {
                      if (isCorrectOption) {
                        buttonStyles = "bg-emerald-500/15 border-emerald-500 text-emerald-450 font-extrabold";
                      } else if (isSelected) {
                        buttonStyles = "bg-rose-500/15 border-rose-500 text-rose-450";
                      } else {
                        buttonStyles = "bg-stone-900/40 border-stone-850 text-stone-600";
                      }
                    }

                    return (
                      <button
                        key={index}
                        onClick={() => handleAnswerSubmit(option)}
                        disabled={showsFeedback}
                        className={`w-full text-right p-3 rounded-xl border text-sm transition-all focus:outline-none flex justify-between items-center ${buttonStyles}`}
                      >
                        <span className="font-quran leading-tight">{option}</span>
                        {showsFeedback && isCorrectOption && (
                          <span className="text-xs text-emerald-400 font-sans font-bold">إجابة صحيحة ✓</span>
                        )}
                        {showsFeedback && isSelected && !isCorrectOption && (
                          <span className="text-xs text-rose-400 font-sans font-bold font-medium">غير صحيحة ✗</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Score panel inside Quiz layout */}
                {quizSelectedAnswer !== null && (
                  <div className="pt-1.5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs font-sans">
                    <p className={`font-medium ${quizIsCorrect ? 'text-emerald-450' : 'text-amber-450'}`}>
                      {quizIsCorrect ? 'أحسنت تبارك الله حفظك ممتاز وصحيح!' : `تم التسهيل. الصواب هو: "${activeQuizQuestion.correctOption}"`}
                    </p>
                    
                    <button
                      onClick={generateNewQuizQuestion}
                      className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-450 text-black font-bold text-xs transition-colors self-end shrink-0"
                    >
                      سؤال آخر
                    </button>
                  </div>
                )}

              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Action reset testing */}
        <div className="border-t border-stone-850 pt-4 mt-6 flex justify-between items-center">
          <button
            onClick={() => {
              setQuizScore(0);
              setQuizTotal(0);
              generateNewQuizQuestion();
            }}
            className="px-3.5 py-1.5 rounded-xl border border-stone-850 hover:bg-stone-900 text-stone-400 hover:text-stone-300 text-xs font-sans transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            تصفير نتائج الاختبارات
          </button>
          
          <div className="flex items-center gap-1.5 text-[10px] text-stone-500 font-sans">
            <AlertCircle className="w-3.5 h-3.5 text-stone-600" />
            <span>يتم استخراج الأسئلة عشوائياً من الآيات المتوفرة.</span>
          </div>
        </div>

      </div>

    </div>
  );
}
