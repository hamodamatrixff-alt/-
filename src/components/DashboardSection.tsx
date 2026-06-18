/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Music,
  BookOpen,
  BookOpenCheck,
  Compass,
  Sun,
  Sparkles,
  CheckCircle2,
  Bookmark,
  Smartphone,
  Flame,
  Search,
  BookMarked,
  Layers,
  Award
} from 'lucide-react';
import { motion } from 'motion/react';
import DailyAyah from './DailyAyah';

const launcherIconImg = '/src/assets/images/app_launcher_icon_1781794578983.jpg';

interface DashboardSectionProps {
  onNavigate: (tab: 'audible' | 'written' | 'azkar' | 'hifz' | 'prayer') => void;
  onSetTafsirMode: (tafsirOn: boolean) => void;
}

export default function DashboardSection({ onNavigate, onSetTafsirMode }: DashboardSectionProps) {
  
  const handleTafsirClick = () => {
    onSetTafsirMode(true);
    onNavigate('written');
  };

  const handleMasaahifClick = () => {
    onSetTafsirMode(false);
    onNavigate('written');
  };

  return (
    <div className="space-y-8 font-sans">
      
      {/* Top Beautiful Welcome Card - Domes illustration and gold glows */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1a16] via-[#052c22] to-[#041712] p-6 md:p-10 border border-emerald-500/20 shadow-2xl">
        {/* Glowing atmospheric elements */}
        <div className="absolute top-0 left-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-12 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Decorative Islamic Star Pattern SVG inside background */}
        <div className="absolute top-1/2 -translate-y-1/2 left-6 opacity-5 pointer-events-none">
          <svg className="w-56 h-56 text-emerald-400 rotate-12" fill="currentColor" viewBox="0 0 100 100">
            <path d="M50 0 L59 31 L90 22 L72 47 L95 72 L64 68 L50 100 L36 68 L5 72 L28 47 L10 22 L41 31 Z" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-right max-w-xl md:mr-0 mr-auto ml-auto">
            
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-[10px] font-bold text-amber-300 tracking-wider font-mono uppercase bg-amber-950/60 px-2.5 py-1 rounded border border-amber-500/20">
                مبارك عليكم التطبيق المحدّث
              </span>
            </div>

            <h2 className="text-2xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-white via-amber-100 to-emerald-400 tracking-wide font-sans">
              السلام عليكم ورحمة الله
            </h2>
            
            <p className="text-stone-300 text-sm md:text-base leading-relaxed">
              مرحباً بك في تطبيق <span className="text-amber-300 font-extrabold">نور القرآن الكريم</span>، رفيقك اليومي للاستماع، التلاوة، التدبر، وحفظ كتاب الله العزيز بروايات متواترة وواجهة تفاعلية فائقة الجمال واليسر.
            </p>

            <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start pt-2">
              <span className="flex items-center gap-1.5 text-xs text-stone-300 bg-stone-900/80 px-3 py-1.5 rounded-xl border border-stone-850">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                خالٍ من الإعلانات
              </span>
              <span className="flex items-center gap-1.5 text-xs text-stone-300 bg-stone-900/80 px-3 py-1.5 rounded-xl border border-stone-850">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                يعمل بعد التحميل دون إنترنت
              </span>
              <span className="flex items-center gap-1.5 text-xs text-stone-300 bg-stone-900/80 px-3 py-1.5 rounded-xl border border-stone-850">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                مجاني بالكامل للجميع
              </span>
            </div>

          </div>

          {/* Gorgeous illustration of the glowing launcher icon */}
          <div className="relative group shrink-0">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-full blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative w-28 h-28 md:w-32 md:h-32 rounded-3xl p-1 bg-gradient-to-br from-amber-400 via-emerald-500 to-teal-700 shadow-2xl">
              <img
                src={launcherIconImg}
                alt="Noor Al Quran Icon Preview"
                className="w-full h-full object-cover rounded-[22px]"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

      </div>

      {/* Daily Verse / Remembrance Banner */}
      <DailyAyah />

      {/* Grid of the 6 Navigation Cards (Matches Screenshot!) */}
      <div className="space-y-4">
        <h3 className="text-base font-black text-stone-200 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          تبويبات وتطبيقات نور القرآن الكريم:
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          
          {/* Card 1: القرآن الكريم (المسموع) */}
          <button
            onClick={() => onNavigate('audible')}
            className="group p-5 rounded-2xl border border-emerald-500/10 bg-gradient-to-br from-stone-900/50 via-stone-900/20 to-stone-950 text-right space-y-3 hover:border-emerald-500/30 transition-all hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-950/50 text-emerald-400 border border-emerald-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <Music className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-stone-250 group-hover:text-amber-300 transition-colors text-sm md:text-base">
                القرآن الكريم المسموع
              </h4>
              <p className="text-xs text-stone-450 font-sans leading-relaxed">
                استمع وحمل السور بأصوات أشهر القراء، والمنشدين بجودة عالية جداً مع تصفح مريح.
              </p>
            </div>
          </button>

          {/* Card 2: المصحف المكتوب */}
          <button
            onClick={handleMasaahifClick}
            className="group p-5 rounded-2xl border border-emerald-500/10 bg-gradient-to-br from-stone-900/50 via-stone-900/20 to-stone-950 text-right space-y-3 hover:border-emerald-500/30 transition-all hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-950/50 text-emerald-400 border border-emerald-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-stone-250 group-hover:text-amber-300 transition-colors text-sm md:text-base">
                المصحف الشريف المكتوب
              </h4>
              <p className="text-xs text-stone-450 font-sans leading-relaxed">
                اقرأ جميع سور القرآن الـ 114 بالكامل مع ميزة تلوين المقارنات وحفظ الموضع.
              </p>
            </div>
          </button>

          {/* Card 3: التفسير والتدبر */}
          <button
            onClick={handleTafsirClick}
            className="group p-5 rounded-2xl border border-emerald-500/10 bg-gradient-to-br from-stone-900/50 via-stone-900/20 to-stone-950 text-right space-y-3 hover:border-emerald-500/30 transition-all hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
          >
            <div className="w-12 h-12 rounded-xl bg-orange-950/40 text-orange-400 border border-orange-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <BookMarked className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-stone-250 group-hover:text-amber-300 transition-colors text-sm md:text-base">
                التفسير والتدبر للآيات
              </h4>
              <p className="text-xs text-stone-450 font-sans leading-relaxed">
                تصفح تفسير الجلالين والتفسير الميسر لكل آية بلمسة يد ليتسنى لك فهم وتدبر معانيها.
              </p>
            </div>
          </button>

          {/* Card 4: الأذكار والورد */}
          <button
            onClick={() => onNavigate('azkar')}
            className="group p-5 rounded-2xl border border-emerald-500/10 bg-gradient-to-br from-stone-900/50 via-stone-900/20 to-stone-950 text-right space-y-3 hover:border-emerald-500/30 transition-all hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-950/50 text-amber-400 border border-amber-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <Sun className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-stone-250 group-hover:text-amber-300 transition-colors text-sm md:text-base">
                الأذكار والورد اليومي
              </h4>
              <p className="text-xs text-stone-450 font-sans leading-relaxed">
                حصن المسلم كاملاً، أذكار الصباح والمساء والسبحة الإلكترونية التفاعيلية بمؤثرات صوتية.
              </p>
            </div>
          </button>

          {/* Card 5: أوقات الصلاة */}
          <button
            onClick={() => onNavigate('prayer')}
            className="group p-5 rounded-2xl border border-emerald-500/10 bg-gradient-to-br from-stone-900/50 via-stone-900/20 to-stone-950 text-right space-y-3 hover:border-emerald-500/30 transition-all hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
          >
            <div className="w-12 h-12 rounded-xl bg-teal-950/50 text-teal-450 border border-teal-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <Compass className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-stone-250 group-hover:text-amber-300 transition-colors text-sm md:text-base">
                مواقيت الصلاة والقبلة
              </h4>
              <p className="text-xs text-stone-450 font-sans leading-relaxed">
                حساب فلكي دقيق بالـ GPS لـ 6 مواقيت يومية مع بوصلة حية تفاعلية لتحديد اتجاه القبلة.
              </p>
            </div>
          </button>

          {/* Card 6: خطة الحفظ */}
          <button
            onClick={() => onNavigate('hifz')}
            className="group p-5 rounded-2xl border border-emerald-500/10 bg-gradient-to-br from-stone-900/50 via-stone-900/20 to-stone-950 text-right space-y-3 hover:border-emerald-500/30 transition-all hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-950/40 text-purple-400 border border-purple-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <BookOpenCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-stone-250 group-hover:text-amber-300 transition-colors text-sm md:text-base">
                متابعة وتسميع الحفظ
              </h4>
              <p className="text-xs text-stone-450 font-sans leading-relaxed">
                سجل تقدم الحفظ اليومي الخاص بك، واحسب نسب الإنجاز واقض على النسيان بتذكيرات مستمرة.
              </p>
            </div>
          </button>

        </div>
      </div>

      {/* الورد اليومي (Daily Wird) Card matching mockup */}
      <div className="bg-[#0b1714] rounded-2xl border border-emerald-500/15 p-5 flex flex-col md:flex-row items-center justify-between gap-5 text-right font-sans">
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-amber-300 bg-amber-950/50 border border-amber-500/20 px-2.5 py-0.5 rounded-lg w-fit md:mr-0 mr-auto ml-auto block">
            قرآن اليوم الموصى بتلاوته
          </span>
          <h4 className="text-lg font-black text-stone-100">سورة الملك (الورد اليومي للوقاية والبركة)</h4>
          <p className="text-xs text-stone-400 max-w-lg leading-relaxed">
            قال النبي صلى الله عليه وسلم: « إِنَّ سُورَةً مِنَ الْقُرْآنِ ثَلَاثُونَ آيَةً شَفَعَتْ لِرَجُلٍ حَتَّى غُفِرَ لَهُ، وَهِيَ سُورَةُ تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ » رواه الترمذي.
          </p>
        </div>
        
        <button
          onClick={handleMasaahifClick}
          className="bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold px-6 py-3 rounded-xl transition-all hover:scale-[102%] text-xs flex items-center gap-2 font-bold select-none shrink-0"
        >
          <BookOpen className="w-4 h-4" />
          <span>ابدأ قراءة السورة الآن</span>
        </button>
      </div>

      {/* Why Noor Al Quran benefits section at page footer (Fulfills visual elements on mockup) */}
      <div className="bg-stone-900/30 rounded-2xl border border-stone-850 p-6 space-y-4 font-sans text-right">
        <h3 className="text-center text-sm font-bold tracking-wider text-amber-400 uppercase">
          لماذا تطبيق نور القرآن الكريم؟
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          
          <div className="p-4 bg-stone-950/60 rounded-xl border border-stone-900 flex flex-col items-center text-center space-y-1.5">
            <Smartphone className="w-5 h-5 text-emerald-400" />
            <h5 className="text-[11px] font-extrabold text-stone-200">واجهة سهلة الاستخدام</h5>
            <p className="text-[10px] text-stone-450 leading-relaxed">تصميم حديث ومريح للعين مع ألوان من وحي الهوية الإسلامية الفخمة.</p>
          </div>

          <div className="p-4 bg-stone-950/60 rounded-xl border border-stone-900 flex flex-col items-center text-center space-y-1.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h5 className="text-[11px] font-extrabold text-stone-200">محتوى موثوق ومعتمد</h5>
            <p className="text-[10px] text-stone-450 leading-relaxed">تلاوات مسجلة بروايات متواترة وسور وتفسير مأخوذ من مصادر دقيقة.</p>
          </div>

          <div className="p-4 bg-stone-950/60 rounded-xl border border-stone-900 flex flex-col items-center text-center space-y-1.5">
            <Flame className="w-5 h-5 text-emerald-400" />
            <h5 className="text-[11px] font-extrabold text-stone-200">ميزة القارئ المخصص</h5>
            <p className="text-[10px] text-stone-450 leading-relaxed">أضف أي قارئ محلي أو تلاوات خاصة غير مسجلة عالمياً بمرونة تامة.</p>
          </div>

          <div className="p-4 bg-stone-950/60 rounded-xl border border-stone-900 flex flex-col items-center text-center space-y-1.5">
            <Layers className="w-5 h-5 text-emerald-400" />
            <h5 className="text-[11px] font-extrabold text-stone-200">رواية حفص ورواية ورش</h5>
            <p className="text-[10px] text-stone-450 leading-relaxed">سهل للتلاميذ مقارنة الحروف ونبرات الصوت وأحكام المد بين الروايات.</p>
          </div>

        </div>
      </div>

    </div>
  );
}
