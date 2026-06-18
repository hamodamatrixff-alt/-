/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Upload, 
  Trash2, 
  FileAudio, 
  Check, 
  Sparkles,
  Smartphone,
  Search,
  BookOpen,
  Info
} from 'lucide-react';
import { Reciter } from '../types';
import { surahs } from '../data/surahs';
import { 
  saveLocalRecording, 
  deleteLocalRecording, 
  listLocalRecordingsForReciter 
} from '../utils/localAudioStore';

interface PhoneRecordingsStudioProps {
  reciter: Reciter;
  onClose: () => void;
  onRefreshPlayer?: () => void;
}

export default function PhoneRecordingsStudio({ 
  reciter, 
  onClose,
  onRefreshPlayer 
}: PhoneRecordingsStudioProps) {
  const [uploadedSurahIds, setUploadedSurahIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Load list of uploaded surahs on mount or reciter change
  useEffect(() => {
    async function loadRecordings() {
      setLoading(true);
      try {
        const ids = await listLocalRecordingsForReciter(reciter.id);
        setUploadedSurahIds(ids);
      } catch (err) {
        console.error('Error loading local recordings checklist:', err);
      } finally {
        setLoading(false);
      }
    }
    loadRecordings();
  }, [reciter.id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, surahId: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate if audio format
    if (!file.type.startsWith('audio/')) {
      showMsg('تنبيه: الملف المختار قد لا يكون ملفاً صوتياً متوافقاً. يرجى اختيار ملف صوتي (مثل MP3 أو M4A).', 'error');
    }

    try {
      await saveLocalRecording(reciter.id, surahId, file);
      setUploadedSurahIds(prev => [...prev, surahId]);
      showMsg(`تم تحميل ملف سورة ${surahs.find(s => s.id === surahId)?.name} من هاتفك بنجاح!`, 'success');
      
      if (onRefreshPlayer) {
        onRefreshPlayer();
      }
    } catch (err) {
      console.error(err);
      showMsg('عذراً، فشل تخزين ملف الصوت في الذاكرة المحلية لهاتفك.', 'error');
    }
  };

  const handleDelete = async (surahId: number) => {
    const surahName = surahs.find(s => s.id === surahId)?.name || '';
    if (!window.confirm(`هل تريد حذف التسجيل الصوتي الخاص بسورة ${surahName}؟`)) {
      return;
    }

    try {
      await deleteLocalRecording(reciter.id, surahId);
      setUploadedSurahIds(prev => prev.filter(id => id !== surahId));
      showMsg(`تم حذف تسجيل سورة ${surahName} بنجاح.`, 'success');
      
      if (onRefreshPlayer) {
        onRefreshPlayer();
      }
    } catch (err) {
      console.error(err);
      showMsg('عذراً، حدث خطأ أثناء حذف التسجيل.', 'error');
    }
  };

  const showMsg = (text: string, type: 'success' | 'error') => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
  };

  const filteredSurahs = surahs.filter(s => 
    s.name.includes(searchQuery) || 
    s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.id.toString() === searchQuery
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4 antialiased text-right scrollbar-none">
      <div className="w-full max-w-2xl bg-stone-900 border border-emerald-500/15 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header section */}
        <div className="p-4 border-b border-stone-800 bg-[#0c1613] flex items-center justify-between">
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-stone-800/60 text-stone-400 hover:text-stone-200 transition-all active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <div>
              <h3 className="text-sm md:text-base font-black text-amber-400 flex items-center gap-1.5 justify-end">
                <span>استوديو تسجيلات الهاتف الخاصة</span>
                <Smartphone className="w-4 h-4 text-emerald-400" />
              </h3>
              <p className="text-[11px] text-stone-400 mt-0.5">
                إدارة الملفات الصوتية المسجلة بهاتفك للقارئ: <span className="text-stone-200 font-bold">{reciter.name}</span>
              </p>
            </div>
            
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/20 border border-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
              <FileAudio className="w-5 h-5 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Info panel */}
        <div className="bg-emerald-950/20 border-b border-emerald-500/5 px-4 py-3 text-xs text-stone-300 leading-relaxed font-sans space-y-1">
          <p className="flex items-center gap-1 justify-end text-emerald-450 font-bold mb-1">
            <span>كيف يعمل استوديو تشغيل تسجيلات هاتفك المطور؟</span>
            <Info className="w-3.5 h-3.5" />
          </p>
          <p>
            مرحباً بك! كونك تمتلك تسجيلات تلاوات خاصة على جهازك (سواء كانت بصوتك، أو بصوت إمام مسجدك، أو أي تسجيلات صوتية)، يمكنك فوراً ربط كل سورة بملف الصوت المقابل لها عبر زر الاختيار أدناه.
          </p>
          <p className="text-amber-300 font-medium">
            🔒 يتم تخزين الصوتيات محلياً وآمنًا على هاتفك المحمول عبر متصفحك مباشرة بشكل دائم دون استهلاك أي إنترنت!
          </p>
        </div>

        {/* Msg notification toast banner */}
        {statusMessage && (
          <div className={`p-3 text-xs font-bold border-b transition-all text-center ${
            statusMessage.type === 'success' 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' 
              : 'bg-rose-950/20 text-rose-450 border-rose-500/10'
          }`}>
            {statusMessage.text}
          </div>
        )}

        {/* Search filter bar */}
        <div className="p-3 bg-stone-900 border-b border-stone-850 flex flex-col sm:flex-row items-center justify-between gap-3 font-sans">
          <div className="text-[11px] text-emerald-400 bg-emerald-900/10 border border-emerald-500/10 px-3 py-1.5 rounded-lg shrink-0 font-bold">
            عدد السور المسجلة: {uploadedSurahIds.length} من أصل 114 سورة
          </div>

          <div className="relative w-full sm:max-w-xs">
            <input
              type="text"
              placeholder="ابحث برقم السورة أو اسمها..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-9 py-1.5 bg-stone-950 rounded-lg border border-stone-800 focus:border-emerald-500 focus:outline-none text-stone-250 text-xs text-right placeholder-stone-500 transition-all"
            />
            <Search className="w-3.5 h-3.5 text-stone-500 absolute left-auto right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Main list segment */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#0a110f]/40">
          {loading ? (
            <div className="text-center py-12 text-stone-500 text-xs font-sans">
              جاري فحص الذاكرة وقراءة سجلات السور...
            </div>
          ) : filteredSurahs.length > 0 ? (
            filteredSurahs.map((surah) => {
              const isUploaded = uploadedSurahIds.includes(surah.id);
              
              return (
                <div 
                  key={surah.id} 
                  className={`flex items-center justify-between p-3 rounded-xl border font-sans text-right transition-colors ${
                    isUploaded 
                      ? 'bg-emerald-950/10 border-emerald-500/20 hover:bg-emerald-950/15' 
                      : 'bg-stone-900/40 border-stone-850 hover:bg-stone-900/80'
                  }`}
                >
                  {/* Left Side elements: Actions controls */}
                  <div className="flex items-center gap-2">
                    {isUploaded ? (
                      <div className="flex items-center gap-1.5">
                        <span className="hidden sm:inline text-[10px] text-emerald-450 bg-emerald-505/10 px-2 py-0.5 rounded-md font-bold">
                          جاهز بالهاتف 📱
                        </span>
                        
                        <button
                          onClick={() => handleDelete(surah.id)}
                          className="p-1.5 text-stone-500 hover:text-rose-455 hover:bg-rose-950/20 rounded-lg transition-colors"
                          title="حذف هذا الملف الصوتي من هاتفك"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={(e) => handleFileUpload(e, surah.id)}
                          className="hidden"
                        />
                        <div className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-stone-950 hover:bg-emerald-400 font-extrabold rounded-lg text-xs transition-colors shadow-sm select-none">
                          <Upload className="w-3.5 h-3.5" />
                          <span>اختر ملف الصوت</span>
                        </div>
                      </label>
                    )}
                  </div>

                  {/* Right Side elements: Surah specifications */}
                  <div className="flex items-center gap-2.5">
                    <div className="text-right">
                      <p className="font-bold text-xs text-stone-100 flex items-center gap-1.5 justify-end">
                        {isUploaded && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-455 inline-block"></span>
                        )}
                        <span>سورة {surah.name}</span>
                      </p>
                      <p className="text-[10px] text-stone-500 mt-0.5">
                        {surah.typeAr} • {surah.versesCount} آيات
                      </p>
                    </div>

                    <div className="w-7 h-7 rounded-lg bg-stone-950 border border-stone-850 flex items-center justify-center text-[11px] font-mono font-bold text-stone-400 shrink-0 select-none">
                      {surah.id}
                    </div>
                  </div>

                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-stone-500 text-xs font-sans">
              لم يتم العثور على أي سورة مطابقة لبحثك "{searchQuery}"
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-stone-800 bg-[#0c1613] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-stone-800 hover:bg-stone-750 text-stone-300 rounded-lg text-xs font-bold transition-all active:scale-95"
          >
            إغلاق الاستوديو
          </button>
        </div>

      </div>
    </div>
  );
}
