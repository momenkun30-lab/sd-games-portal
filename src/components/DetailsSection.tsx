import React from 'react';
import { Download, ExternalLink, Mail } from 'lucide-react';
import type { GameInfo } from '../types/game';
import { parseReleaseNotes, sanitizeUrl } from '../lib/validation';

interface DetailsSectionProps {
  gameInfo: GameInfo;
  onDownload: () => void;
}

const FEATURES = [
  {
    num: '01.',
    title: 'بيئة القضارف الميدانية ثلاثية الأبعاد',
    body: 'خرائط مستوحاة من التضاريس الصحراوية والقاعدة الجوية والحظائر العسكرية بإضاءة ليلية دقيقة وتفاصيل بصرية واقعية.',
  },
  {
    num: '02.',
    title: 'قتال تكتيكي داخل المباني والمنشآت',
    body: 'تصميم داخلي متكامل للمباني وغرف القيادة والممرات يتيح تكتيكات الاشتباك القريب والتغطية المتعددة.',
  },
  {
    num: '03.',
    title: 'المركبات والآليات العسكرية',
    body: 'قيادة وتنقل بالمركبات المدرعة داخل محيط القاعدة ومسارات الإمداد لتنفيذ المهام الميدانية بكفاءة.',
  },
  {
    num: '04.',
    title: 'تحديثات مستمرة ودعم مباشر',
    body: 'منصة توزيع رسمية من شركة اس دي جينيسس تضمن وصول أحدث الإصدارات والملفات مباشرة دون وسطاء.',
  },
];

const SYSTEM_REQUIREMENTS = [
  { label: 'نظام التشغيل', min: 'Windows 10 (64-bit)', rec: 'Windows 11 (64-bit)' },
  { label: 'المعالج (CPU)', min: 'Intel Core i5 / Ryzen 5', rec: 'Intel Core i7 / Ryzen 7' },
  { label: 'الذاكرة العشوائية (RAM)', min: '8 GB', rec: '16 GB' },
  { label: 'بطاقة الرسوميات (GPU)', min: 'GTX 1050 Ti / 4 GB VRAM', rec: 'RTX 2060 / 6 GB VRAM' },
  { label: 'مساحة التخزين', min: '4 GB متاحة', rec: '6 GB SSD' },
];

export const DetailsSection: React.FC<DetailsSectionProps> = ({ gameInfo, onDownload }) => {
  const notes = parseReleaseNotes(gameInfo.releaseNotes);
  const website = sanitizeUrl(gameInfo.websiteUrl);
  const telegram = sanitizeUrl(gameInfo.socialTelegram);
  const youtube = sanitizeUrl(gameInfo.socialYoutube);
  const socialX = sanitizeUrl(gameInfo.socialX);

  const socialLinks = [
    { label: 'الموقع الرسمي', href: website },
    { label: 'تلغرام', href: telegram },
    { label: 'يوتيوب', href: youtube },
    { label: 'منصة X', href: socialX },
  ].filter((item) => Boolean(item.href));

  return (
    <>
      {/* Game Overview & Features */}
      <section
        id="details"
        className="py-20 sm:py-28 bg-[#0E0F13] border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Right Column: Editorial Overview */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mb-5 [text-wrap:balance]">
              عن {gameInfo.titleAr}
            </h2>
            <p className="text-[#C0C0C0] text-base sm:text-lg leading-relaxed mb-8">
              {gameInfo.descriptionAr}
            </p>
            <div className="border-t border-white/10 pt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#C0C0C0]">الشركة المطورة</span>
                <span className="text-white font-medium text-left">
                  اس دي جينيسس للتكنولوجيا الحديثة
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#C0C0C0]">المنصات المستهدفة</span>
                <span className="text-white font-medium text-left">
                  {gameInfo.platformLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#C0C0C0]">الإصدار الحالي</span>
                <span className="text-[#D4AF37] font-bold tabular-nums">{gameInfo.version}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#C0C0C0]">حجم التنزيل</span>
                <span className="text-white font-medium tabular-nums">{gameInfo.fileSize}</span>
              </div>
            </div>
          </div>

          {/* Left Column: Numbered Tactical Features */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10 border-t lg:border-t-0 lg:border-r border-white/10 pt-10 lg:pt-0 lg:pr-12">
            {FEATURES.map((feat) => (
              <article key={feat.num} className="space-y-2.5">
                <span className="block font-display text-sm font-bold text-[#D4AF37] tabular-nums">
                  {feat.num}
                </span>
                <h3 className="font-display text-xl font-bold text-white leading-snug">
                  {feat.title}
                </h3>
                <p className="text-sm sm:text-base text-[#C0C0C0] leading-relaxed">
                  {feat.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* System Requirements & Latest Changelog */}
      <section
        id="updates"
        className="py-20 sm:py-28 bg-[#070709] border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* System Requirements Table */}
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-3">
              متطلبات التشغيل
            </h2>
            <p className="text-sm sm:text-base text-[#C0C0C0] mb-8">
              المواصفات الموصى بها لأجهزة الكمبيوتر لضمان تشغيل مستقر وسلس.
            </p>
            <div className="overflow-x-auto border border-white/10 bg-[#0E0F13]">
              <table className="w-full text-right text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[#D4AF37]">
                    <th className="py-3.5 px-4 font-display font-bold whitespace-nowrap">المكوّن</th>
                    <th className="py-3.5 px-4 font-display font-bold whitespace-nowrap">الحد الأدنى</th>
                    <th className="py-3.5 px-4 font-display font-bold whitespace-nowrap">الموصى به</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {SYSTEM_REQUIREMENTS.map((row) => (
                    <tr key={row.label} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-4 font-medium text-white whitespace-nowrap">
                        {row.label}
                      </td>
                      <td className="py-3.5 px-4 text-[#C0C0C0] tabular-nums" dir="ltr">
                        <span className="block text-right">{row.min}</span>
                      </td>
                      <td className="py-3.5 px-4 text-white tabular-nums" dir="ltr">
                        <span className="block text-right">{row.rec}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Changelog & Contact */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10">
            <div>
              <div className="flex items-baseline justify-between gap-4 mb-3">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  الجديد في التحديث
                </h2>
                <span className="text-sm font-bold text-[#D4AF37] tabular-nums">
                  {gameInfo.version}
                </span>
              </div>
              <p className="text-sm text-[#C0C0C0] mb-6">
                أبرز التحسينات والإضافات المضمنة في النسخة الحالية.
              </p>

              {notes.length > 0 ? (
                <ul className="space-y-3 border-t border-white/10 pt-5">
                  {notes.map((line, index) => (
                    <li
                      key={`${index}-${line.slice(0, 12)}`}
                      className="flex items-start gap-3 text-sm sm:text-base text-[#C0C0C0] leading-relaxed"
                    >
                      <span className="text-[#D4AF37] font-bold tabular-nums shrink-0 mt-0.5">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#C0C0C0] border-t border-white/10 pt-5">
                  سيتم نشر ملاحظات التحديث القادمة فور توفر النسخة الجديدة.
                </p>
              )}
            </div>

            {/* Bottom Download & Studio Contact */}
            <div className="border-t border-white/10 pt-7 space-y-5">
              <button
                type="button"
                onClick={onDownload}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#D4AF37] hover:bg-[#E8C95F] text-[#070709] font-display font-extrabold text-base transition-colors cursor-pointer"
              >
                <Download className="w-5 h-5" />
                <span>تحميل {gameInfo.titleAr} ({gameInfo.version})</span>
              </button>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#C0C0C0]">
                {gameInfo.contactEmail && (
                  <a
                    href={`mailto:${gameInfo.contactEmail}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#D4AF37] transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span dir="ltr">{gameInfo.contactEmail}</span>
                  </a>
                )}
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#D4AF37] transition-colors"
                  >
                    <span>{social.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
