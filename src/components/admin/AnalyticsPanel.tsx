import React from 'react';
import { Download, Monitor, Smartphone } from 'lucide-react';
import type { DownloadLog, DownloadStats } from '../../types/game';
import { formatDownloadCount } from '../../lib/validation';

interface AnalyticsPanelProps {
  stats: DownloadStats;
  logs: DownloadLog[];
  dataSource: 'firestore' | 'local';
  onExportCsv: () => void;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({
  stats,
  logs,
  dataSource,
  onExportCsv,
}) => {
  const total = Math.max(0, stats.totalDownloads);
  const deviceSum = Math.max(1, stats.mobileDownloads + stats.pcDownloads);
  const pcPct = total > 0 ? Math.round((stats.pcDownloads / deviceSum) * 100) : 0;
  const mobilePct = total > 0 ? 100 - pcPct : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">
            تحليلات التحميل المباشرة
          </h2>
          <p className="text-sm text-[#C0C0C0] mt-1">
            مصدر البيانات الحالي: {dataSource === 'firestore' ? 'Firebase Firestore المباشر' : 'التخزين المحلي المؤقت'}
          </p>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          disabled={logs.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-white/20 hover:border-[#D4AF37] disabled:opacity-40 text-sm font-medium text-white hover:text-[#D4AF37] transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>تصدير السجل CSV</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 border border-white/10">
        <div className="bg-[#0E0F13] p-6">
          <p className="text-xs text-[#C0C0C0] mb-2">إجمالي التحميلات</p>
          <p className="font-display text-4xl font-extrabold text-[#D4AF37] tabular-nums">
            {formatDownloadCount(stats.totalDownloads)}
          </p>
        </div>
        <div className="bg-[#0E0F13] p-6">
          <p className="text-xs text-[#C0C0C0] mb-2">تحميلات اليوم</p>
          <p className="font-display text-4xl font-extrabold text-white tabular-nums">
            {formatDownloadCount(stats.todayDownloads)}
          </p>
        </div>
        <div className="bg-[#0E0F13] p-6">
          <p className="text-xs text-[#C0C0C0] mb-2 inline-flex items-center gap-1.5">
            <Monitor className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>أجهزة الكمبيوتر</span>
          </p>
          <p className="font-display text-4xl font-extrabold text-white tabular-nums">
            {formatDownloadCount(stats.pcDownloads)}
          </p>
        </div>
        <div className="bg-[#0E0F13] p-6">
          <p className="text-xs text-[#C0C0C0] mb-2 inline-flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-[#C0C0C0]" />
            <span>الهواتف الذكية</span>
          </p>
          <p className="font-display text-4xl font-extrabold text-white tabular-nums">
            {formatDownloadCount(stats.mobileDownloads)}
          </p>
        </div>
      </div>

      {/* Device Breakdown Bar */}
      <div className="border border-white/10 bg-[#0E0F13] p-6">
        <div className="flex items-center justify-between text-sm mb-3">
          <span className="font-display font-bold text-white">توزيع الأجهزة</span>
          <span className="text-xs text-[#C0C0C0] tabular-nums">
            كمبيوتر {pcPct}% · جوال {mobilePct}%
          </span>
        </div>
        <div className="h-3 w-full bg-[#070709] border border-white/10 flex overflow-hidden">
          <div
            className="h-full bg-[#D4AF37] transition-all duration-300"
            style={{ width: `${total > 0 ? pcPct : 0}%` }}
          />
          <div
            className="h-full bg-[#C0C0C0] transition-all duration-300"
            style={{ width: `${total > 0 ? mobilePct : 0}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-6 text-xs text-[#C0C0C0]">
          <span>الذهبي: كمبيوتر (PC)</span>
          <span>الفضي: هواتف ذكية (Mobile)</span>
        </div>
      </div>

      {/* Recent Downloads Log Table */}
      <div>
        <h3 className="font-display text-lg font-bold text-white mb-4">
          سجل آخر التحميلات
        </h3>
        {logs.length === 0 ? (
          <div className="border border-white/10 bg-[#0E0F13] p-12 text-center">
            <p className="text-white font-bold mb-1">لا توجد تحميلات مسجلة بعد</p>
            <p className="text-sm text-[#C0C0C0]">
              سيظهر كل تحميل جديد هنا تلقائياً فور ضغط الزوار على زر تحميل اللعبة.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-white/10 bg-[#0E0F13]">
            <table className="w-full text-right text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[#D4AF37]">
                  <th className="py-3 px-4 font-display font-bold whitespace-nowrap">الجهاز</th>
                  <th className="py-3 px-4 font-display font-bold whitespace-nowrap">الإصدار</th>
                  <th className="py-3 px-4 font-display font-bold whitespace-nowrap">المصدر</th>
                  <th className="py-3 px-4 font-display font-bold whitespace-nowrap">التوقيت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 text-white whitespace-nowrap">
                      {log.deviceType === 'mobile' ? 'هاتف ذكي' : 'كمبيوتر'}
                    </td>
                    <td className="py-3 px-4 text-[#D4AF37] tabular-nums whitespace-nowrap">
                      {log.version}
                    </td>
                    <td className="py-3 px-4 text-[#C0C0C0] whitespace-nowrap">
                      {log.source === 'storefront' ? 'الواجهة الرئيسية' : log.source}
                    </td>
                    <td className="py-3 px-4 text-[#C0C0C0] tabular-nums whitespace-nowrap" dir="ltr">
                      <span className="block text-right">
                        {new Date(log.createdAt).toLocaleString('en-GB', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
