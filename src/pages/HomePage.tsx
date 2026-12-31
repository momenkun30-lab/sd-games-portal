import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { HeroSection } from '../components/HeroSection';
import { GallerySection } from '../components/GallerySection';
import { DetailsSection } from '../components/DetailsSection';
import { SiteFooter } from '../components/SiteFooter';
import {
  fetchGameInfo,
  fetchScreenshots,
  recordDownloadEvent,
  subscribeDownloadStats,
} from '../lib/store';
import { normalizeDownloadUrl } from '../lib/validation';
import {
  DEFAULT_GAME_INFO,
  DEFAULT_SCREENSHOTS,
  DEFAULT_STATS,
  type DownloadStats,
  type GameInfo,
  type ScreenshotItem,
} from '../types/game';

interface Notice {
  type: 'success' | 'info';
  title: string;
  body: string;
  directUrl?: string;
}

export const HomePage: React.FC = () => {
  const [gameInfo, setGameInfo] = useState<GameInfo>(DEFAULT_GAME_INFO);
  const [stats, setStats] = useState<DownloadStats>(DEFAULT_STATS);
  const [screenshots, setScreenshots] = useState<ScreenshotItem[]>(DEFAULT_SCREENSHOTS);
  const [isDownloading, setIsDownloading] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let active = true;
    fetchGameInfo().then((res) => {
      if (active) setGameInfo(res.data);
    });
    fetchScreenshots().then((res) => {
      if (active) setScreenshots(res.items);
    });
    const unsubscribeStats = subscribeDownloadStats((nextStats) => {
      if (active) setStats(nextStats);
    });
    return () => {
      active = false;
      unsubscribeStats();
    };
  }, []);

  const handleDownload = useCallback(async () => {
    if (isDownloading) return;
    if (gameInfo.status === 'maintenance') {
      setNotice({
        type: 'info',
        title: 'اللعبة تحت الصيانة حالياً',
        body: 'نعمل حالياً على تحديث ملفات اللعبة. يرجى العودة والمحاولة لاحقاً.',
      });
      return;
    }

    setIsDownloading(true);
    try {
      const { nextStats } = await recordDownloadEvent(stats, gameInfo.version, 'storefront');
      setStats(nextStats);

      const safeUrl = normalizeDownloadUrl(gameInfo.downloadUrl);
      if (safeUrl) {
        const anchor = document.createElement('a');
        anchor.href = safeUrl;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.download = '';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);

        setNotice({
          type: 'success',
          title: 'بدأ تحميل اللعبة',
          body: `تم تسجيل التحميل (${gameInfo.version}). إذا لم يبدأ التنزيل تلقائياً، استخدم الرابط المباشر أدناه.`,
          directUrl: safeUrl,
        });
      } else {
        setNotice({
          type: 'info',
          title: 'تم تسجيل طلب التحميل في العداد المباشر',
          body: 'لم يتم تعيين رابط الملف المباشر بعد. يمكنك إضافة رابط Google Drive أو Firebase Storage أو GitHub Releases من لوحة التحكم (/admin).',
        });
      }
    } finally {
      setIsDownloading(false);
    }
  }, [gameInfo.downloadUrl, gameInfo.status, gameInfo.version, isDownloading, stats]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#070709] text-white flex flex-col">
      <SiteHeader onDownloadClick={handleDownload} />

      <main className="flex-1">
        <HeroSection
          gameInfo={gameInfo}
          stats={stats}
          isDownloading={isDownloading}
          onDownload={handleDownload}
        />
        <GallerySection screenshots={screenshots} />
        <DetailsSection gameInfo={gameInfo} onDownload={handleDownload} />
      </main>

      <SiteFooter />

      {/* Download Feedback Notification */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-50 border border-[#D4AF37]/50 bg-[#0E0F13] shadow-[0_16px_48px_rgba(0,0,0,0.75)] p-5"
        >
          <div className="flex items-start gap-3">
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-[#C0C0C0] shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <h4 className="font-display font-bold text-white text-sm mb-1">
                {notice.title}
              </h4>
              <p className="text-xs sm:text-sm text-[#C0C0C0] leading-relaxed">
                {notice.body}
              </p>
              {notice.directUrl && (
                <a
                  href={notice.directUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-3 text-xs font-bold text-[#D4AF37] underline underline-offset-4 hover:text-[#E8C95F]"
                >
                  فتح رابط التحميل المباشر
                </a>
              )}
            </div>
            <button
              type="button"
              aria-label="إغلاق الإشعار"
              onClick={() => setNotice(null)}
              className="text-[#C0C0C0] hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
