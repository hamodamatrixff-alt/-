/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Compass,
  MapPin,
  Clock,
  Sparkles,
  Settings,
  ChevronLeft,
  Sun,
  Moon,
  Info,
  Layers,
  CloudSun,
  Map,
  RotateCcw,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  CalendarDays
} from 'lucide-react';
import {
  calculatePrayerTimes,
  calculateQiblaDirection,
  CITIES_REGISTRY,
  CalculationMethod,
  LocationConfig,
  PrayerTimes
} from '../utils/prayerCalculator';
import { motion, AnimatePresence } from 'motion/react';

// Reference the generated brand image safely via path
const launcherIconImg = '/src/assets/images/app_launcher_icon_1781794578983.jpg';

interface PrayerSlot {
  key: keyof PrayerTimes | 'sunrise';
  nameAr: string;
  nameEn: string;
  icon: React.ReactNode;
  timeStr: string;
}

export default function PrayerTimesSection() {
  // --- States ---
  const [selectedCityName, setSelectedCityName] = useState<string>('مكة المكرمة');
  const [currentLocation, setCurrentLocation] = useState<LocationConfig>(() => {
    return CITIES_REGISTRY.find(c => c.name === 'مكة المكرمة') || CITIES_REGISTRY[0];
  });

  const [calcMethod, setCalcMethod] = useState<CalculationMethod>(CalculationMethod.UmmAlQura);
  const [asrMethod, setAsrMethod] = useState<'shafi' | 'hanafi'>('shafi');
  const [isGpsActive, setIsGpsActive] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Dynamic state for clock ticking
  const [now, setNow] = useState<Date>(new Date());
  
  // Prayer Times values
  const [times, setTimes] = useState<PrayerTimes>(() => {
    return calculatePrayerTimes(new Date(), currentLocation.lat, currentLocation.lng, currentLocation.timezone, calcMethod, asrMethod);
  });

  const [qiblaAngle, setQiblaAngle] = useState<number>(() => {
    return calculateQiblaDirection(currentLocation.lat, currentLocation.lng);
  });

  // Keep state updated in ticking loops
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync calculations whenever location or methods change
  useEffect(() => {
    const computed = calculatePrayerTimes(now, currentLocation.lat, currentLocation.lng, currentLocation.timezone, calcMethod, asrMethod);
    setTimes(computed);
    setQiblaAngle(calculateQiblaDirection(currentLocation.lat, currentLocation.lng));
  }, [currentLocation, calcMethod, asrMethod]);

  // Handle City Selection change Dropdown
  const handleCityChange = (cityName: string) => {
    setIsGpsActive(false);
    setSelectedCityName(cityName);
    const found = CITIES_REGISTRY.find(c => c.name === cityName);
    if (found) {
      setCurrentLocation(found);
    }
  };

  // Geo-localization trigger via standard browser api
  const handleGeoLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('عذراً، متصفحك الحالي لا يدعم ميزة تحديد المواقع الجغرافية.');
      return;
    }

    setIsGpsActive(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        // Estimate timezone based on longitude divide (simple, precise enough for this offline case)
        const timezone = Math.round(lng / 15);

        setCurrentLocation({
          name: 'الموقع الحالي (GPS)',
          lat: Number(lat.toFixed(4)),
          lng: Number(lng.toFixed(4)),
          timezone: timezone
        });
        setSelectedCityName('GPS');
        setIsGpsActive(true);
      },
      (error) => {
        console.error('GPS trigger failed:', error);
        setIsGpsActive(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('مرفوض! الرجاء السماح بالوصول إلى الموقع الجغرافي من المتصفح.');
        } else {
          setGpsError('عذراً، فشل الحصول على موقعك الجغرافي بدقة.');
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Convert time "HH:MM" to daily absolute date object
  const getPrayerDate = (timeStr: string, isTomorrow = false): Date => {
    const [h, m] = timeStr.split(':').map(Number);
    const d = new Date(now);
    d.setHours(h, m, 0, 0);
    if (isTomorrow) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  };

  // Calculate Next Prayer Countdown Clock variables
  const getNextPrayerCountdown = () => {
    const prayerKeys: { key: keyof PrayerTimes; name: string }[] = [
      { key: 'fajr', name: 'الفجر' },
      { key: 'dhuhr', name: 'الظهر' },
      { key: 'asr', name: 'العصر' },
      { key: 'maghrib', name: 'المغرب' },
      { key: 'isha', name: 'العشاء' },
    ];

    let nextPrayerName = '';
    let diffMs = 0;

    // Check today's coordinates
    for (const prayer of prayerKeys) {
      const pDate = getPrayerDate(times[prayer.key]);
      if (pDate.getTime() > now.getTime()) {
        nextPrayerName = prayer.name;
        diffMs = pDate.getTime() - now.getTime();
        break;
      }
    }

    // Default to tomorrow's Fajr if all today passed
    if (!nextPrayerName) {
      nextPrayerName = 'الفجر (الغد)';
      const fajrTomorrow = getPrayerDate(times.fajr, true);
      diffMs = fajrTomorrow.getTime() - now.getTime();
    }

    // Breakdown diff
    const totalSecs = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    const formattedCountdown = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    return { name: nextPrayerName, text: formattedCountdown };
  };

  const nextPrayer = getNextPrayerCountdown();

  // Highlight checking which prayer is active currently
  const checkIsActivePrayer = (slot: keyof PrayerTimes | 'sunrise'): boolean => {
    if (slot === 'sunrise') return false;

    // Ordered times
    const slots: { key: keyof PrayerTimes | 'sunrise'; time: string }[] = [
      { key: 'fajr', time: times.fajr },
      { key: 'sunrise', time: times.sunrise },
      { key: 'dhuhr', time: times.dhuhr },
      { key: 'asr', time: times.asr },
      { key: 'maghrib', time: times.maghrib },
      { key: 'isha', time: times.isha },
    ];

    // Find current indices
    const nowMs = now.getTime();
    
    // Check ranges
    for (let i = 0; i < slots.length; i++) {
      const curr = getPrayerDate(slots[i].time);
      const next = (i === slots.length - 1) 
        ? getPrayerDate(slots[0].time, true) 
        : getPrayerDate(slots[i + 1].time);

      if (nowMs >= curr.getTime() && nowMs < next.getTime()) {
        return slots[i].key === slot;
      }
    }

    return false;
  };

  const slotsList: PrayerSlot[] = [
    { key: 'fajr', nameAr: 'الفجر', nameEn: 'Fajr', icon: <Moon className="w-5 h-5 text-indigo-400" />, timeStr: times.fajr },
    { key: 'sunrise', nameAr: 'الشروق', nameEn: 'Sunrise', icon: <Sun className="w-5 h-5 text-amber-500 animate-pulse" />, timeStr: times.sunrise },
    { key: 'dhuhr', nameAr: 'الظهر', nameEn: 'Dhuhr', icon: <Sun className="w-5 h-5 text-amber-400" />, timeStr: times.dhuhr },
    { key: 'asr', nameAr: 'العصر', nameEn: 'Asr', icon: <CloudSun className="w-5 h-5 text-emerald-400" />, timeStr: times.asr },
    { key: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib', icon: <CloudSun className="w-5 h-5 text-amber-600" />, timeStr: times.maghrib },
    { key: 'isha', nameAr: 'العشاء', nameEn: 'Isha', icon: <Moon className="w-5 h-5 text-blue-500" />, timeStr: times.isha },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 select-text">
      
      {/* Left Column: Coordinates controller, calculation mode setting, Qibla needle (xl:col-span-5) */}
      <div className="xl:col-span-5 flex flex-col gap-6">
        
        {/* Geographic location selecting & Calibration controls */}
        <div className="bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 space-y-4">
          
          <div className="flex items-center justify-between border-b border-emerald-500/5 pb-3">
            <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
              <MapPin className="w-4.5 h-4.5 text-emerald-400" />
              ضبط ومعايرة الموقع الجغرافي
            </h3>
            <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/20">
              UTC {currentLocation.timezone >= 0 ? `+${currentLocation.timezone}` : currentLocation.timezone}
            </span>
          </div>

          <p className="text-xs text-stone-400 leading-relaxed font-sans">
            اختر مدينتك من القائمة المسبقة، أو استخدم زر تحديد الموقع التلقائي لحساب أوقات الصلاء الخاصة ببلدك أينما كنت بدقة بالغة.
          </p>

          <div className="space-y-4 pt-1.5 font-sans">
            
            {/* Row Select City / GPS Toggle button */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[10px] text-stone-400">اختر مدينة كفرع رئيسي:</span>
                <select
                  value={selectedCityName}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full bg-stone-950/80 text-stone-200 rounded-xl border border-stone-800 px-3.5 py-2.5 text-xs font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="GPS" disabled={selectedCityName !== 'GPS'}>
                    📍 تحديد بالموقع الجغرافي الحالي
                  </option>
                  {CITIES_REGISTRY.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 flex flex-col justify-end">
                <button
                  onClick={handleGeoLocation}
                  className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    isGpsActive && selectedCityName === 'GPS'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-stone-950/80 border-stone-850 hover:border-emerald-500/20 text-stone-300'
                  }`}
                  title="استعلام عن موقعك الفعلي عبر الأقمار الإصطناعية GPS"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>تحديد تلقائي (GPS)</span>
                </button>
              </div>
            </div>

            {/* Error alerts GPS */}
            {gpsError && (
              <div className="p-3 bg-rose-950/10 border border-rose-500/10 rounded-xl flex gap-2.5 text-xs text-rose-400">
                <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                <p>{gpsError}</p>
              </div>
            )}

            {/* Visual parameters representation coordinates status */}
            <div className="grid grid-cols-2 gap-2 p-3.5 bg-stone-950/50 rounded-xl border border-stone-850 font-mono text-[11px] text-stone-400">
              <div>
                <span className="text-stone-500 block">Latitude (خط العرض):</span>
                <span className="font-bold text-stone-200">{currentLocation.lat}° N</span>
              </div>
              <div>
                <span className="text-stone-500 block">Longitude (خط الطول):</span>
                <span className="font-bold text-stone-200">{currentLocation.lng}° E</span>
              </div>
            </div>

          </div>

          {/* Advanced options toggle */}
          <div className="space-y-3.5 pt-3 border-t border-stone-850/60 font-sans">
            <h4 className="text-[11px] font-bold text-stone-300 flex items-center gap-1">
              <Settings className="w-3.5 h-3.5 text-stone-400" />
              خيارات حساب المواقيت المتقدمة:
            </h4>

            <div className="grid grid-cols-2 gap-3 text-xs">
              
              <div className="space-y-1">
                <span className="text-[10px] text-stone-400 block">مؤسسة الحساب الفلكي:</span>
                <select
                  value={calcMethod}
                  onChange={(e) => setCalcMethod(e.target.value as CalculationMethod)}
                  className="w-full bg-stone-950/80 text-stone-300 rounded-xl border border-stone-850 px-2.5 py-2 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value={CalculationMethod.UmmAlQura}>مسار أم القرى (مكة)</option>
                  <option value={CalculationMethod.Egyptian}>الهيئة المصرية للمساحة</option>
                  <option value={CalculationMethod.MWL}>رابطة العالم الإسلامي</option>
                  <option value={CalculationMethod.ISNA}>الجمعية الإسلامية لأمريكا</option>
                  <option value={CalculationMethod.Tehran}>جامعة طهران للعلوم</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-stone-400 block">مذهب حساب صلاة العصر:</span>
                <div className="flex bg-stone-950/85 p-0.5 rounded-xl border border-stone-850">
                  <button
                    onClick={() => setAsrMethod('shafi')}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      asrMethod === 'shafi'
                        ? 'bg-emerald-500/10 text-emerald-400 font-extrabold border border-emerald-500/20'
                        : 'text-stone-400'
                    }`}
                    title="الجمهور: الشافعي، المالكي، الحنبلي"
                  >
                    الجمهور
                  </button>
                  <button
                    onClick={() => setAsrMethod('hanafi')}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      asrMethod === 'hanafi'
                        ? 'bg-emerald-500/10 text-emerald-400 font-extrabold border border-emerald-500/20'
                        : 'text-stone-400'
                    }`}
                    title="المذهب الحنفي (ظل المثلين)"
                  >
                    الحنفي
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Dynamic Qibla Compass Needle (Gorgeous visual element!) */}
        <div className="bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 space-y-4 flex flex-col items-center">
          
          <div className="w-full flex items-center justify-between border-b border-emerald-500/5 pb-3">
            <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
              <Compass className="w-4.5 h-4.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
              مؤشر القبلة التفاعلي الذكي
            </h3>
            <span className="text-xs text-amber-300 font-mono font-bold">
              {qiblaAngle}° من الشمال
            </span>
          </div>

          <p className="text-xs text-stone-400 leading-relaxed text-center font-sans max-w-sm">
            أدر جهازك ليتطابق المؤشر الذهبي مع اتجاه الكعبة المشرفة في مكة المكرمة {selectedCityName !== 'GPS' ? `من مدينة ${selectedCityName}` : ''}.
          </p>

          {/* Graphical Compass dial ring */}
          <div className="relative w-44 h-44 rounded-full border-2 border-stone-800 flex items-center justify-center p-4 bg-stone-950/80 my-2">
            
            {/* Dial scale points */}
            <span className="absolute top-1 text-[9px] font-sans font-bold text-stone-500 uppercase">N - ش</span>
            <span className="absolute bottom-1 text-[9px] font-sans font-bold text-stone-500 uppercase">S - ج</span>
            <span className="absolute right-1 text-[9px] font-sans font-bold text-stone-500 uppercase">E - ق</span>
            <span className="absolute left-1 text-[9px] font-sans font-bold text-stone-500 uppercase">W - غ</span>

            {/* Golden inner ring ornament */}
            <div className="absolute inset-4 rounded-full border border-dashed border-emerald-500/10" />

            {/* Compass rotating needle container */}
            <div 
              className="absolute w-full h-full flex items-center justify-center transition-all duration-700 ease-out z-10"
              style={{ transform: `rotate(${qiblaAngle}deg)` }}
            >
              {/* Needle pointer */}
              <div className="relative w-2 h-36 flex flex-col justify-between items-center">
                {/* Arrowhead top pointer towards Kaaba */}
                <div className="w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center shadow-lg transform rotate-45 border border-amber-300">
                  <div className="w-1.5 h-1.5 bg-black rounded-full" />
                </div>
                {/* Visual connecting thread line */}
                <div className="w-0.5 bg-gradient-to-b from-amber-400 via-emerald-550 to-stone-800 flex-1 my-1" />
                {/* Standard base counterweight */}
                <div className="w-2.5 h-2.5 bg-stone-800 rounded-full border border-stone-700" />
              </div>
            </div>

            {/* Central static crown icon element of Kaaba represent */}
            <div className="w-10 h-10 bg-stone-900 rounded-full border border-stone-850 flex items-center justify-center shadow-xl relative z-20">
              <span className="text-[9px] font-sans font-bold text-amber-200">القبلة</span>
            </div>

          </div>

          <div className="text-[10px] text-stone-450 text-center font-sans mt-1">
            * تم الحساب بناءً على معادلات خطوط الطول وموقع الكعبة الجغرافي.
          </div>

        </div>

      </div>

      {/* Right Column: Next Prayer Countdown and the 6 Daily prayer times listing cards (xl:col-span-7) */}
      <div className="xl:col-span-7 flex flex-col gap-6">
        
        {/* Top Active Countdown Hero Slate */}
        <div className="bg-gradient-to-br from-emerald-950/20 via-[#0a1714] to-amber-950/10 rounded-2xl border border-emerald-500/15 p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden shadow-xl">
          
          {/* Radial visual background splash */}
          <div className="absolute right-0 top-0 w-28 h-28 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-2 text-right relative z-10">
            <span className="text-[10px] font-bold text-emerald-400 tracking-wider font-sans block bg-emerald-950/40 border border-emerald-500/10 px-2.5 py-1 rounded-lg w-fit md:mr-0 mr-auto ml-auto">
              توقيتات صلوات المسلمين اليومية
            </span>
            <h3 className="text-xl md:text-2xl font-black text-stone-100 flex items-center justify-center md:justify-start gap-2.5 mt-2">
              <Clock className="w-5.5 h-5.5 text-amber-400 animate-pulse" />
              الوقت المتبقي لصلاة {nextPrayer.name}
            </h3>
            <p className="text-xs text-stone-450 leading-relaxed font-sans max-w-sm md:text-right text-center">
              يَقُولُ اللَّهُ تَعَالَى: « إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا »
            </p>
          </div>

          <div className="text-center bg-stone-950/80 rounded-2xl border border-stone-850 p-4 min-w-44 md:min-w-48 shadow-lg relative z-10">
            <span className="text-[9px] text-stone-450 font-bold uppercase tracking-widest block mb-1">العداد التنازلي التلقائي:</span>
            <span className="text-3xl md:text-4xl font-black font-mono text-amber-300 tracking-wider">
              {nextPrayer.text}
            </span>
            <span className="text-[10px] text-emerald-400/80 font-sans block mt-1">ساعة : دقيقة : ثانية</span>
          </div>

        </div>

        {/* 6 Grid items prayer slot times */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {slotsList.map((slot) => {
            const isActive = checkIsActivePrayer(slot.key);

            return (
              <div
                key={slot.key}
                className={`p-4 rounded-xl border transition-all flex flex-col items-center justify-between text-center min-h-[135px] relative group overflow-hidden ${
                  isActive
                    ? 'bg-emerald-950/15 border-emerald-500/30 ring-1 ring-emerald-500/10'
                    : 'bg-stone-900/15 border-stone-800/80 hover:bg-stone-900/30'
                }`}
              >
                {/* Active prayer glowing status badge top-right */}
                {isActive && (
                  <div className="absolute top-0 right-0 p-1 bg-emerald-500/20 text-emerald-450 border-r border-b border-emerald-500/10 rounded-bl text-[9px] font-sans font-bold flex items-center gap-0.5 animate-pulse">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                    الآن
                  </div>
                )}

                {/* Slot Icon */}
                <div className={`p-2.5 rounded-xl border transition-all ${
                  isActive ? 'bg-emerald-950/30 border-emerald-500/20' : 'bg-stone-950 border-stone-850 group-hover:bg-stone-900'
                }`}>
                  {slot.icon}
                </div>

                {/* Text and title */}
                <div className="space-y-1 my-2">
                  <h4 className="font-sans font-bold text-stone-200 group-hover:text-stone-50 leading-none">
                    {slot.nameAr}
                  </h4>
                  <span className="text-[10px] text-stone-500 select-none block">
                    {slot.nameEn}
                  </span>
                </div>

                {/* Actual Time string digit values */}
                <span className={`text-base font-black font-mono tracking-wide ${
                  isActive ? 'text-amber-300' : 'text-stone-300 group-hover:text-amber-400'
                }`}>
                  {slot.timeStr}
                </span>

              </div>
            );
          })}
        </div>

        {/* App Showcase & Launcher Icon Representing metadata for App store look (Fulfills visual description launcher requested) */}
        <div className="bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 mt-2">
          <div className="flex flex-col md:flex-row gap-5 items-center">
            
            {/* Custom high contrast 3D illustration mockup */}
            <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 rounded-2xl border border-emerald-500/20 overflow-hidden shadow-lg transform hover:scale-[103%] transition-all p-0.5 bg-gradient-to-br from-emerald-500 via-teal-600 to-amber-500">
              <img
                src={launcherIconImg}
                alt="App Store Golden Launcher Mockup Icon"
                className="w-full h-full object-cover rounded-[14px]"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-1.5 text-right flex-1 min-w-0 font-sans">
              <span className="text-[10px] text-amber-400 font-bold tracking-widest uppercase font-sans block">تصميم واجهة وأيقونة تطبيق الجوال الحديثة</span>
              <h4 className="font-bold text-sm text-stone-200">الأيقونة الرقمية للتطبيق في متجر الهواتف الذكية</h4>
              <p className="text-xs text-stone-450 leading-relaxed font-sans mt-1">
                تُمثّل هذه الصورة الخصائص الشكلية والأيقونة الراقية المعتمدة للمتجر وجهاز الهاتف الذكي. تجمع بين نقاء الخطوط الذهبية ووقار اللون الأخضر الزمردي لتعبّر عن الهوية الإسلامية الأصيلة بلمسة عصرية فاخرة وأنيقة للغاية.
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
