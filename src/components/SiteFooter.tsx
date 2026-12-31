import React from 'react';
import { Link } from 'react-router-dom';

export const SiteFooter: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#070709] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#C0C0C0]">
        <div className="text-center sm:text-right">
          <p className="font-display font-bold text-white mb-0.5">
            ألعاب اس دي — SD Games
          </p>
          <p className="text-xs text-[#C0C0C0]/80">
            © {new Date().getUTCFullYear()} اس دي جينيسس للتكنولوجيا الحديثة المحدودة. جميع الحقوق محفوظة.
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs sm:text-sm">
          <a href="#hero" className="hover:text-white transition-colors">
            الرئيسية
          </a>
          <a href="#gallery" className="hover:text-white transition-colors">
            الصور
          </a>
          <a href="#details" className="hover:text-white transition-colors">
            المميزات
          </a>
          <Link
            to="/admin"
            className="text-[#C0C0C0]/70 hover:text-[#D4AF37] transition-colors"
          >
            دخول الإدارة
          </Link>
        </div>
      </div>
    </footer>
  );
};
