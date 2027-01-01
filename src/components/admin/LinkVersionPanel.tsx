import React, { useState, useEffect } from 'react';
import { ExternalLink, Save } from 'lucide-react';
import type { GameInfo } from '../../types/game';
import { firebaseProjectId } from '../../lib/firebase';
import { normalizeDownloadUrl, validateGameInfo } from '../../lib/validation';

interface LinkVersionPanelProps {
  gameInfo: GameInfo;
  onSave: (next: GameInfo) => Promise<void>;
}

export const LinkVersionPanel: React.FC<LinkVersionPanelProps> = ({ gameInfo, onSave }) => {
  const [downloadUrl, setDownloadUrl] = useState(gameInfo.downloadUrl);
  const [version, setVersion] = useState(gameInfo.version);
  const [fileSize, setFileSize] = useState(gameInfo.fileSize);
  const [releaseNotes, setReleaseNotes] = useState(gameInfo.releaseNotes);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setDownloadUrl(gameInfo.downloadUrl);
    setVersion(gameInfo.version);
    setFileSize(gameInfo.fileSize);
    setReleaseNotes(gameInfo.releaseNotes);
  }, [gameInfo]);

  const normalizedPreview = normalizeDownloadUrl(downloadUrl);
  const wasConvertedFromDrive =
    Boolean(downloadUrl.trim()) &&
    normalizedPreview !== downloadUrl.trim() &&
    normalizedPreview.includes('drive.google.com/uc?export=download');

  const storageConsoleUrl = firebaseProjectId
    ? `https://console.firebase.google.com/project/${firebaseProjectId}/storage`
    : 'https://console.firebase.google.com';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const finalUrl = normalizeDownloadUrl(downloadUrl) || downloadUrl.trim();
    const candidate: GameInfo = {
      ...gameInfo,
      downloadUrl: finalUrl,
      version,
      fileSize,
      releaseNotes,
    };
    const check = validateGameInfo(candidate);
    if (!check.valid) {
      setFeedback({ type: 'err', text: check.error || 'بيانات غير صالحة.' });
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
      await Promise.race([onSave(candidate), timeoutPromise]);
      setDownloadUrl(finalUrl);
      setFeedback({
        type: 'ok',
        text: wasConvertedFromDrive
          ? 'تم حفظ البيانات بنجاح! وتم تحويل رابط Google Drive إلى رابط تحميل مباشر.'
          : 'تم حفظ البيانات بنجاح!',
      });
    } catch (err) {
      console.error('LinkVersionPanel save failed:', err);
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
          رابط التحميل والإصدار
        </h2>
        <p className="text-sm text-[#C0C0C0] mt-1">
          ارفع ملف اللعبة أولاً في إحدى المنصات أدناه، ثم الصق الرابط هنا واضغط «حفظ التغييرات».
        </p>
      </div>

      {/* Ready-to-click Upload Destinations */}
      <div className="border border-[#D4AF37]/30 bg-[#0E0F13] p-5">
        <p className="text-xs font-bold text-[#D4AF37] mb-3">
          روابط جاهزة لرفع ملف اللعبة (.apk / .zip / .exe)
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/new"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4AF37] hover:bg-[#E8C95F] text-[#070709] text-xs font-extrabold transition-colors"
          >
            <span>رفع على GitHub (حتى 2GB مجاناً)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://drive.google.com/drive/my-drive"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/20 hover:border-[#D4AF37] text-white hover:text-[#D4AF37] text-xs font-bold transition-colors"
          >
            <span>رفع على Google Drive</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={storageConsoleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/20 hover:border-[#D4AF37] text-white hover:text-[#D4AF37] text-xs font-bold transition-colors"
          >
            <span>فتح Firebase Storage</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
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

      <div>
        <label htmlFor="download-url" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
          رابط التحميل المباشر (HTTPS)
        </label>
        <input
          id="download-url"
          type="url"
          dir="ltr"
          value={downloadUrl}
          onChange={(e) => setDownloadUrl(e.target.value)}
          placeholder="https://github.com/sd-genesis/gedaref/releases/download/v1.0/GedarefZeroHour.zip"
          className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
        />
        {wasConvertedFromDrive && (
          <p className="mt-2 text-xs text-[#D4AF37]">
            تم رصد رابط Google Drive — سيتم تحويله تلقائياً إلى رابط تحميل مباشر عند الحفظ.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="game-version" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            رقم الإصدار
          </label>
          <input
            id="game-version"
            type="text"
            dir="ltr"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            placeholder="v1.0"
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-right"
          />
        </div>
        <div>
          <label htmlFor="file-size" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
            حجم الملف
          </label>
          <input
            id="file-size"
            type="text"
            dir="ltr"
            value={fileSize}
            onChange={(e) => setFileSize(e.target.value)}
            placeholder="1.8 GB"
            className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-right"
          />
        </div>
      </div>

      <div>
        <label htmlFor="release-notes" className="block text-sm font-medium text-[#C0C0C0] mb-1.5">
          الجديد في التحديث (سطر لكل نقطة)
        </label>
        <textarea
          id="release-notes"
          rows={6}
          value={releaseNotes}
          onChange={(e) => setReleaseNotes(e.target.value)}
          className="w-full px-4 py-3 bg-[#0E0F13] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm leading-relaxed"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-7 py-3 bg-[#D4AF37] hover:bg-[#E8C95F] disabled:opacity-60 text-[#070709] font-display font-extrabold text-sm transition-colors cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}</span>
      </button>
    </form>
  );
};
