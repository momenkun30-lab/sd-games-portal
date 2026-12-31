import React, { useState } from 'react';
import { Trash2, Upload, Plus } from 'lucide-react';
import type { ScreenshotCategory, ScreenshotItem } from '../../types/game';
import { TacticalVisual } from '../TacticalVisual';
import { addScreenshotItem, deleteScreenshotItem, uploadScreenshotFile } from '../../lib/store';
import { sanitizeUrl, validateScreenshotInput } from '../../lib/validation';

interface ScreenshotsPanelProps {
  screenshots: ScreenshotItem[];
  onRefresh: (items: ScreenshotItem[]) => void;
}

export const ScreenshotsPanel: React.FC<ScreenshotsPanelProps> = ({
  screenshots,
  onRefresh,
}) => {
  const [category, setCategory] = useState<ScreenshotCategory>('exterior');
  const [titleAr, setTitleAr] = useState('');
  const [captionAr, setCaptionAr] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [filter, setFilter] = useState<'all' | ScreenshotCategory>('all');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setUploading(true);
    try {
      const url = await uploadScreenshotFile(file, category);
      setImageUrl(url);
      setFeedback({ type: 'ok', text: 'تم رفع الصورة إلى Firebase Storage بنجاح.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'تعذر رفع ملف الصورة.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const check = validateScreenshotInput({ titleAr, captionAr, imageUrl, category });
    if (!check.valid) {
      setFeedback({ type: 'err', text: check.error || 'بيانات الصورة غير صالحة.' });
      return;
    }

    setSaving(true);
    try {
      const created = await addScreenshotItem({
        category,
        titleAr,
        captionAr,
        imageUrl,
        order: screenshots.length + 1,
      });
      onRefresh([...screenshots, created]);
      setTitleAr('');
      setCaptionAr('');
      setImageUrl('');
      setFeedback({ type: 'ok', text: 'تمت إضافة الصورة إلى المعرض بنجاح.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'تعذر حفظ الصورة.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ScreenshotItem) => {
    setFeedback(null);
    try {
      await deleteScreenshotItem(item);
      onRefresh(screenshots.filter((s) => s.id !== item.id));
      setFeedback({ type: 'ok', text: `تم حذف الصورة "${item.titleAr}".` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'تعذر حذف الصورة.',
      });
    }
  };

  const displayed = filter === 'all'
    ? screenshots
    : screenshots.filter((s) => s.category === filter);

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-white">
          إدارة صور اللعبة
        </h2>
        <p className="text-sm text-[#C0C0C0] mt-1">
          أضف لقطات جديدة إلى قسم "من الخارج" أو "من الداخل"، أو احذف الصور القديمة.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-3.5 text-sm border ${
            feedback.type === 'ok'
              ? 'border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#E8C95F]'
              : 'border-red-400/40 bg-red-950/30 text-red-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Add Screenshot Form */}
      <form onSubmit={handleAdd} className="border border-white/10 bg-[#0E0F13] p-6 space-y-5 max-w-3xl">
        <h3 className="font-display text-lg font-bold text-white">إضافة صورة جديدة</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="shot-category" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
              التصنيف
            </label>
            <select
              id="shot-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ScreenshotCategory)}
              className="w-full px-4 py-3 bg-[#070709] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm"
            >
              <option value="exterior">صور اللعبة من الخارج</option>
              <option value="interior">صور اللعبة من الداخل</option>
            </select>
          </div>

          <div>
            <label htmlFor="shot-title" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
              عنوان الصورة
            </label>
            <input
              id="shot-title"
              type="text"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: المدخل الرئيسي للقاعدة"
              className="w-full px-4 py-3 bg-[#070709] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="shot-caption" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            وصف مختصر (اختياري)
          </label>
          <input
            id="shot-caption"
            type="text"
            value={captionAr}
            onChange={(e) => setCaptionAr(e.target.value)}
            placeholder="تفاصيل المشهد أو المهمة"
            className="w-full px-4 py-3 bg-[#070709] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="shot-url" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
              رابط الصورة المباشر
            </label>
            <input
              id="shot-url"
              type="url"
              dir="ltr"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-3 bg-[#070709] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
            />
          </div>
          <div>
            <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#D4AF37]/50 hover:border-[#D4AF37] text-sm text-[#D4AF37] cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'جاري الرفع...' : 'رفع صورة من الجهاز'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#D4AF37] hover:bg-[#E8C95F] disabled:opacity-60 text-[#070709] font-display font-extrabold text-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'جاري الإضافة...' : 'إضافة الصورة للمعرض'}</span>
        </button>
      </form>

      {/* Filter & Preview Grid */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {[
            { id: 'all' as const, label: `الكل (${screenshots.length})` },
            { id: 'exterior' as const, label: 'من الخارج' },
            { id: 'interior' as const, label: 'من الداخل' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#070709]'
                  : 'border-white/15 text-[#C0C0C0] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayed.map((item) => {
            const safeImg = sanitizeUrl(item.imageUrl);
            return (
              <div
                key={item.id}
                className="border border-white/10 bg-[#0E0F13] flex flex-col overflow-hidden"
              >
                <div className="aspect-video bg-[#070709] overflow-hidden">
                  {safeImg ? (
                    <img
                      src={safeImg}
                      alt={item.titleAr}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <TacticalVisual visualKey={item.visualKey} title={item.titleAr} />
                  )}
                </div>
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[#D4AF37] mb-0.5">
                      {item.category === 'exterior' ? 'من الخارج' : 'من الداخل'}
                    </p>
                    <h4 className="font-display text-sm font-bold text-white truncate">
                      {item.titleAr}
                    </h4>
                  </div>
                  <button
                    type="button"
                    aria-label={`حذف صورة ${item.titleAr}`}
                    onClick={() => handleDelete(item)}
                    className="w-9 h-9 inline-flex items-center justify-center border border-white/15 text-[#C0C0C0] hover:border-red-400 hover:text-red-300 transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
