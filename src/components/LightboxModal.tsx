import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ScreenshotItem } from '../types/game';
import { TacticalVisual } from './TacticalVisual';
import { sanitizeUrl } from '../lib/validation';

interface LightboxModalProps {
  items: ScreenshotItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null) return null;

  const current = items[activeIndex];
  const safeImg = sanitizeUrl(current.imageUrl);
  const categoryLabel =
    current.category === 'exterior' ? 'صور اللعبة من الخارج' : 'صور اللعبة من الداخل';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.titleAr}
      className="fixed inset-0 z-50 bg-[#070709]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      {/* Top Controls */}
      <div
        className="w-full max-w-6xl flex items-center justify-between gap-4 mb-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-xs text-[#D4AF37] mb-0.5">{categoryLabel}</p>
          <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
            {current.titleAr}
          </h3>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-[#C0C0C0] tabular-nums">
            {activeIndex + 1} / {items.length}
          </span>
          <button
            type="button"
            aria-label="إغلاق العرض المكبر"
            onClick={onClose}
            className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Media Frame */}
      <div
        className="relative w-full max-w-6xl aspect-video border border-[#D4AF37]/30 bg-[#0E0F13] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {safeImg ? (
          <img
            src={safeImg}
            alt={current.titleAr}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain bg-[#070709]"
          />
        ) : (
          <TacticalVisual visualKey={current.visualKey} title={current.titleAr} />
        )}

        {items.length > 1 && (
          <>
            <button
              type="button"
              aria-label="الصورة السابقة"
              onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-[#070709]/80 border border-white/25 text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <button
              type="button"
              aria-label="الصورة التالية"
              onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-[#070709]/80 border border-white/25 text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {/* Caption */}
      {current.captionAr && (
        <p
          className="mt-4 max-w-3xl text-center text-sm sm:text-base text-[#C0C0C0]"
          onClick={(e) => e.stopPropagation()}
        >
          {current.captionAr}
        </p>
      )}
    </div>
  );
};
