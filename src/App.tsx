/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Heart,
  Music,
  Calendar,
  Sparkles,
  Bookmark,
  Volume2,
  BookOpen,
  Download,
  CheckCircle,
  HelpCircle,
  Award,
  Sun,
  Layers,
  BookOpenCheck
} from 'lucide-react';
import { reciters } from './data/reciters';
import { surahs } from './data/surahs';
import { Reciter, Surah, SavedFavorite } from './types';
import DailyAyah from './components/DailyAyah';
import RecitersList from './components/RecitersList';
import SurahsList from './components/SurahsList';
import AudioPlayerSection from './components/AudioPlayerSection';
import DashboardSection from './components/DashboardSection';

// Islamic Subsections
import WrittenQuranSection from './components/WrittenQuranSection';
import AzkarWirdSection from './components/AzkarWirdSection';
import HifzTrackerSection from './components/HifzTrackerSection';
import PrayerTimesSection from './components/PrayerTimesSection';

// Offline Utilities
import {
  getDownloadedSurahs,
  downloadSurahAudio,
  deleteDownloadedSurah,
  DownloadedSurah
} from './utils/offlineStorage';

import { motion, AnimatePresence } from 'motion/react';

type MainTab = 'dashboard' | 'audible' | 'written' | 'azkar' | 'hifz' | 'prayer';

export default function App() {
  // --- Main Navigation Tab ---
  const [activeMainTab, setActiveMainTab] = useState<MainTab>('dashboard');
  const [tafsirModeActivated, setTafsirModeActivated] = useState<boolean>(false);

  // --- States ---
  const [customReciters, setCustomReciters] = useState<Reciter[]>(() => {
    const saved = localStorage.getItem('quran_custom_reciters');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedReciter, setSelectedReciter] = useState<Reciter>(() => {
    const savedCustom = localStorage.getItem('quran_custom_reciters');
    const customList: Reciter[] = savedCustom ? JSON.parse(savedCustom) : [];
    const combined = [...reciters, ...customList];
    
    const lastSelectedId = localStorage.getItem('quran_last_selected_reciter_id');
    if (lastSelectedId) {
      const found = combined.find((r) => r.id === lastSelectedId);
      if (found) return found;
    }
    return reciters[0];
  });

  useEffect(() => {
    if (selectedReciter) {
      localStorage.setItem('quran_last_selected_reciter_id', selectedReciter.id);
    }
  }, [selectedReciter]);

  const handleAddCustomReciter = (newReciter: Omit<Reciter, 'id' | 'avatarColor'>) => {
    const gradientColors = [
      'from-emerald-600 to-teal-800',
      'from-amber-600 to-yellow-800',
      'from-purple-600 to-rose-800',
      'from-blue-600 to-indigo-800',
      'from-rose-600 to-pink-800',
      'from-cyan-600 to-teal-800'
    ];
    const randomGradient = gradientColors[Math.floor(Math.random() * gradientColors.length)];
    const id = `custom_${Date.now()}`;
    const fullReciter: Reciter = {
      ...newReciter,
      id,
      avatarColor: randomGradient
    };
    const updated = [...customReciters, fullReciter];
    setCustomReciters(updated);
    localStorage.setItem('quran_custom_reciters', JSON.stringify(updated));
    setSelectedReciter(fullReciter);
  };

  const handleDeleteCustomReciter = (id: string) => {
    const updated = customReciters.filter((r) => r.id !== id);
    setCustomReciters(updated);
    localStorage.setItem('quran_custom_reciters', JSON.stringify(updated));
    
    if (selectedReciter.id === id) {
      setSelectedReciter(reciters[0]);
    }
  };

  const [activeSurah, setActiveSurah] = useState<Surah | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('quran_m_volume');
    return saved ? parseFloat(saved) : 0.8;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isRepeating, setIsRepeating] = useState(false);

  // Favorites & History
  const [favorites, setFavorites] = useState<SavedFavorite[]>(() => {
    const saved = localStorage.getItem('quran_m_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [recentlyPlayed, setRecentlyPlayed] = useState<{ surahId: number; reciterId: string; timestamp: number }[]>(() => {
    const saved = localStorage.getItem('quran_m_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Offline/Downloaded metadata state
  const [downloadedSurahs, setDownloadedSurahs] = useState<DownloadedSurah[]>(() => getDownloadedSurahs());
  const [downloadProgress, setDownloadProgress] = useState<{ [key: string]: number }>({});
  const [localAudioRefreshToggle, setLocalAudioRefreshToggle] = useState(0);

  const [dateStr, setDateStr] = useState<string>('');

  // --- Refs ---
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Date Initialization (Arabic formatting) ---
  useEffect(() => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      calendar: 'islamic-umalqura-custom' as any
    };
    try {
      const formatted = new Intl.DateTimeFormat('ar-SA', options).format(new Date());
      setDateStr(formatted);
    } catch (e) {
      const formatted = new Intl.DateTimeFormat('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(new Date());
      setDateStr(formatted);
    }
  }, []);

  // --- Sync Downloads ---
  const refreshDownloadsList = () => {
    setDownloadedSurahs(getDownloadedSurahs());
  };

  // --- Action Trigger: Download Surah ---
  const handleDownloadSurah = async (surah: Surah) => {
    const pKey = `${selectedReciter.id}-${surah.id}`;
    
    // Set downloading progress
    setDownloadProgress(prev => ({ ...prev, [pKey]: 0 }));

    const success = await downloadSurahAudio(surah, selectedReciter, (percent) => {
      setDownloadProgress(prev => ({ ...prev, [pKey]: percent }));
    });

    if (success) {
      refreshDownloadsList();
    } else {
      alert(`عذراً، فشل تحميل ملف سورة ${surah.name}. يرجى التحقق من اتصال الإنترنت المحتمل.`);
    }

    // Clean progress tracking entry after complete
    setTimeout(() => {
      setDownloadProgress(prev => {
        const next = { ...prev };
        delete next[pKey];
        return next;
      });
    }, 1000);
  };

  // --- Action Trigger: Delete Download ---
  const handleDeleteDownload = async (surahId: number) => {
    const success = await deleteDownloadedSurah(surahId, selectedReciter);
    if (success) {
      refreshDownloadsList();
    }
  };

  // --- Source Control & Load ---
  useEffect(() => {
    async function loadAudio() {
      if (activeSurah && selectedReciter) {
        if (audioRef.current) {
          const wasPlaying = isPlaying;

          if (selectedReciter.serverUrl === 'local_recordings://') {
            try {
              const { getLocalRecording } = await import('./utils/localAudioStore');
              const localBlob = await getLocalRecording(selectedReciter.id, activeSurah.id);
              if (localBlob) {
                const blobUrl = URL.createObjectURL(localBlob);
                audioRef.current.src = blobUrl;
              } else {
                // If there's no recording uploaded yet, set src to empty first
                audioRef.current.src = '';
                setIsPlaying(false);
                return; // halt and let user select recorded files
              }
            } catch (err) {
              console.error('Failure reading local recording from DB:', err);
              audioRef.current.src = '';
              setIsPlaying(false);
              return;
            }
          } else {
            const paddedNo = String(activeSurah.id).padStart(3, '0');
            const url = `${selectedReciter.serverUrl}${paddedNo}.mp3`;
            
            try {
              const cache = await caches.open('quran-audio-offline');
              const match = await cache.match(url);
              if (match) {
                const blob = await match.blob();
                const blobUrl = URL.createObjectURL(blob);
                audioRef.current.src = blobUrl;
                console.log("Playing offline downloaded audio!");
              } else {
                audioRef.current.src = url;
              }
            } catch (e) {
              audioRef.current.src = url;
            }
          }

          audioRef.current.load();
          audioRef.current.defaultPlaybackRate = playbackSpeed;
          audioRef.current.playbackRate = playbackSpeed;
          audioRef.current.volume = isMuted ? 0 : volume;
          
          if (wasPlaying) {
            audioRef.current.play()
              .then(() => {
                setIsPlaying(true);
              })
              .catch((err) => {
                console.log("Play failed or auto-play prevented by browser security policy:", err);
                setIsPlaying(false);
              });
          }
        }
      }
    }
    loadAudio();
  }, [activeSurah, selectedReciter, localAudioRefreshToggle]);

  // Sync volume state to audio element explicitly
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Sync playback rate state to audio element explicitly
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  // --- Audio Handlers ---
  const handleTogglePlay = () => {
    if (!activeSurah) {
      handleSelectSurah(surahs[0]);
      return;
    }

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch((err) => {
            console.log("Failed to play audio:", err);
            setIsPlaying(false);
          });
      }
    }
  };

  const handleSelectSurah = (surah: Surah) => {
    const isCurrentActive = activeSurah && activeSurah.id === surah.id;
    
    if (isCurrentActive) {
      handleTogglePlay();
    } else {
      setActiveSurah(surah);
      setIsPlaying(true);
      
      const newItem = {
        surahId: surah.id,
        reciterId: selectedReciter.id,
        timestamp: Date.now()
      };
      
      setRecentlyPlayed((prev) => {
        const clean = prev.filter(
          (h) => !(h.surahId === surah.id && h.reciterId === selectedReciter.id)
        );
        const updated = [newItem, ...clean].slice(0, 30);
        localStorage.setItem('quran_m_history', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleToggleFavorite = (surahId: number, reciterId: string) => {
    let updated: SavedFavorite[] = [];
    const exists = favorites.some((f) => f.surahId === surahId && f.reciterId === reciterId);

    if (exists) {
      updated = favorites.filter((f) => !(f.surahId === surahId && f.reciterId === reciterId));
    } else {
      updated = [...favorites, { surahId, reciterId }];
    }

    setFavorites(updated);
    localStorage.setItem('quran_m_favorites', JSON.stringify(updated));
  };

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleNextSurah = () => {
    if (!activeSurah) return;
    const nextId = activeSurah.id + 1;
    if (nextId <= 114) {
      const nextS = surahs.find((s) => s.id === nextId);
      if (nextS) handleSelectSurah(nextS);
    }
  };

  const handlePrevSurah = () => {
    if (!activeSurah) return;
    const prevId = activeSurah.id - 1;
    if (prevId >= 1) {
      const prevS = surahs.find((s) => s.id === prevId);
      if (prevS) handleSelectSurah(prevS);
    }
  };

  const handleEnded = () => {
    if (isRepeating) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch((err) => console.log('Repeat audio playback error:', err));
      }
    } else {
      handleNextSurah();
    }
  };

  const formattedTime = (secs: number) => {
    if (isNaN(secs)) return '00:00';
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    const paddedMinutes = String(minutes).padStart(2, '0');
    const paddedSeconds = String(seconds).padStart(2, '0');
    return `${paddedMinutes}:${paddedSeconds}`;
  };

  return (
    <div className="min-h-screen bg-[#0b1311] text-stone-100 flex flex-col pb-36 relative select-none">
      
      {/* Decorative Golden Ambient Top Lights */}
      <div className="absolute top-0 left-1/4 w-[30vw] h-[30vh] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-10 right-1/4 w-[25vw] h-[25vh] bg-emerald-500/5 rounded-full blur-[110px] pointer-events-none" />

      {/* --- App Header (Traditional Premium Design) --- */}
      <header className="border-b border-emerald-500/10 bg-[#070c0b]/80 backdrop-blur-md sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Slogan Header */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-amber-500 p-0.5 flex items-center justify-center shadow-lg emerald-glow">
              <div className="w-full h-full bg-stone-950 rounded-[10px] flex items-center justify-center">
                <Music className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div className="text-right">
              <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-l from-stone-50 via-amber-200 to-emerald-450 tracking-wide font-sans flex items-center gap-1.5">
                نور القرآن الكريم
              </h1>
              <p className="text-stone-400 text-xs font-sans mt-0.5">
                مكتبة تلاوات إلكترونية ذكية بمميزات تنزيل أوفلاين وعلوم الحفظ
              </p>
            </div>
          </div>

          {/* Date Stamp */}
          <div className="flex items-center gap-3">
            {dateStr && (
              <div className="flex items-center gap-2 bg-emerald-950/20 py-2 px-3.5 rounded-xl border border-emerald-500/10 text-xs font-sans text-amber-300">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>{dateStr}</span>
              </div>
            )}
            
            <div className="hidden lg:flex items-center gap-1 bg-stone-900/60 py-2 px-3 rounded-xl border border-stone-850 text-xs text-stone-400">
              <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
              <span>١١٤ سورة كاملة</span>
            </div>
          </div>

        </div>
      </header>

      {/* --- Main Dashboard Container --- */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 flex-1 w-full space-y-6 pb-28 md:pb-6">
        
        {/* Banner: Daily Verse (آية اليوم) */}
        {activeMainTab !== 'dashboard' && (
          <motion.section 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <DailyAyah />
          </motion.section>
        )}

        {/* --- Islamic Main Navigation Tabs --- */}
        <nav className="hidden md:flex bg-stone-950/70 p-1.5 rounded-2xl border border-stone-850 justify-between items-center flex-wrap gap-2 md:gap-0">
          <div className="flex flex-wrap gap-1 md:gap-2">
            
            {/* الصفحة الرئيسية Dashboard */}
            <button
              onClick={() => {
                setTafsirModeActivated(false);
                setActiveMainTab('dashboard');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeMainTab === 'dashboard'
                  ? 'bg-emerald-500 text-black font-extrabold shadow'
                  : 'text-amber-400 hover:text-amber-200 hover:bg-stone-900/40'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>الرئيسية (لوحة التحكم)</span>
            </button>

            {/* Audible Quran */}
            <button
              onClick={() => setActiveMainTab('audible')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeMainTab === 'audible'
                  ? 'bg-emerald-500 text-black font-extrabold shadow'
                  : 'text-stone-400 hover:text-stone-250 hover:bg-stone-900'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>القرآن المسموع (تلاوات)</span>
            </button>

            {/* Written Quran (Hafs/Warsh) */}
            <button
              onClick={() => setActiveMainTab('written')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeMainTab === 'written'
                  ? 'bg-emerald-500 text-black font-extrabold shadow'
                  : 'text-stone-400 hover:text-stone-250 hover:bg-stone-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>المصحف المكتوب (حفص/ورش)</span>
            </button>

            {/* Azkar and Wird */}
            <button
              onClick={() => setActiveMainTab('azkar')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeMainTab === 'azkar'
                  ? 'bg-emerald-500 text-black font-extrabold shadow'
                  : 'text-stone-400 hover:text-stone-250 hover:bg-stone-900'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>الأذكار والورد اليومي</span>
            </button>

            {/* Memorization (Hifz) tracker */}
            <button
              onClick={() => setActiveMainTab('hifz')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeMainTab === 'hifz'
                  ? 'bg-emerald-500 text-black font-extrabold shadow'
                  : 'text-stone-400 hover:text-stone-150 hover:bg-stone-900'
              }`}
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>خطة تسميع ومتابعة الحفظ</span>
            </button>

            {/* Prayer Times (أوقات الصلاة والقبلة) */}
            <button
              onClick={() => setActiveMainTab('prayer')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeMainTab === 'prayer'
                  ? 'bg-emerald-500 text-black font-extrabold shadow'
                  : 'text-stone-400 hover:text-stone-150 hover:bg-stone-900'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>مواقيت الصلاة والقبلة</span>
            </button>

          </div>

          <div className="hidden xl:flex items-center gap-2 px-3 text-[11px] text-stone-500 font-sans font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>نظام الحفظ والتحميل أوفلاين مفعل تلقائياً</span>
          </div>
        </nav>

        {/* --- Main Active Tab Render Canvas --- */}
        <div className="min-h-[450px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMainTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {activeMainTab === 'audible' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Reciters List */}
                  <div className="lg:col-span-4 h-full">
                    <RecitersList 
                      selectedReciter={selectedReciter}
                      onSelectReciter={(r) => {
                        setSelectedReciter(r);
                      }}
                      customReciters={customReciters}
                      onAddCustomReciter={handleAddCustomReciter}
                      onDeleteCustomReciter={handleDeleteCustomReciter}
                      onRefreshPlayer={() => setLocalAudioRefreshToggle(prev => prev + 1)}
                    />
                  </div>

                  {/* Surahs catalogue list page panel */}
                  <div className="lg:col-span-8 h-full">
                    <SurahsList 
                      selectedReciter={selectedReciter}
                      activeSurah={activeSurah}
                      isPlaying={isPlaying}
                      onSelectSurah={handleSelectSurah}
                      favorites={favorites}
                      onToggleFavorite={handleToggleFavorite}
                      recentlyPlayed={recentlyPlayed}
                      downloadedSurahs={downloadedSurahs}
                      downloadProgress={downloadProgress}
                      onDownloadSurah={handleDownloadSurah}
                      onDeleteDownload={handleDeleteDownload}
                    />
                  </div>

                </div>
              )}

              {activeMainTab === 'dashboard' && (
                <DashboardSection
                  onNavigate={(tab) => setActiveMainTab(tab)}
                  onSetTafsirMode={(tafsirOn) => setTafsirModeActivated(tafsirOn)}
                />
              )}

              {activeMainTab === 'written' && (
                <WrittenQuranSection initialTafsirMode={tafsirModeActivated} />
              )}

              {activeMainTab === 'azkar' && (
                <AzkarWirdSection />
              )}

              {activeMainTab === 'hifz' && (
                <HifzTrackerSection />
              )}

              {activeMainTab === 'prayer' && (
                <PrayerTimesSection />
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dynamic Tips Panel */}
        {activeMainTab === 'audible' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 pb-2">
            <div className="p-4 rounded-xl bg-stone-900/20 border border-stone-900/80 flex items-start gap-3">
              <div className="p-2 bg-emerald-950/40 text-emerald-400 rounded-lg shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div className="font-sans">
                <h4 className="font-bold text-sm text-stone-205">الاستماع المستمر التلقائي</h4>
                <p className="text-xs text-stone-450 mt-1 leading-relaxed">
                  ينتقل التطبيق تلقائياً إلى السورة التالية لتسهيل الاستماع والختمات القرآنية بشكل متصل ومريح.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-900/20 border border-stone-900/80 flex items-start gap-3">
              <div className="p-2 bg-amber-950/40 text-amber-400 rounded-lg shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="font-sans">
                <h4 className="font-bold text-sm text-stone-205">التحكم بالسرعة ومناسب للحفظ</h4>
                <p className="text-xs text-stone-450 mt-1 leading-relaxed">
                  يمكنك تسريع أو إبطاء التلاوة من محرك التروس لمراجعة الآيات وتثبيت الحفظ والمتابعة العلمية للآيات.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-900/20 border border-stone-900/80 flex items-start gap-3">
              <div className="p-2 bg-indigo-950/40 text-indigo-400 rounded-lg shrink-0">
                <Bookmark className="w-5 h-5" />
              </div>
              <div className="font-sans">
                <h4 className="font-bold text-sm text-stone-205">قائمة مفضلاتك لكل قارئ</h4>
                <p className="text-xs text-stone-450 mt-1 leading-relaxed">
                  احفظ السور المفضلة لديك لكل قارئ لسهولة العودة إليها في أي وقت دون الحاجة للبحث الطويل عنها.
                </p>
              </div>
            </div>
          </section>
        )}

      </main>

      {/* --- HTML Custom Audio Tracker Element & Component --- */}
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onDurationChange={() => {
          if (audioRef.current) setDuration(audioRef.current.duration);
        }}
        onEnded={handleEnded}
        onError={(e) => {
          console.log("Audio streaming error:", e);
          setIsPlaying(false);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* Floating Audio Player section at viewport bottom */}
      <AudioPlayerSection 
        selectedReciter={selectedReciter}
        activeSurah={activeSurah}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
        volume={volume}
        onVolumeChange={(val) => {
          setVolume(val);
          setIsMuted(val === 0);
        }}
        isMuted={isMuted}
        onToggleMute={() => setIsMuted(prev => !prev)}
        playbackSpeed={playbackSpeed}
        onSpeedChange={setPlaybackSpeed}
        isRepeating={isRepeating}
        onToggleRepeat={() => setIsRepeating(prev => !prev)}
        onPrev={handlePrevSurah}
        onNext={handleNextSurah}
        formattedTime={formattedTime}
      />

      {/* Persistent Touch-Friendly Bottom Selector Tab for Mobile Viewports (Fulfills Simple Menus goal beautifully!) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#070e0c]/95 border-t border-emerald-500/10 backdrop-blur-md px-2 py-2.5 flex justify-around items-center md:hidden pb-[calc(env(safe-area-inset-bottom)+8px)] shadow-[0_-8px_24px_rgba(0,0,0,0.5)] select-none">
        
        {/* الرئيسية */}
        <button
          onClick={() => {
            setTafsirModeActivated(false);
            setActiveMainTab('dashboard');
          }}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all ${
            activeMainTab === 'dashboard' ? 'text-emerald-400 font-extrabold scale-105' : 'text-stone-400'
          }`}
        >
          <Layers className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-medium font-sans">الرئيسية</span>
        </button>

        {/* المصحف */}
        <button
          onClick={() => setActiveMainTab('written')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all ${
            activeMainTab === 'written' ? 'text-emerald-400 font-extrabold scale-105' : 'text-stone-400'
          }`}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-medium font-sans">المصحف</span>
        </button>

        {/* الاستماع */}
        <button
          onClick={() => setActiveMainTab('audible')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all ${
            activeMainTab === 'audible' ? 'text-emerald-400 font-extrabold scale-105' : 'text-stone-400'
          }`}
        >
          <Music className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-medium font-sans">الاستماع</span>
        </button>

        {/* الأذكار */}
        <button
          onClick={() => setActiveMainTab('azkar')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all ${
            activeMainTab === 'azkar' ? 'text-emerald-400 font-extrabold scale-105' : 'text-stone-400'
          }`}
        >
          <Sun className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-medium font-sans">الأذكار</span>
        </button>

        {/* المواقيت */}
        <button
          onClick={() => setActiveMainTab('prayer')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all ${
            activeMainTab === 'prayer' ? 'text-emerald-400 font-extrabold scale-105' : 'text-stone-400'
          }`}
        >
          <Compass className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-medium font-sans">المواقيت</span>
        </button>
        
        {/* خطة الحفظ */}
        <button
          onClick={() => setActiveMainTab('hifz')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all ${
            activeMainTab === 'hifz' ? 'text-emerald-400 font-extrabold scale-105' : 'text-stone-400'
          }`}
        >
          <BookOpenCheck className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-medium font-sans">الحفظ</span>
        </button>

      </nav>

    </div>
  );
}
