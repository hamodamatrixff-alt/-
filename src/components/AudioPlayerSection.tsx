/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Repeat,
  Share2,
  Download,
  Check,
  Music,
  Gauge,
  Smartphone,
  Globe
} from 'lucide-react';
import { Surah, Reciter } from '../types';

interface AudioPlayerSectionProps {
  selectedReciter: Reciter;
  activeSurah: Surah | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  isRepeating: boolean;
  onToggleRepeat: () => void;
  onPrev: () => void;
  onNext: () => void;
  formattedTime: (seconds: number) => string;
}

export default function AudioPlayerSection({
  selectedReciter,
  activeSurah,
  isPlaying,
  onTogglePlay,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute,
  playbackSpeed,
  onSpeedChange,
  isRepeating,
  onToggleRepeat,
  onPrev,
  onNext,
  formattedTime
}: AudioPlayerSectionProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!activeSurah) {
    return (
      <div className="fixed bottom-[64px] md:bottom-0 left-0 right-0 z-40 backdrop-blur-md bg-stone-900/90 border-t border-emerald-500/10 p-3 text-center text-stone-450 font-sans text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2">
        <Music className="w-4 h-4 text-emerald-500/50" />
        <span>اختر قارئاً وسورة من القائمة للبدء بالاستماع المباشر</span>
      </div>
    );
  }

  // Format padded surah number, e.g., 2 -> 002
  const paddedNo = String(activeSurah.id).padStart(3, '0');
  const isLocal = selectedReciter.serverUrl === 'local_recordings://';
  const fileUrl = isLocal ? '' : `${selectedReciter.serverUrl}${paddedNo}.mp3`;

  const handleShare = () => {
    const textToCopy = isLocal 
      ? `${window.location.origin}/?surah=${activeSurah.id}&reciter=${selectedReciter.id}`
      : fileUrl;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const currentPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeekBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSeek(parseFloat(e.target.value));
  };

  return (
    <div className="fixed bottom-[64px] md:bottom-0 left-0 right-0 z-40 backdrop-blur-md bg-stone-950/90 border-t border-emerald-500/20 px-4 py-2.5 md:py-4 shadow-2xl transition-all duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center md:justify-between gap-4">
        
        {/* Left Side (RTL -> Right Side): Recitation / Cover Info */}
        <div className="flex items-center gap-3.5 w-full md:w-1/4 shrink-0 justify-start">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${selectedReciter.avatarColor} flex items-center justify-center text-white font-bold text-lg shadow-md shrink-0 relative overflow-hidden group`}>
            {/* Visualizer waves overlay inside thumbnail when playing */}
            {isPlaying && (
              <div className="absolute inset-0 bg-stone-950/40 flex items-center justify-center gap-0.5">
                <span className="w-1 bg-amber-400 wave-bar uppercase"></span>
                <span className="w-1 bg-emerald-450 wave-bar delay-75 uppercase"></span>
                <span className="w-1 bg-amber-400 wave-bar delay-150 uppercase"></span>
              </div>
            )}
            {!isPlaying && (
              <div className="text-sm font-sans tracking-tight">
                {selectedReciter.name.split(' ').slice(0, 1)[0][0]}
              </div>
            )}
          </div>

          <div className="min-w-0 pr-1 text-right">
            <h5 className="font-bold text-sm text-stone-100 font-sans truncate">
              سورة {activeSurah.name}
            </h5>
            <p className="text-xs text-stone-400 mt-1 truncate">
              بصوت الشيخ: {selectedReciter.name}
            </p>
          </div>
        </div>

        {/* Center Side: Main Audio Controls, Timers and Slider Seekbar */}
        <div className="flex flex-col items-center w-full md:w-2/4 gap-2">
          {/* Controls button row */}
          <div className="flex items-center gap-4">
            {/* Playback speed trigger */}
            <button
              onClick={() => {
                const speeds = [1, 1.25, 1.5, 1.75, 2];
                const currentIndex = speeds.indexOf(playbackSpeed);
                const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
                onSpeedChange(nextSpeed);
              }}
              className="p-2 rounded-lg bg-stone-900/60 hover:bg-stone-850 border border-stone-800 text-stone-400 hover:text-amber-400 text-xs font-bold transition-all flex items-center gap-1 active:scale-95 shrink-0"
              title="سرعة التشغيل"
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>{playbackSpeed}x</span>
            </button>

            {/* Previous Surah button */}
            <button
              onClick={onPrev}
              className="p-2 text-stone-400 hover:text-stone-100 transition-colors disabled:opacity-40 disabled:pointer-events-none active:scale-95"
              title="السورة السابقة"
              disabled={activeSurah.id === 1}
            >
              <SkipForward className="w-5 h-5 text-right" /> {/* RTL skips forward for previous surah index */}
            </button>

            {/* Play / Pause main button */}
            <button
              onClick={onTogglePlay}
              className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center shadow-lg hover:shadow-emerald-500/25 transition-all group active:scale-95"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>

            {/* Next Surah button */}
            <button
              onClick={onNext}
              className="p-2 text-stone-400 hover:text-stone-100 transition-colors disabled:opacity-40 disabled:pointer-events-none active:scale-95"
              title="السورة التالية"
              disabled={activeSurah.id === 114}
            >
              <SkipBack className="w-5 h-5" /> {/* RTL skips backward for next surah index */}
            </button>

            {/* Loop current surah trigger */}
            <button
              onClick={onToggleRepeat}
              className={`p-2 rounded-lg transition-colors active:scale-95 ${
                isRepeating
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'text-stone-500 hover:text-stone-300'
              }`}
              title={isRepeating ? 'إيقاف تكرار السورة الحالية' : 'تكرار السورة الحالية'}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          {/* Time slider track progress bar row */}
          <div className="flex items-center gap-2.5 w-full font-mono text-[10px] text-stone-500 select-none">
            <span className="w-10 text-left shrink-0">{formattedTime(currentTime)}</span>
            
            <div className="relative flex-1 group py-2">
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeekBarChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              {/* Fake styling progress lines to align beautifully */}
              <div className="h-1.5 w-full bg-stone-800 rounded-full overflow-hidden relative">
                <div
                  style={{ width: `${currentPercent}%` }}
                  className="h-full bg-emerald-500 rounded-full group-hover:bg-amber-400 transition-colors"
                />
              </div>
              {/* Drag dot handler indicator */}
              <div
                style={{ right: `calc(${100 - currentPercent}% - 6px)` }}
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-emerald-500 rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20"
              />
            </div>

            <span className="w-10 text-right shrink-0">{formattedTime(duration)}</span>
          </div>
        </div>

        {/* Right Side: Volume & Utilities (Download / Share) */}
        <div className="flex items-center justify-end gap-4 w-full md:w-1/4 shrink-0">
          
          {/* Share with copying link */}
          <button
            onClick={handleShare}
            className={`p-2 rounded-lg transition-colors border ${
              copiedLink
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-stone-900/60 hover:bg-stone-850 text-stone-400 border-stone-800 hover:text-stone-200'
            }`}
            title="نسخ رابط التلاوة المباشر"
          >
            {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          </button>

          {/* Download trigger */}
          {!isLocal ? (
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              download={`Surah-${paddedNo}.mp3`}
              className="p-2 rounded-lg bg-stone-900/60 hover:bg-stone-850 text-stone-400 border border-stone-800 hover:text-stone-200 transition-colors"
              title="فتح رابط الملف المباشر (للتحميل)"
            >
              <Download className="w-4 h-4" />
            </a>
          ) : (
            <button
              disabled
              className="p-2 rounded-lg bg-stone-900/20 text-stone-600 border border-stone-850 cursor-not-allowed opacity-50"
              title="تلاوة محلية من تسجيلات الهاتف مباشرة"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          )}

          {/* Volume adjust row */}
          <div className="flex items-center gap-1.5 shrink-0 select-none">
            <button
              onClick={onToggleMute}
              className="p-1.5 text-stone-400 hover:text-stone-200 transition-colors"
              title={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-450" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-16 md:w-20 accent-emerald-500 h-1 rounded-lg bg-stone-800 cursor-pointer"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
