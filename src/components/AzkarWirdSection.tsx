/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Bookmark,
  Plus,
  Minus,
  Check,
  RefreshCw,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  PlusCircle,
  TrendingUp,
  AlertCircle,
  Bell,
  Trophy,
  Award,
  Clock,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Play,
  CheckCircle,
  LucideIcon
} from 'lucide-react';
import { morningAzkar, eveningAzkar, ZikrItem } from '../data/azkar';

// Sound synthesis fallback for complete tap alerts without external files
function playZikrBeep() {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 880; // High frequency pleasant chime
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.35);
  } catch (e) {
    console.log('Oscillator play failed of secure policy:', e);
  }
}

export default function AzkarWirdSection() {
  const [azkarType, setAzkarType] = useState<'morning' | 'evening'>('morning');
  
  // Local state for tracking Zikr tap counts
  const [counts, setCounts] = useState<{ [key: number]: number }>({});
  
  // Left column active sub-tab switching
  const [activeLeftTab, setActiveLeftTab] = useState<'wird' | 'achievements'>('wird');

  // Daily Wird (ورد يومي) trackers
  const [targetPages, setTargetPages] = useState<number>(() => {
    return Number(localStorage.getItem('quran_wird_target_pages') || '5');
  });
  const [readPages, setReadPages] = useState<number>(() => {
    return Number(localStorage.getItem('quran_wird_read_pages') || '2');
  });
  const [wirdNote, setWirdNote] = useState<string>(() => {
    return localStorage.getItem('quran_wird_target_note') || 'سورة البقرة صفحة ٢٤';
  });
  
  const [streakDays, setStreakDays] = useState<number>(() => {
    return Number(localStorage.getItem('quran_wird_streak') || '3');
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Smart Alarms and Reminders state
  const [morningAlarmTime, setMorningAlarmTime] = useState<string>(() => {
    return localStorage.getItem('quran_morning_alarm') || '06:30';
  });
  const [eveningAlarmTime, setEveningAlarmTime] = useState<string>(() => {
    return localStorage.getItem('quran_evening_alarm') || '17:00';
  });
  const [wirdAlarmTime, setWirdAlarmTime] = useState<string>(() => {
    return localStorage.getItem('quran_wird_alarm') || '21:00';
  });
  const [isAlertsEnabled, setIsAlertsEnabled] = useState<boolean>(() => {
    return localStorage.getItem('quran_alerts_enabled') !== 'false';
  });

  // Accumulative Stats for Achievements
  const [totalReadPages, setTotalReadPages] = useState<number>(() => {
    return Number(localStorage.getItem('quran_stats_total_pages') || '28');
  });
  const [totalCompletedAzkar, setTotalCompletedAzkar] = useState<number>(() => {
    return Number(localStorage.getItem('quran_stats_completed_azkar') || '12');
  });

  // Stateful toast alert modal message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync state to localStorage on modification
  useEffect(() => {
    localStorage.setItem('quran_wird_target_pages', String(targetPages));
    localStorage.setItem('quran_wird_read_pages', String(readPages));
    localStorage.setItem('quran_wird_target_note', wirdNote);
    localStorage.setItem('quran_wird_streak', String(streakDays));
    localStorage.setItem('quran_morning_alarm', morningAlarmTime);
    localStorage.setItem('quran_evening_alarm', eveningAlarmTime);
    localStorage.setItem('quran_wird_alarm', wirdAlarmTime);
    localStorage.setItem('quran_alerts_enabled', String(isAlertsEnabled));
    localStorage.setItem('quran_stats_total_pages', String(totalReadPages));
    localStorage.setItem('quran_stats_completed_azkar', String(totalCompletedAzkar));
  }, [targetPages, readPages, wirdNote, streakDays, morningAlarmTime, eveningAlarmTime, wirdAlarmTime, isAlertsEnabled, totalReadPages, totalCompletedAzkar]);

  const currentAzkarList = azkarType === 'morning' ? morningAzkar : eveningAzkar;

  // Custom alert trigger
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    if (soundEnabled) {
      playZikrBeep();
    }
    setTimeout(() => {
      setToastMessage(null);
    }, 5500);
  };

  // Mock-alert previewer
  const handleTestNotification = (type: 'morning' | 'evening' | 'wird') => {
    if (!isAlertsEnabled) {
      triggerToast("⚠️ لم يتم تفعيل منبهات الأذكار! يرجى تشغيل المنبهات الذكية أولاً من لوحة الإعدادات بالأسفل.");
      return;
    }

    let title = "";
    let body = "";
    if (type === 'morning') {
      title = "🌅 منبه أذكار الصباح الذكي";
      body = `تنبيه رباني: حان وقت تحصين يومك المبارك وقراءة أذكار الصباح الطيبة المسجلة لك في تمام الساعة ${morningAlarmTime} ص. نسأل الله لك التوفيق والبركة!`;
    } else if (type === 'evening') {
      title = "🌇 منبه أذكار المساء الذكي";
      body = `تنبيه رباني: اقتربت شمس اليوم على الغروب، حان وقت السكينة وقراءة أذكار المساء المجدولة الساعة ${eveningAlarmTime} م لتحصين منزلك ونفسك.`;
    } else {
      title = "📖 تذكير ورد القرآن اليومي";
      body = `تذكير الورد: هل تلوت آيات من المصحف اليوم؟ سجل صفحات وردك الآن لتثبيت السلسلة المستمرة (المستهدف اليومي: ${targetPages} صفحات، الموعد المفضل: ${wirdAlarmTime}).`;
    }

    triggerToast(`${title}\n${body}`);
  };

  // Handle zikr step tap
  const handleZikrTap = (zikr: ZikrItem) => {
    const currentCount = counts[zikr.id] !== undefined ? counts[zikr.id] : zikr.count;
    if (currentCount > 0) {
      const nextCount = currentCount - 1;
      setCounts(prev => ({
         ...prev,
         [zikr.id]: nextCount
      }));

      if (soundEnabled) {
        playZikrBeep();
      }

      // If finished, increase streak or log completion
      if (nextCount === 0) {
        setTotalCompletedAzkar(total => total + 1);
        if (soundEnabled) {
          // High pitched pleasant double chime
          setTimeout(playZikrBeep, 120);
        }
        triggerToast(`✨ تقبل الله طاعتك وغفر ذنبك! لقد أكملت الذكر المبارك بالكامل: "${zikr.text.substring(0, 30)}..."`);
      }
    }
  };

  // Reset Azkar counters
  const handleResetAzkar = () => {
    setCounts({});
    triggerToast("🔄 تم إعادة ضبط عدادات الأذكار الحالية لمتابعة تصفير تلاوتك.");
  };

  // Wird controllers
  const incrementWird = () => {
    setReadPages(prev => {
      const next = prev + 1;
      setTotalReadPages(total => total + 1);
      
      if (next === targetPages) {
        // Wird Complete celebration!
        setStreakDays(s => s + 1);
        if (soundEnabled) {
          playZikrBeep();
          setTimeout(playZikrBeep, 150);
        }
        triggerToast("🎉 ما شاء الله! هنيئاً لك إتمام الورد القرآني اليومي لهذا اليوم وارتفاع سلسلتك المستمرة!");
      }
      return next;
    });
  };

  const decrementWird = () => {
    setReadPages(prev => Math.max(0, prev - 1));
  };

  const wirdPercent = Math.min(100, Math.floor((readPages / targetPages) * 100));

  // Determine dynamic badges criteria met or unlocked
  const achievements = [
    {
      id: 'badge1',
      title: 'حافظ الورد اليومي',
      desc: 'إتمام الورد القرآني وارتفاع السلسلة المتواصلة لأسبوع على الأقل.',
      icon: Zap,
      color: 'from-amber-500 to-yellow-600',
      unlocked: streakDays >= 7,
      progress: `${Math.min(streakDays, 7)} / 7 أيام`
    },
    {
      id: 'badge2',
      title: 'مسبّح الضحى',
      desc: 'قراءة وإنجاز الأذكار الصباحية والمسائية لحياة مطمئنة.',
      icon: Sun,
      color: 'from-emerald-400 to-teal-600',
      unlocked: totalCompletedAzkar >= 10,
      progress: `${Math.min(totalCompletedAzkar, 10)} / 10 تكرار`
    },
    {
      id: 'badge3',
      title: 'القارئ المثابر',
      desc: 'قراءة وتدبر ما مجموعه 30 صفحة أو أكثر من المصحف الشريف.',
      icon: Bookmark,
      color: 'from-indigo-400 to-purple-600',
      unlocked: totalReadPages >= 30,
      progress: `${totalReadPages} / 30 صفحة`
    },
    {
      id: 'badge4',
      title: 'ذاكر ليله ونهاره',
      desc: 'إنجاز 25 ذكراً متكاملاً من الأذكار المسجلة محلياً في أرشيفات التطبيق.',
      icon: Trophy,
      color: 'from-orange-400 to-red-600',
      unlocked: totalCompletedAzkar >= 25,
      progress: `${totalCompletedAzkar} / 25 ذكراً`
    },
    {
      id: 'badge5',
      title: 'حصن المسلم العظيم',
      desc: 'تثبيت السلسلة مع تشغيل التنبيهات والأذكار الذكية لتحصين النفس.',
      icon: ShieldCheck,
      color: 'from-teal-400 to-emerald-700',
      unlocked: isAlertsEnabled && streakDays >= 3,
      progress: isAlertsEnabled && streakDays >= 3 ? 'مكتسب' : 'يطلب تفعيل التنبيهات وسلسلة 3 أيام'
    }
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      
      {/* Dynamic Floating Toast Alerts mimicking real system notifications */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-96 p-4 bg-[#0a1b15]/95 rounded-2xl border-2 border-emerald-500/40 text-right text-stone-100 shadow-2xl z-50 animate-bounce select-none">
          <div className="flex items-start gap-3 justify-end">
            <div className="flex-1 space-y-1">
              <p className="text-xs font-bold text-emerald-400 font-sans flex items-center justify-end gap-1.5 direction-rtl">
                <span>تنبيه ذكي من نور القرآن</span>
                <Bell className="w-3.5 h-3.5 animate-swing" />
              </p>
              <p className="text-xs leading-relaxed font-semibold whitespace-pre-wrap">
                {toastMessage}
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={() => setToastMessage(null)}
            className="mt-2 text-[10px] text-stone-400 hover:text-white underline block mr-auto font-sans"
          >
            حسناً، إغلاق التنبيه
          </button>
        </div>
      )}

      {/* --- Left Column: Daily Wird tracker OR Achievements Tab (xl:col-span-5) --- */}
      <div className="xl:col-span-5 bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 space-y-5 flex flex-col justify-between">
        
        <div className="space-y-4">
          
          {/* Tabs header inside Left Column to allow switching */}
          <div className="grid grid-cols-2 gap-2 bg-stone-950/80 p-1 rounded-xl border border-stone-850">
            <button
              onClick={() => setActiveLeftTab('wird')}
              className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeLeftTab === 'wird'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-black'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>الورد والمنبه الذكي</span>
            </button>
            
            <button
              onClick={() => setActiveLeftTab('achievements')}
              className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeLeftTab === 'achievements'
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 font-black'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>لوحة الإنجازات والأوسمة</span>
            </button>
          </div>

          {activeLeftTab === 'wird' ? (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-emerald-500/5 pb-2">
                <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
                  <Clock className="w-4.5 h-4.5 text-emerald-400" />
                  متابعة الورد القرآني اليومي
                </h3>
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] px-2 py-0.5 rounded-full font-sans font-bold flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400 animate-pulse" />
                  سلسلتك: {streakDays} أيام
                </span>
              </div>

              <p className="text-xs text-stone-400 leading-relaxed font-sans text-right">
                حافظ على تلاوتك اليومية وثبّت الحافز الإيماني. حدد الورد اليومي بالصفحات لتسجيل قراءاتك فورياً.
              </p>

              {/* Progress Visualizer */}
              <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-850 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-300 font-bold">نسبة إنجاز الورد:</span>
                  <span className="text-sm font-black text-amber-400 font-mono">{wirdPercent}%</span>
                </div>

                <div className="w-full bg-stone-900 h-3 rounded-full overflow-hidden border border-stone-850 p-0.5">
                  <div 
                    style={{ width: `${wirdPercent}%` }}
                    className="h-full bg-gradient-to-r from-emerald-550 via-emerald-400 to-amber-400 rounded-full transition-all duration-500 ease-out"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <span className="text-[10px] text-stone-450 block font-sans">المستهدف اليومي:</span>
                    <div className="flex items-center gap-2 justify-end">
                      <button 
                        onClick={() => setTargetPages(Math.max(1, targetPages - 1))}
                        className="p-1 rounded bg-stone-900 hover:bg-stone-800 text-stone-400 border border-stone-800 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-black font-mono text-stone-100 px-1.5">{targetPages} ص</span>
                      <button 
                        onClick={() => setTargetPages(targetPages + 1)}
                        className="p-1 rounded bg-stone-900 hover:bg-stone-800 text-stone-400 border border-stone-800 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-stone-450 block font-sans">ما قرأته اليوم:</span>
                    <div className="flex items-center gap-2 justify-end">
                      <button 
                        onClick={decrementWird}
                        className="p-1 rounded bg-stone-900 hover:bg-stone-800 text-stone-400 border border-stone-800 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-black font-mono text-stone-100 px-1.5">{readPages} ص</span>
                      <button 
                        onClick={incrementWird}
                        className="p-1 rounded bg-stone-900 hover:bg-stone-800 text-stone-400 border border-stone-800 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Note input of last read */}
              <div className="space-y-1">
                <label className="text-[10px] text-stone-400 font-sans block">تذكر آخر موضع قرأته في المصحف:</label>
                <input
                  type="text"
                  value={wirdNote}
                  onChange={(e) => setWirdNote(e.target.value)}
                  placeholder="مثال: سورة البقرة صفحة ٢٤"
                  className="w-full bg-stone-950/80 border border-stone-850 rounded-xl px-3 py-2 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:border-emerald-500 font-sans font-bold"
                />
              </div>

              {/* Smart Reminder Scheduler Panel */}
              <div className="bg-[#05130f]/60 p-3.5 rounded-xl border border-emerald-950/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isAlertsEnabled ? 'bg-emerald-400' : 'bg-stone-600'}`}></span>
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${isAlertsEnabled ? 'bg-emerald-500' : 'bg-stone-550'}`}></span>
                    </span>
                    <span className="text-[11px] font-extrabold text-stone-300">منبهات الورد والأذكار الذكية</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAlertsEnabled(!isAlertsEnabled)}
                    className={`text-[10px] font-black px-2.5 py-1 rounded transition-colors cursor-pointer ${
                      isAlertsEnabled ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-stone-900 text-stone-500 border border-stone-800'
                    }`}
                  >
                    {isAlertsEnabled ? 'مفعّلة مسبقاً 🛎️' : 'مغلقة'}
                  </button>
                </div>

                <div className="space-y-2 text-right">
                  <p className="text-[10px] text-stone-450 leading-relaxed font-sans">
                    اضبط أوقات المنبهات المفضلة لك، وسنقوم بتذكيرك برفق في نفس الموعد:
                  </p>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-stone-950/90 p-1.5 rounded-lg border border-stone-850 text-center space-y-0.5">
                      <span className="text-[9px] text-amber-400 font-bold block">منبه الصباح:</span>
                      <input 
                        type="time" 
                        value={morningAlarmTime} 
                        onChange={(e) => setMorningAlarmTime(e.target.value)} 
                        className="bg-transparent text-xs font-mono font-bold text-center text-stone-300 outline-none w-full cursor-pointer"
                      />
                      <button 
                        onClick={() => handleTestNotification('morning')}
                        className="text-[8px] bg-amber-950/40 text-amber-400 px-1 py-0.5 rounded border border-amber-500/10 hover:bg-amber-950/80 cursor-pointer block w-full mt-1"
                      >
                        اختبر التنبيه
                      </button>
                    </div>

                    <div className="bg-stone-950/90 p-1.5 rounded-lg border border-stone-850 text-center space-y-0.5">
                      <span className="text-[9px] text-indigo-400 font-bold block">منبه المساء:</span>
                      <input 
                        type="time" 
                        value={eveningAlarmTime} 
                        onChange={(e) => setEveningAlarmTime(e.target.value)} 
                        className="bg-transparent text-xs font-mono font-bold text-center text-stone-300 outline-none w-full cursor-pointer"
                      />
                      <button 
                        onClick={() => handleTestNotification('evening')}
                        className="text-[8px] bg-indigo-950/40 text-indigo-400 px-1 py-0.5 rounded border border-indigo-500/10 hover:bg-indigo-950/80 cursor-pointer block w-full mt-1"
                      >
                        اختبر التنبيه
                      </button>
                    </div>

                    <div className="bg-stone-950/90 p-1.5 rounded-lg border border-stone-850 text-center space-y-0.5">
                      <span className="text-[9px] text-emerald-400 font-bold block">تذكير الورد:</span>
                      <input 
                        type="time" 
                        value={wirdAlarmTime} 
                        onChange={(e) => setWirdAlarmTime(e.target.value)} 
                        className="bg-transparent text-xs font-mono font-bold text-center text-stone-300 outline-none w-full cursor-pointer"
                      />
                      <button 
                        onClick={() => handleTestNotification('wird')}
                        className="text-[8px] bg-emerald-950/40 text-emerald-400 px-1 py-0.5 rounded border border-emerald-500/10 hover:bg-emerald-950/80 cursor-pointer block w-full mt-1"
                      >
                        اختبر التنبيه
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-amber-500/5 pb-2">
                <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
                  <Trophy className="w-4.5 h-4.5 text-amber-400" />
                  أوسمة ونشاطك الإيماني
                </h3>
                <span className="text-[10px] text-stone-400 font-sans font-bold block">
                  تحديث فوري
                </span>
              </div>

              {/* Accumulative Stats Blocks */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-stone-950/60 p-3 rounded-xl border border-stone-850 text-center">
                  <span className="text-[10px] text-stone-450 font-bold font-sans block">إجمالي الصفحات المقروءة:</span>
                  <span className="text-lg font-black text-emerald-400 font-mono block mt-1">{totalReadPages}</span>
                  <span className="text-[8px] text-stone-500 block">صفحة في الورد</span>
                </div>
                
                <div className="bg-stone-950/60 p-3 rounded-xl border border-stone-850 text-center">
                  <span className="text-[10px] text-stone-450 font-bold font-sans block">إجمالي تسبحات الأذكار:</span>
                  <span className="text-lg font-black text-amber-400 font-mono block mt-1">{totalCompletedAzkar}</span>
                  <span className="text-[8px] text-stone-500 block">أوراد مكتملة</span>
                </div>
              </div>

              {/* Achievements Scrollable badges */}
              <div className="space-y-2 max-h-[290px] overflow-y-auto pr-0.5">
                {achievements.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <div 
                      key={item.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-right group relative overflow-hidden transition-all ${
                        item.unlocked 
                          ? 'bg-[#081a14]/60 border-emerald-500/35 hover:bg-[#07241b]/70' 
                          : 'bg-stone-900/10 border-stone-850 opacity-55'
                      }`}
                    >
                      {/* Left Side: Unlocked Stamp */}
                      <div className="shrink-0">
                        {item.unlocked ? (
                          <div className="flex flex-col items-center">
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-black px-2 py-0.5 rounded-full font-sans uppercase">
                              مكتسب ✨
                            </span>
                            <span className="text-[8px] text-stone-500 mt-1 font-mono">{item.progress}</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <span className="bg-stone-950/60 text-stone-500 border border-stone-850 text-[9px] font-bold px-2 py-0.5 rounded-full font-sans">
                              قيد الإجراء
                            </span>
                            <span className="text-[8px] text-stone-500 mt-1 font-mono">{item.progress}</span>
                          </div>
                        )}
                      </div>

                      {/* Right Side: badge identity */}
                      <div className="flex-1 min-w-0 pr-1 space-y-0.5">
                        <h4 className={`text-xs font-extrabold ${item.unlocked ? 'text-emerald-300' : 'text-stone-400'}`}>
                          {item.title}
                        </h4>
                        <p className="text-[9px] text-stone-400 leading-relaxed font-sans line-clamp-2">
                          {item.desc}
                        </p>
                      </div>

                      {/* Badge Icon circular logo */}
                      <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${item.color} text-white flex items-center justify-center shrink-0`}>
                        <IconComponent className="w-4 h-4" />
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          )}

        </div>

        {/* Reset / Complete indicator */}
        <div className="border-t border-stone-850 pt-4 mt-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setReadPages(0);
                triggerToast("🔄 تم تصفير قراءة الورد لليوم الحالي للبدء بورد جديد.");
              }}
              className="px-3.5 py-1.5 rounded-xl border border-stone-850 hover:bg-stone-900 text-stone-400 hover:text-stone-300 text-xs font-sans transition-colors cursor-pointer"
            >
              البدء غداً في ورد جديد
            </button>
            
            {wirdPercent >= 100 && (
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5 font-sans bg-emerald-950/30 px-3 py-1 rounded-lg border border-emerald-500/10">
                <Check className="w-4 h-4" />
                تم إتمام ورد اليوم بنجاح هنيئاً لك!
              </span>
            )}
          </div>
        </div>

      </div>

      {/* --- Right Column: Interactive Azkar list and counter pad (xl:col-span-7) --- */}
      <div className="xl:col-span-7 bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 space-y-4">
        
        {/* Azkar navigation tabs header */}

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-500/5 pb-3">
          
          <div className="flex bg-stone-950/80 p-1 rounded-xl border border-stone-850">
            <button
              onClick={() => setAzkarType('morning')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                azkarType === 'morning'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                  : 'text-stone-400 hover:text-stone-200 border border-transparent'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              أذكار الصباح
            </button>
            <button
              onClick={() => setAzkarType('evening')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                azkarType === 'evening'
                  ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
                  : 'text-stone-400 hover:text-stone-200 border border-transparent'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              أذكار المساء
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Audio chime toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-lg border transition-all ${
                soundEnabled
                  ? 'bg-stone-950/80 border-emerald-500/10 text-emerald-400'
                  : 'bg-stone-950/80 border-stone-850 text-stone-500'
              }`}
              title={soundEnabled ? 'كتم صوت النقرات' : 'تفعيل نغمة النقرات والأذكار'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Reset */}
            <button
              onClick={handleResetAzkar}
              className="p-2 rounded-lg bg-stone-950/80 border border-stone-850 hover:border-stone-800 text-stone-400 hover:text-stone-200 transition-colors active:scale-95 flex items-center gap-1 text-xs"
              title="إعادة ضبط العدادات"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تصفير</span>
            </button>
          </div>

        </div>

        {/* Scrollable List of Zikrs */}
        <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
          {currentAzkarList.map((zikr) => {
            const currentCount = counts[zikr.id] !== undefined ? counts[zikr.id] : zikr.count;
            const isCompleted = currentCount <= 0;

            return (
              <div
                key={zikr.id}
                className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row gap-4 items-center justify-between group relative overflow-hidden ${
                  isCompleted
                    ? 'bg-emerald-950/5 border-emerald-500/10 opacity-60'
                    : 'bg-stone-900/15 border-stone-800/80 hover:border-emerald-500/10 hover:bg-stone-900/30'
                }`}
              >
                {/* Visual complete shine overlay */}
                {isCompleted && (
                  <div className="absolute top-0 right-0 p-1 bg-emerald-500/20 text-emerald-450 border-r border-b border-emerald-500/10 rounded-bl text-[9px] font-sans font-bold flex items-center gap-0.5">
                    <Check className="w-2.5 h-2.5" />
                    تم الإكمال
                  </div>
                )}

                {/* Left (Content text) */}
                <div className="text-right flex-1 space-y-2 min-w-0 pr-1 select-text">
                  <p className="font-quran leading-relaxed text-sm md:text-base text-stone-200 group-hover:text-stone-50 font-medium">
                    {zikr.text}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-stone-500 font-sans pt-1">
                    <span className="bg-stone-950/50 px-2 py-0.5 rounded border border-stone-850 text-stone-400">
                      المصدر: {zikr.source}
                    </span>
                    <span className="italic text-stone-450 line-clamp-1 max-w-sm">
                      {zikr.reward}
                    </span>
                  </div>
                </div>

                {/* Right (Click Counter button target) */}
                <button
                  onClick={() => handleZikrTap(zikr)}
                  disabled={isCompleted}
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl shrink-0 flex flex-col items-center justify-center p-1.5 transition-all outline-none border ${
                    isCompleted
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      : 'bg-stone-950/90 hover:bg-emerald-950/30 border-emerald-500/15 hover:border-emerald-500 text-amber-400 hover:text-emerald-400 active:scale-95 shadow-lg group-hover:scale-[102%]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-7 h-7 text-emerald-400" />
                  ) : (
                    <>
                      <span className="text-lg md:text-2xl font-black font-mono leading-none">
                        {currentCount}
                      </span>
                      <span className="text-[9px] font-sans text-stone-500 mt-1 font-bold group-hover:text-emerald-300">
                        اضغط هنا
                      </span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 bg-stone-950/30 p-3 rounded-xl border border-stone-900 text-[11px] text-stone-500 font-sans leading-relaxed">
          <AlertCircle className="w-4 h-4 text-emerald-500/70 shrink-0" />
          <span>تنبيه: يتم تحديث وإعادة ضبط العدادات تلقائياً عند النقر على خيار التصفير أو في نهاية اليوم.</span>
        </div>

      </div>

    </div>
  );
}
