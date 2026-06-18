/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  UserCheck, 
  Plus, 
  Trash2, 
  Globe, 
  Sparkles, 
  X, 
  HelpCircle,
  FolderHeart,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Settings
} from 'lucide-react';
import { Reciter } from '../types';
import { reciters as defaultReciters } from '../data/reciters';
import { motion, AnimatePresence } from 'motion/react';
import PhoneRecordingsStudio from './PhoneRecordingsStudio';

interface RecitersListProps {
  selectedReciter: Reciter;
  onSelectReciter: (reciter: Reciter) => void;
  customReciters: Reciter[];
  onAddCustomReciter: (newReciter: Omit<Reciter, 'id' | 'avatarColor'>) => void;
  onDeleteCustomReciter: (id: string) => void;
  onRefreshPlayer?: () => void;
}

export default function RecitersList({ 
  selectedReciter, 
  onSelectReciter,
  customReciters,
  onAddCustomReciter,
  onDeleteCustomReciter,
  onRefreshPlayer
}: RecitersListProps) {
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  
  // Custom Reciter Form state
  const [newName, setNewName] = useState('');
  const [newServerUrl, setNewServerUrl] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [formError, setFormError] = useState('');
  const [sourceType, setSourceType] = useState<'server' | 'local'>('server');
  const [studioReciter, setStudioReciter] = useState<Reciter | null>(null);

  // Combine default and custom reciters
  const combinedReciters = [...defaultReciters, ...customReciters];

  const filteredReciters = combinedReciters.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setFormError('يرجى تحديد اسم القارئ.');
      return;
    }
    
    let serverUrlResult = '';
    if (sourceType === 'server') {
      if (!newServerUrl.trim()) {
        setFormError('الرجاء إدخال رابط الخادم الصوتي.');
        return;
      }
      if (!newServerUrl.trim().startsWith('http://') && !newServerUrl.trim().startsWith('https://')) {
        setFormError('يجب أن يبدأ رابط الخادم بـ http:// أو https://');
        return;
      }
      // Auto-append trailing slash if missing and clean space
      let cleanedUrl = newServerUrl.trim();
      if (!cleanedUrl.endsWith('/')) {
        cleanedUrl += '/';
      }
      serverUrlResult = cleanedUrl;
    } else {
      serverUrlResult = 'local_recordings://';
    }

    onAddCustomReciter({
      name: newName.trim(),
      serverUrl: serverUrlResult,
      description: newDesc.trim() || (sourceType === 'local' ? 'مصحف تلاوات خاصة مخزنة محلياً ومنقولة من هاتفي مباشرة.' : 'تسجيل تلاوات خاصة مرفوعة ومنسقة للقارئ مجهول الهوية عالمياً.')
    });

    // Reset form states
    setNewName('');
    setNewServerUrl('');
    setNewDesc('');
    setFormError('');
    setSourceType('server');
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col h-full bg-stone-900/40 rounded-2xl border border-emerald-500/10 p-5 space-y-4">
      
      {/* Search Header and Action Toggle */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-stone-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            قائمة القُرّاء والمُسجِّلين
          </h3>
          
          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setFormError('');
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 active:scale-95 border ${
              showAddForm 
                ? 'bg-rose-950/20 text-rose-450 border-rose-500/20' 
                : 'bg-emerald-500/10 text-emerald-450 border-emerald-500/10 hover:bg-emerald-500/20'
            }`}
            title="إضافة تسجيل خاص أو قارئ غير مشهور"
          >
            {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showAddForm ? 'إلغاء' : 'إضافة قارئ'}</span>
          </button>
        </div>

        {/* Form to add a recorded/unrecognized custom reciter */}
        <AnimatePresence>
          {showAddForm && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onSubmit={handleSubmit}
              className="bg-stone-950/80 p-4 rounded-xl border border-emerald-500/15 space-y-3 overflow-hidden font-sans text-right"
            >
              <div className="flex items-center justify-between border-b border-stone-850 pb-2">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  تسجيل قارئ جديد مخصص
                </span>
                
                <button
                  type="button"
                  onClick={() => setShowHelp(!showHelp)}
                  className="p-1 text-stone-400 hover:text-stone-250 transition-colors"
                  title="كيف يعمل هذا؟"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>

              {showHelp && (
                <div className="p-2.5 bg-emerald-950/20 rounded-lg text-[11px] text-stone-300 leading-relaxed border border-emerald-500/5 space-y-1">
                  <p className="font-semibold text-emerald-400">💡 آلية عمل التشغيل التلقائي:</p>
                  <p>
                    يقوم التطبيق بالبحث في المجلد المرفوع (رابط الخادم) عن ملفات السور مرقمة بثلاثة خانات من <code className="font-mono bg-stone-950 px-1 py-0.5 rounded text-amber-300">001.mp3</code> إلى <code className="font-mono bg-stone-950 px-1 py-0.5 rounded text-amber-300">114.mp3</code>.
                  </p>
                  <p>
                    مثال: إذا كان الخادم <code className="break-all font-mono text-[9px] text-stone-400">https://site.com/quran/Yasser/</code>، سيتم تلقائياً تشغيل الفاتحة كـ <code className="break-all font-mono text-[9px] text-amber-200">https://site.com/quran/Yasser/001.mp3</code>.
                  </p>
                </div>
              )}

              {formError && (
                <div className="p-2 bg-rose-950/20 text-rose-450 rounded-lg text-xs font-bold border border-rose-500/10 text-center">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] text-stone-400 block font-semibold">اسم القارئ / المسجل:</label>
                <input
                  type="text"
                  placeholder="مثال: القارئ عبد الحليم (تسجيل صلاة القيام)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 rounded-lg px-2.5 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Source Type Selection for developer phone files & cloud links */}
              <div className="space-y-1.5 pt-1">
                <label className="text-[10px] text-stone-400 block font-semibold">نوع مصدر ملفات الصوت:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSourceType('server')}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center border cursor-pointer ${
                      sourceType === 'server'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-black'
                        : 'bg-stone-900 text-stone-400 border-stone-800'
                    }`}
                  >
                    رابط خادم إنترنت
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceType('local')}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center border cursor-pointer ${
                      sourceType === 'local'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-black'
                        : 'bg-stone-900 text-stone-400 border-stone-800'
                    }`}
                  >
                    تسجيلات من هاتفي 📱
                  </button>
                </div>
              </div>

              {sourceType === 'server' ? (
                <div className="space-y-1">
                  <label className="text-[10px] text-stone-400 block font-semibold">رابط خادم الصوتيات (URL):</label>
                  <div className="relative">
                    <input
                      type="url"
                      placeholder="https://server.com/audios/reciter-folder/"
                      value={newServerUrl}
                      onChange={(e) => setNewServerUrl(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-800 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-left font-mono text-stone-300 focus:outline-none focus:border-emerald-500 transition-colors"
                      dir="ltr"
                    />
                    <Globe className="w-3.5 h-3.5 text-stone-550 absolute left-2.5 right-auto top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              ) : (
                <div className="p-2.5 bg-emerald-950/15 border border-emerald-500/10 rounded-lg text-[11px] text-stone-300 leading-relaxed font-sans text-center">
                  📱 <span className="font-bold text-emerald-400">تسجيلات الهاتف الخاصة:</span> بعد حفظ القارئ، ستتمكن من تحميل ملفات الـ MP3 مباشرة من ذاكرة هاتفك المحمول لكل سورة تود الاستماع إليها!
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] text-stone-400 block font-semibold">نبذة / وصف التسجيل (اختياري):</label>
                <input
                  type="text"
                  placeholder="مثال: إمام مسجد الفرقان، مسجل في ليالي رمضان ١٤٤٧هـ"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 rounded-lg px-2.5 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold rounded-lg text-xs transition-all active:scale-95 shrink-0"
              >
                حفظ وإضافة القارئ
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Live Filter Search Input */}
        <div className="relative font-sans">
          <input
            type="text"
            placeholder="ابحث عن قارئ أو تسجيل مخصص..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-3 pr-10 py-2.5 bg-[#0a110f]/70 rounded-xl border border-emerald-500/15 focus:border-emerald-500 focus:outline-none text-stone-200 placeholder-stone-500 text-sm transition-all text-right"
          />
          <Search className="w-4 h-4 text-stone-500 absolute left-auto right-3.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Local phone recordings controller widget (Fulfills the user's specific request with maximum beauty!) */}
        {selectedReciter.serverUrl === 'local_recordings://' && (
          <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-2 select-none animate-fadeIn">
            <div className="flex items-center gap-1.5 justify-end">
              <span className="text-xs font-black text-amber-300">القارئ النشط يقرأ من تسجيلات هاتفك!</span>
              <Smartphone className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-[10px] text-stone-400 leading-relaxed text-right font-sans">
              يمكنك ربط تلاوات وتسجيلات هاتفك لكل سورة لتشغيلها تلقائيًا داخل هذا التطبيق.
            </p>
            <button
              type="button"
              onClick={() => setStudioReciter(selectedReciter)}
              className="w-full py-1.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-black rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 animate-spin-slow" />
              <span>دخول استوديو تسجيلات الهاتف</span>
            </button>
          </div>
        )}
      </div>

      {/* Reciters List Grid Container */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 max-h-[500px]">
        {filteredReciters.length > 0 ? (
          filteredReciters.map((reciter) => {
            const isSelected = reciter.id === selectedReciter.id;
            const isCustom = reciter.id.startsWith('custom_');

            return (
              <div
                key={reciter.id}
                className={`relative group/row overflow-hidden rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-emerald-950/40 border-emerald-500/30'
                    : 'bg-stone-900/20 border-stone-800 hover:bg-stone-900/60 hover:border-emerald-500/10'
                }`}
              >
                
                {/* Main list item action button */}
                <button
                  onClick={() => onSelectReciter(reciter)}
                  className="w-full text-right p-3.5 flex items-start gap-3.5 relative overflow-hidden"
                >
                  {/* Background decorative shine on hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/3 to-emerald-500/0 translate-x-full group-hover/row:translate-x-[-100%] transition-transform duration-1000 ease-out pointer-events-none" />

                  {/* Avatar Initial Letters / Gradient Cover */}
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${reciter.avatarColor} shrink-0 flex items-center justify-center text-white font-bold text-lg shadow-sm tracking-wide relative`}
                  >
                    {isCustom ? (
                      <FolderHeart className="w-5 h-5 text-amber-100" />
                    ) : (
                      reciter.name.split(' ').slice(0, 2).map((n) => n[0]).join('')
                    )}
                    
                    {isSelected && (
                      <span className="absolute -bottom-1 -left-1 w-4 h-4 bg-emerald-500 border-2 border-stone-900 rounded-full flex items-center justify-center">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                      </span>
                    )}
                  </div>

                  {/* Info text fields */}
                  <div className="flex-1 min-w-0 pr-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <p className={`font-bold text-sm truncate transition-colors ${isSelected ? 'text-amber-400' : 'text-stone-200 group-hover/row:text-stone-100'}`}>
                        {reciter.name}
                      </p>
                      
                      {/* Highlight badges */}
                      {isCustom ? (
                        reciter.serverUrl === 'local_recordings://' ? (
                          <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-1.5 py-0.5 rounded shrink-0">
                            تسجيلات الهاتف 📱
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold text-amber-400 bg-amber-950/30 border border-amber-500/10 px-1.5 py-0.5 rounded shrink-0">
                            قارئ مسجل
                          </span>
                        )
                      ) : (
                        isSelected && <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </div>
                    
                    <p className="text-xs text-stone-400 font-sans mt-1 line-clamp-2 leading-relaxed">
                      {reciter.description}
                    </p>
                    
                    {isCustom && (
                      <span className="text-[10px] font-sans text-stone-500 truncate block mt-1 hover:text-stone-300 transition-colors" title={reciter.serverUrl}>
                        {reciter.serverUrl === 'local_recordings://' ? '📱 مخزنة سرياً بذاكرة الهاتف' : `📁 ${reciter.serverUrl}`}
                      </span>
                    )}
                  </div>
                </button>

                {/* Settings / trash layout for custom reciters */}
                <div className="absolute left-3 top-3.5 flex items-center gap-1 opacity-0 group-hover/row:opacity-100 transition-all z-20 shrink-0">
                  {isCustom && reciter.serverUrl === 'local_recordings://' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setStudioReciter(reciter);
                      }}
                      className="p-1.5 text-stone-400 hover:text-emerald-400 rounded-lg hover:bg-emerald-950/20 transition-all"
                      title="إدارة وتحميل تسجيلات الهاتف لهذا القارئ"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  )}

                  {isCustom && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`هل أنت متأكد من رغبتك في إزالة القارئ الخاص: ${reciter.name}؟`)) {
                          onDeleteCustomReciter(reciter.id);
                        }
                      }}
                      className="p-1.5 text-stone-500 hover:text-rose-450 rounded-lg hover:bg-rose-950/30 transition-all"
                      title="حذف هذا القارئ من مكتبتك المخصصة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

              </div>
            );
          })
        ) : (
          <div className="text-center py-8 text-stone-500 text-sm font-sans">
            لم يتم العثور على قراء مطابقين لـ "{search}"
          </div>
        )}
      </div>

      {/* Phone Recordings Studio Overlay Modal */}
      {studioReciter && (
        <PhoneRecordingsStudio
          reciter={studioReciter}
          onClose={() => setStudioReciter(null)}
          onRefreshPlayer={onRefreshPlayer}
        />
      )}

    </div>
  );
}
