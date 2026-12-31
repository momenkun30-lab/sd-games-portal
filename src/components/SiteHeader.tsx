import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface SiteHeaderProps {
  onDownloadClick: () => void;
}

const NAV_LINKS = [
  { href: '#hero', label: 'الرئيسية' },
  { href: '#gallery', label: 'معرض الصور' },
  { href: '#details', label: 'المميزات' },
  { href: '#updates', label: 'التحديثات' },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({ onDownloadClick }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#hero"
          className="font-display text-xl font-extrabold tracking-tight text-[#D4AF37] whitespace-nowrap shrink-0 hover:text-[#E8C95F] transition-colors"
        >
          ألعاب اس دي
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#C0C0C0]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 hover:text-white transition-colors py-1 border-b border-transparent hover:border-[#D4AF37]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDownloadClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs sm:text-sm font-bold text-[#070709] bg-[#D4AF37] hover:bg-[#E8C95F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            تحميل اللعبة
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-white border border-white/15 hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="md:hidden border-t border-white/10 bg-[#070709] px-4 py-4 flex flex-col gap-2"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="py-2.5 px-2 text-base font-medium text-[#C0C0C0] hover:text-white border-b border-white/5"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onDownloadClick();
            }}
            className="mt-2 w-full py-3 bg-[#D4AF37] text-[#070709] font-bold text-sm hover:bg-[#E8C95F] transition-colors cursor-pointer"
          >
            تحميل اللعبة الآن
          </button>
        </nav>
      )}
    </header>
  );
};
