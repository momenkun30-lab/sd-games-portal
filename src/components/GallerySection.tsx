import React, { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import type { ScreenshotCategory, ScreenshotItem } from '../types/game';
import { TacticalVisual } from './TacticalVisual';
import { LightboxModal } from './LightboxModal';
import { sanitizeUrl } from '../lib/validation';

interface GallerySectionProps {
  screenshots: ScreenshotItem[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ screenshots }) => {
  const [activeTab, setActiveTab] = useState<ScreenshotCategory>('exterior');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleItems = screenshots.filter((item) => item.category === activeTab);
  const exteriorCount = screenshots.filter((item) => item.category === 'exterior').length;
  const interiorCount = screenshots.filter((item) => item.category === 'interior').length;

  return (
    <section
      id="gallery"
      className="py-20 sm:py-28 bg-[#070709] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mb-3">
            معرض صور اللعبة
          </h2>
          <p className="text-[#C0C0C0] text-base sm:text-lg leading-relaxed">
            استعرض لقطات ومخططات الميدان الخارجي والمواجهات داخل المباني والمركبات. اضغط على أي صورة لعرضها بالحجم الكامل.
          </p>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="تصنيفات معرض الصور"
          className="flex flex-col sm:flex-row border-b border-white/15 mb-10 gap-1 sm:gap-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'exterior'}
            onClick={() => {
              setActiveTab('exterior');
              setLightboxIndex(null);
            }}
            className={`px-6 py-4 text-sm sm:text-base font-bold text-right border-b-2 transition-colors cursor-pointer ${
              activeTab === 'exterior'
                ? 'border-[#D4AF37] text-[#D4AF37] bg-white/[0.03]'
                : 'border-transparent text-[#C0C0C0] hover:text-white'
            }`}
          >
            صور اللعبة من الخارج (القائمة والخريطة والميدان)
            <span className="mr-2 text-xs text-[#C0C0C0]/80 tabular-nums">({exteriorCount})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'interior'}
            onClick={() => {
              setActiveTab('interior');
              setLightboxIndex(null);
            }}
            className={`px-6 py-4 text-sm sm:text-base font-bold text-right border-b-2 transition-colors cursor-pointer ${
              activeTab === 'interior'
                ? 'border-[#D4AF37] text-[#D4AF37] bg-white/[0.03]'
                : 'border-transparent text-[#C0C0C0] hover:text-white'
            }`}
          >
            صور اللعبة من الداخل (المباني والمركبات والقتال)
            <span className="mr-2 text-xs text-[#C0C0C0]/80 tabular-nums">({interiorCount})</span>
          </button>
        </div>

        {/* Grid */}
        {visibleItems.length === 0 ? (
          <div className="border border-white/10 bg-[#0E0F13] py-16 px-6 text-center">
            <p className="font-display text-lg font-bold text-white mb-2">
              لا توجد صور مضافة في هذا القسم حالياً
            </p>
            <p className="text-sm text-[#C0C0C0]">
              يمكن للمشرف إضافة لقطات شاشة جديدة مباشرة من لوحة التحكم.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item, idx) => {
              const safeImg = sanitizeUrl(item.imageUrl);
              const showRealImg = Boolean(safeImg) && !failedImages[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`تكبير صورة: ${item.titleAr}`}
                  className="group text-right border border-white/10 hover:border-[#D4AF37]/60 bg-[#0E0F13] overflow-hidden transition-colors cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#070709]">
                    {showRealImg ? (
                      <img
                        src={safeImg}
                        alt={item.titleAr}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <TacticalVisual
                        visualKey={item.visualKey || (item.category === 'exterior' ? 'exterior_map' : 'interior_command')}
                        title={item.titleAr}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#070709]/0 group-hover:bg-[#070709]/40 transition-colors flex items-center justify-center"
                    >
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center w-11 h-11 bg-[#070709]/85 border border-[#D4AF37] text-[#D4AF37]">
                        <Maximize2 className="w-5 h-5" />
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-display text-base sm:text-lg font-bold text-white group-hover:text-[#D4AF37] transition-colors mb-1.5">
                      {item.titleAr}
                    </h3>
                    {item.captionAr && (
                      <p className="text-sm text-[#C0C0C0] leading-relaxed">
                        {item.captionAr}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <LightboxModal
        items={visibleItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(nextIdx) => setLightboxIndex(nextIdx)}
      />
    </section>
  );
};
