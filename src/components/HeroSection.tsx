import React, { useState } from 'react';
import { Download } from 'lucide-react';
import type { DownloadStats, GameInfo } from '../types/game';
import { HERO_BG_DEFAULT } from '../types/game';
import { STATUS_LABELS_AR, formatDownloadCount, sanitizeUrl } from '../lib/validation';

interface HeroSectionProps {
  gameInfo: GameInfo;
  stats: DownloadStats;
  isDownloading: boolean;
  onDownload: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  gameInfo,
  stats,
  isDownloading,
  onDownload,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const bgUrl = imgFailed
    ? HERO_BG_DEFAULT
    : sanitizeUrl(gameInfo.heroImageUrl) || HERO_BG_DEFAULT;

  const statusText = STATUS_LABELS_AR[gameInfo.status] ?? 'متاح الآن';
  const isDisabled = gameInfo.status === 'maintenance' || isDownloading;

  return (
    <section
      id="hero"
      className="relative min-h-[calc(100vh-4rem)] w-full flex items-center justify-center overflow-hidden bg-[#070709]"
    >
      {/* Tactical Airfield Backdrop */}
      <img
        src={bgUrl}
        alt="خلفية قاعدة القضارف الجوية التكتيكية"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />

      {/* Measured contrast scrim preserving the metallic outer frame and jets */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#070709]/65 via-[#070709]/35 to-[#070709]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,7,9,0.58)_0%,rgba(7,7,9,0.18)_62%,rgba(7,7,9,0.55)_100%)]"
      />

      {/* Centered Hero Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-14 sm:py-20 text-center flex flex-col items-center">
        {/* Prominent Live Downloads Counter at the TOP */}
        <div
          data-testid="live-download-counter"
          className="mb-8 sm:mb-10 px-7 py-4 sm:px-10 sm:py-5 border border-[#D4AF37]/50 bg-[#070709]/85 backdrop-blur-sm shadow-[0_0_40px_rgba(212,175,55,0.16)]"
        >
          <p className="text-xs sm:text-sm font-medium text-[#C0C0C0] mb-1">
            إجمالي التحميلات المباشرة
          </p>
          <div className="font-display text-5xl sm:text-6xl font-extrabold text-[#D4AF37] tabular-nums leading-none tracking-tight">
            <span aria-live="polite" data-testid="download-count-value">
              {formatDownloadCount(stats.totalDownloads)}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#C0C0C0] tabular-nums">
            تحميلات اليوم: {formatDownloadCount(stats.todayDownloads)}
          </p>
        </div>

        {/* Studio Attribution */}
        <p className="text-xs sm:text-sm text-[#C0C0C0] mb-3 tracking-wide">
          اس دي جينيسس للتكنولوجيا الحديثة المحدودة
        </p>

        {/* Main Game Title */}
        <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-white leading-[1.15] [text-wrap:balance] mb-3">
          {gameInfo.titleAr}
        </h1>
        <p
          dir="ltr"
          className="font-display text-base sm:text-xl font-bold tracking-[0.18em] text-[#D4AF37] mb-5"
        >
          {gameInfo.titleEn}
        </p>

        <p className="max-w-2xl text-base sm:text-lg text-[#C0C0C0] leading-relaxed mb-7">
          {gameInfo.subtitleAr || gameInfo.descriptionAr}
        </p>

        {/* Clean Unboxed Metadata Row (Zero Pills) */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-sm text-white/90 mb-9 tabular-nums">
          <span>الإصدار {gameInfo.version}</span>
          <span aria-hidden="true" className="text-[#D4AF37]">·</span>
          <span>الحجم {gameInfo.fileSize}</span>
          <span aria-hidden="true" className="text-[#D4AF37]">·</span>
          <span className="text-[#D4AF37] font-medium">{statusText}</span>
        </div>

        {/* Primary Glowing Gold Download CTA */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <button
            type="button"
            disabled={isDisabled}
            onClick={onDownload}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 py-4 bg-[#D4AF37] hover:bg-[#E8C95F] disabled:opacity-60 disabled:cursor-not-allowed text-[#070709] font-display font-extrabold text-base sm:text-lg shadow-[0_0_32px_rgba(212,175,55,0.42)] hover:shadow-[0_0_42px_rgba(232,201,95,0.58)] transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-5 h-5 shrink-0" />
            <span>{isDownloading ? 'جاري بدء التحميل...' : 'تحميل اللعبة الآن'}</span>
          </button>

          <a
            href="#gallery"
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 border border-[#C0C0C0]/40 hover:border-[#D4AF37] text-white hover:text-[#D4AF37] font-bold text-sm sm:text-base transition-colors whitespace-nowrap"
          >
            استعراض صور اللعبة
          </a>
        </div>
      </div>
    </section>
  );
};
