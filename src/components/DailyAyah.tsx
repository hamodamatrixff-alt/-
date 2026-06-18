/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sparkles, Copy, Check, RotateCcw } from 'lucide-react';
import { dailyVerses } from '../data/verses';
import { motion, AnimatePresence } from 'motion/react';

export default function DailyAyah() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * dailyVerses.length));
  const [copied, setCopied] = useState(false);
  const verse = dailyVerses[index];

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % dailyVerses.length);
    setCopied(false);
  };

  const handleCopy = () => {
    const textToCopy = `"${verse.text}"\n[${verse.reference}]`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950/80 via-emerald-900/50 to-stone-900/40 p-6 md:p-8 border border-emerald-500/20 gold-glow">
      {/* Decorative Islamic Geometric Pattern Overlay */}
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none select-none">
        <svg width="200" height="200" viewBox="0 0 100 100" fill="currentColor">
          <path d="M50 0 L61 35 L96 35 L68 57 L79 91 L50 70 L21 91 L32 57 L4 35 L39 35 Z" />
        </svg>
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-amber-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
            <span className="text-xs font-bold tracking-widest uppercase">آية وتأمل</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="p-2 rounded-lg bg-emerald-900/40 hover:bg-emerald-800/60 text-stone-300 hover:text-amber-400 transition-colors tooltip ripple"
              title="نسخ الآية"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={handleNext}
              className="p-2 rounded-lg bg-emerald-900/40 hover:bg-emerald-800/60 text-stone-300 hover:text-amber-400 transition-all active:scale-95"
              title="آية أخرى"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <p className="text-xl md:text-2xl text-amber-100/90 font-quran leading-relaxed text-center font-bold tracking-wide">
              {verse.text}
            </p>
            <div className="border-t border-emerald-500/10 pt-3 flex flex-col md:flex-row justify-between items-center gap-2 text-stone-400 text-xs">
              <span className="font-sans italic text-stone-300 text-center md:text-right max-w-xl md:pl-4">
                "{verse.translation}"
              </span>
              <span className="bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/10 font-bold text-amber-400 shrink-0">
                {verse.reference}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
