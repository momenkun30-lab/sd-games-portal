import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import type { GameInfo, GameStatus } from '../../types/game';
import { validateGameInfo } from '../../lib/validation';

interface GameInfoPanelProps {
  gameInfo: GameInfo;
  onSave: (next: GameInfo) => Promise<void>;
}

export const GameInfoPanel: React.FC<GameInfoPanelProps> = ({ gameInfo, onSave }) => {
  const [form, setForm] = useState<GameInfo>(gameInfo);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setForm(gameInfo);
  }, [gameInfo]);

  const updateField = <K extends keyof GameInfo>(key: K, value: GameInfo[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const check = validateGameInfo(form);
    if (!check.valid) {
      setFeedback({ type: 'err', text: check.error || 'بيانات اللعبة غير صالحة.' });
      return;
    }
    setSaving(true);
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error('انتهت مهلة الحفظ بعد 25 ثانية، تحقق من اتصال الإنترنت أو من تفعيل قاعدة Firestore [save-timeout]')),
          25_000
        );
      });
      await Promise.race([onSave(form), timeoutPromise]);
      setFeedback({ type: 'ok', text: 'تم حفظ البيانات بنجاح!' });
    } catch (err) {
      console.error('GameInfoPanel save failed:', err);
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: unknown }).code) : '';
      const rawMsg = err instanceof Error ? err.message : String(err);
      setFeedback({
        type: 'err',
        text: rawMsg
          ? (code && !rawMsg.includes(code) ? `${rawMsg} [${code}]` : rawMsg)
          : 'تعذر حفظ البيانات. تحقق من اتصال الإنترنت وقاعدة Firestore.',
      });
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-white">
          معلومات اللعبة والحالة
        </h2>
        <p className="text-sm text-[#C0C0C0] mt-1">
          عدّل عنوان اللعبة ووصفها وحالة التوفر وروابط التواصل الرسمية لشركة اس دي جينيسس.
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="title-ar" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            اسم اللعبة بالعربية
          </label>
          <input
            id="title-ar"
            type="text"
            value={form.titleAr}
            onChange={(e) => updateField('titleAr', e.target.value)}
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm"
          />
        </div>
        <div>
          <label htmlFor="title-en" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            اسم اللعبة بالإنجليزية
          </label>
          <input
            id="title-en"
            type="text"
            dir="ltr"
            value={form.titleEn}
            onChange={(e) => updateField('titleEn', e.target.value)}
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="game-status" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            حالة اللعبة
          </label>
          <select
            id="game-status"
            value={form.status}
            onChange={(e) => updateField('status', e.target.value as GameStatus)}
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm"
          >
            <option value="available">متاح الآن</option>
            <option value="coming_soon">قريباً</option>
            <option value="maintenance">تحت الصيانة</option>
          </select>
        </div>
        <div>
          <label htmlFor="platform-label" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            المنصات المستهدفة
          </label>
          <input
            id="platform-label"
            type="text"
            value={form.platformLabel}
            onChange={(e) => updateField('platformLabel', e.target.value)}
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="subtitle-ar" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
          العبارة التعريفية القصيرة (تظهر في الواجهة)
        </label>
        <input
          id="subtitle-ar"
          type="text"
          value={form.subtitleAr}
          onChange={(e) => updateField('subtitleAr', e.target.value)}
          className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm"
        />
      </div>

      <div>
        <label htmlFor="description-ar" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
          الوصف الكامل للعبة
        </label>
        <textarea
          id="description-ar"
          rows={4}
          value={form.descriptionAr}
          onChange={(e) => updateField('descriptionAr', e.target.value)}
          className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm leading-relaxed"
        />
      </div>

      <div>
        <label htmlFor="hero-image-url" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
          رابط صورة خلفية الواجهة الرئيسية
        </label>
        <input
          id="hero-image-url"
          type="text"
          dir="ltr"
          value={form.heroImageUrl}
          onChange={(e) => updateField('heroImageUrl', e.target.value)}
          className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-white/10">
        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            البريد الرسمي للتواصل
          </label>
          <input
            id="contact-email"
            type="email"
            dir="ltr"
            value={form.contactEmail}
            onChange={(e) => updateField('contactEmail', e.target.value)}
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
          />
        </div>
        <div>
          <label htmlFor="social-telegram" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            رابط تلغرام
          </label>
          <input
            id="social-telegram"
            type="url"
            dir="ltr"
            value={form.socialTelegram}
            onChange={(e) => updateField('socialTelegram', e.target.value)}
            placeholder="https://t.me/..."
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
          />
        </div>
        <div>
          <label htmlFor="social-youtube" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            رابط يوتيوب
          </label>
          <input
            id="social-youtube"
            type="url"
            dir="ltr"
            value={form.socialYoutube}
            onChange={(e) => updateField('socialYoutube', e.target.value)}
            placeholder="https://youtube.com/..."
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
          />
        </div>
        <div>
          <label htmlFor="social-x" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            رابط منصة X
          </label>
          <input
            id="social-x"
            type="url"
            dir="ltr"
            value={form.socialX}
            onChange={(e) => updateField('socialX', e.target.value)}
            placeholder="https://x.com/..."
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-7 py-3 bg-[#D4AF37] hover:bg-[#E8C95F] disabled:opacity-60 text-[#070709] font-display font-extrabold text-sm transition-colors cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'جاري الحفظ...' : 'حفظ معلومات اللعبة'}</span>
      </button>
    </form>
  );
};
