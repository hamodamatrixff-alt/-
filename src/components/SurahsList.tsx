/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  Search,
  Heart,
  Play,
  Volume2,
  BookOpen,
  ArrowDownToLine,
  Check,
  Trash2,
  Clock,
  WifiOff
} from 'lucide-react';
import { Surah, Reciter, SavedFavorite } from '../types';
import { surahs } from '../data/surahs';
import { motion, AnimatePresence } from 'motion/react';

interface SurahsListProps {
  selectedReciter: Reciter;
  activeSurah: Surah | null;
  isPlaying: boolean;
  onSelectSurah: (surah: Surah) => void;
  favorites: SavedFavorite[];
  onToggleFavorite: (surahId: number, reciterId: string) => void;
  recentlyPlayed: { surahId: number; reciterId: string; timestamp: number }[];
  downloadedSurahs: { surahId: number; reciterId: string }[];
  downloadProgress: { [key: string]: number }; // "reciterId-surahId": percent
  onDownloadSurah: (surah: Surah) => void;
  onDeleteDownload: (surahId: number) => void;
}

export default function SurahsList({
  selectedReciter,
  activeSurah,
  isPlaying,
  onSelectSurah,
  favorites,
  onToggleFavorite,
  recentlyPlayed,
  downloadedSurahs,
  downloadProgress,
  onDownloadSurah,
  onDeleteDownload
}: SurahsListProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'history' | 'offline'>('all');
  const [search, setSearch] = useState('');

  // Local helper for Surah lists
  const isFavorite = (surahId: number) => {
    return favorites.some((f) => f.surahId === surahId && f.reciterId === selectedReciter.id);
  };

  const isDownloaded = (surahId: number) => {
    return downloadedSurahs.some(
      (d) => d.surahId === surahId && d.reciterId === selectedReciter.id
    );
  };

  const getFilteredSurahs = () => {
    let list: Surah[] = [];

    if (activeTab === 'all') {
      list = surahs;
    } else if (activeTab === 'favorites') {
      const favIds = favorites
        .filter((f) => f.reciterId === selectedReciter.id)
        .map((f) => f.surahId);
      list = surahs.filter((s) => favIds.includes(s.id));
    } else if (activeTab === 'history') {
      const recHistoryIds = recentlyPlayed
        .filter((h) => h.reciterId === selectedReciter.id)
        .sort((a, b) => b.timestamp - a.timestamp)
        .map((h) => h.surahId);
      
      const uniqueIds = Array.from(new Set(recHistoryIds));
      list = uniqueIds
        .map((id) => surahs.find((s) => s.id === id))
        .filter((s): s is Surah => !!s);
    } else if (activeTab === 'offline') {
      // Just filter downloaded Surahs for currently selected reciter
      const offlineIds = downloadedSurahs
        .filter((d) => d.reciterId === selectedReciter.id)
        .map((d) => d.surahId);
      list = surahs.filter((s) => offlineIds.includes(s.id));
    }

    // Apply Search filter
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (s) =>
          s.name.includes(q) ||
          s.englishName.toLowerCase().includes(q) ||
          s.id.toString() === q
      );
    }

    return list;
  };

  const currentList = getFilteredSurahs();

  return (
    <div className="flex flex-col bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 space-y-5">
      {/* Search and Tabs Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex bg-stone-950/60 p-1 rounded-xl border border-stone-800 self-start shrink-0 flex-wrap gap-1 md:gap-0">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'all'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                : 'text-stone-400 hover:text-stone-200 border border-transparent'
            }`}
          >
            جميع السور ({surahs.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'favorites'
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                : 'text-stone-400 hover:text-stone-200 border border-transparent'
            }`}
          >
            المفضلة ({favorites.filter(f => f.reciterId === selectedReciter.id).length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
                : 'text-stone-400 hover:text-stone-200 border border-transparent'
            }`}
          >
            الأخيرة ({recentlyPlayed.filter(h => h.reciterId === selectedReciter.id).length})
          </button>
          <button
            onClick={() => setActiveTab('offline')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'offline'
                ? 'bg-teal-500/15 text-teal-400 border border-teal-500/20'
                : 'text-stone-400 hover:text-stone-200 border border-transparent'
            }`}
          >
            <WifiOff className="w-3 h-3 text-teal-450" />
            المحملة أوفلاين ({downloadedSurahs.filter(d => d.reciterId === selectedReciter.id).length})
          </button>
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-md w-full md:self-end">
          <input
            type="text"
            placeholder="ابحث برقم السورة أو اسمها..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-3 pr-10 py-2.5 bg-stone-950/60 rounded-xl border border-emerald-500/15 focus:border-emerald-500 focus:outline-none text-stone-200 placeholder-stone-500 text-sm transition-all text-right"
          />
          <Search className="w-4 h-4 text-stone-500 absolute left-auto right-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Surah Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[580px] overflow-y-auto pr-1">
        <AnimatePresence mode="popLayout">
          {currentList.length > 0 ? (
            currentList.map((surah) => {
              const isActive = activeSurah !== null && activeSurah.id === surah.id;
              const hasFav = isFavorite(surah.id);
              const isOffline = isDownloaded(surah.id);
              
              const pKey = `${selectedReciter.id}-${surah.id}`;
              const pPercent = downloadProgress[pKey];
              const isDownloading = pPercent !== undefined && pPercent < 100;

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  key={surah.id}
                  className={`p-4 rounded-xl border transition-all flex items-center justify-between group relative overflow-hidden ${
                    isActive
                      ? 'bg-emerald-950/20 border-emerald-500/30 ring-1 ring-emerald-500/20'
                      : 'bg-stone-900/15 border-stone-800/80 hover:bg-stone-900/40 hover:border-emerald-500/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Index Badge */}
                    <div
                      className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center font-bold text-xs select-none border transition-all ${
                        isActive
                          ? 'bg-emerald-500 text-black border-transparent shadow'
                          : 'bg-stone-950/80 text-stone-400 group-hover:text-amber-400 border-stone-800 group-hover:border-amber-500/20'
                      }`}
                    >
                      {surah.id}
                    </div>

                    {/* Surah Description */}
                    <div className="min-w-0 font-sans">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-stone-100 group-hover:text-stone-50 font-sans tracking-wide transition-colors truncate">
                          {surah.name}
                        </h4>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            surah.type === 'Mecca'
                              ? 'bg-amber-950/80 text-amber-400 border border-amber-500/10'
                              : 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/10'
                          }`}
                        >
                          {surah.typeAr}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-[11px] text-stone-500 mt-1">
                        <span className="truncate max-w-[70px]">{surah.englishName}</span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5 shrink-0">
                          <BookOpen className="w-3 h-3 text-stone-600" />
                          <span>{surah.versesCount} آية</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Play, Favorite & Download Action Controls */}
                  <div className="flex items-center gap-1 relative z-10 shrink-0">
                    
                    {/* Favorite (Heart) */}
                    <button
                      onClick={() => onToggleFavorite(surah.id, selectedReciter.id)}
                      className={`p-1.5 rounded-lg border transition-all ${
                        hasFav
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                          : 'bg-transparent text-stone-600 border-transparent hover:text-amber-400 group-hover:border-stone-800'
                      }`}
                      title={hasFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${hasFav ? 'fill-current' : ''}`} />
                    </button>

                    {/* Download offline Trigger */}
                    {isDownloading ? (
                      <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-stone-950 border border-stone-800 text-[9px] text-amber-400 font-mono font-bold">
                        {pPercent}%
                      </div>
                    ) : isOffline ? (
                      <button
                        onClick={() => onDeleteDownload(surah.id)}
                        className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/25 hover:text-rose-400 hover:bg-rose-950/20 hover:border-rose-550/20 transition-all cursor-pointer"
                        title="محملة أوفلاين. اضغط للحذف"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-400 group-hover:hidden" />
                        <Trash2 className="w-3.5 h-3.5 text-rose-500 hidden group-hover:block" />
                      </button>
                    ) : (
                      <button
                        onClick={() => onDownloadSurah(surah)}
                        className="p-1.5 rounded-lg text-stone-650 border border-transparent hover:text-stone-300 hover:border-stone-800 transition-all cursor-pointer"
                        title="تنزيل للاستماع دون اتصال"
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Play/Pause Button */}
                    <button
                      onClick={() => onSelectSurah(surah)}
                      className={`p-2 rounded-lg border transition-all ${
                        isActive
                          ? 'bg-amber-400 text-stone-950 border-transparent shadow hover:bg-amber-300'
                          : 'bg-emerald-550/10 hover:bg-emerald-500 hover:text-black hover:shadow-emerald-500/20 hover:border-transparent text-emerald-450 border-emerald-500/20'
                      }`}
                      title={isActive && isPlaying ? 'إيقاف التلاوة' : 'تشغيل التلاوة'}
                    >
                      {isActive && isPlaying ? (
                        <div className="flex items-end justify-center gap-0.5 w-3.5 h-3.5 pb-0.5">
                          <span className="w-0.5 bg-current animate-pulse h-2"></span>
                          <span className="w-0.5 bg-current animate-pulse h-3 delay-75"></span>
                          <span className="w-0.5 bg-current animate-pulse h-1 delay-150"></span>
                        </div>
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      )}
                    </button>

                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="col-span-full py-16 text-center text-stone-500 font-sans border border-dashed border-stone-800 rounded-2xl">
              <p className="text-sm">لا توجد سور في هذا التبويب</p>
              <button
                onClick={() => {
                  setSearch('');
                  setActiveTab('all');
                }}
                className="mt-3 px-4 py-1.5 bg-emerald-950/50 hover:bg-emerald-900 border border-emerald-500/20 rounded-xl text-xs text-stone-300 transition-colors"
              >
                إعادة ضبط مرشحات البحث
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
