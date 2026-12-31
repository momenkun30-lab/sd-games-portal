import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { BarChart3, ExternalLink, FileText, Image, Link2, LogOut } from 'lucide-react';
import { auth } from '../lib/firebase';
import {
  checkIsAdminUser,
  fetchDownloadLogs,
  fetchGameInfo,
  fetchScreenshots,
  saveGameInfo,
  subscribeDownloadStats,
} from '../lib/store';
import {
  DEFAULT_GAME_INFO,
  DEFAULT_SCREENSHOTS,
  DEFAULT_STATS,
  type DownloadLog,
  type DownloadStats,
  type GameInfo,
  type ScreenshotItem,
} from '../types/game';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AnalyticsPanel } from '../components/admin/AnalyticsPanel';
import { LinkVersionPanel } from '../components/admin/LinkVersionPanel';
import { ScreenshotsPanel } from '../components/admin/ScreenshotsPanel';
import { GameInfoPanel } from '../components/admin/GameInfoPanel';

type AdminTab = 'analytics' | 'links' | 'screenshots' | 'info';

const TABS: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'analytics', label: 'التحليلات والتحميلات', icon: BarChart3 },
  { id: 'links', label: 'الرابط والإصدار', icon: Link2 },
  { id: 'screenshots', label: 'صور اللعبة', icon: Image },
  { id: 'info', label: 'معلومات اللعبة', icon: FileText },
];

export const AdminPage: React.FC = () => {
  const [authReady, setAuthReady] = useState(!auth);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [gameInfo, setGameInfo] = useState<GameInfo>(DEFAULT_GAME_INFO);
  const [stats, setStats] = useState<DownloadStats>(DEFAULT_STATS);
  const [statsSource, setStatsSource] = useState<'firestore' | 'local'>('local');
  const [logs, setLogs] = useState<DownloadLog[]>([]);
  const [screenshots, setScreenshots] = useState<ScreenshotItem[]>(DEFAULT_SCREENSHOTS);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setCheckingRole(true);
        const allowed = await checkIsAdminUser();
        setIsAdmin(allowed);
        setCheckingRole(false);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let active = true;
    fetchGameInfo().then((res) => {
      if (active) setGameInfo(res.data);
    });
    fetchScreenshots().then((res) => {
      if (active) setScreenshots(res.items);
    });
    fetchDownloadLogs()
      .then((res) => {
        if (active) setLogs(res.logs);
      })
      .catch(() => {
        if (active) setLogs([]);
      });
    const unsubStats = subscribeDownloadStats((next, source) => {
      if (active) {
        setStats(next);
        setStatsSource(source);
      }
    });
    return () => {
      active = false;
      unsubStats();
    };
  }, [user, isAdmin]);

  const handleSaveGame = useCallback(async (next: GameInfo) => {
    await saveGameInfo(next);
    setGameInfo(next);
  }, []);

  const handleExportCsv = useCallback(() => {
    const header = ['id', 'deviceType', 'version', 'source', 'createdAt'];
    const rows = logs.map((l) =>
      [l.id, l.deviceType, l.version, l.source, l.createdAt]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sd-games-downloads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [logs]);

  if (!authReady || checkingRole) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#070709] text-[#C0C0C0] flex items-center justify-center p-6"
      >
        <p className="font-display text-lg">جاري التحقق من الجلسة...</p>
      </div>
    );
  }

  if (!user) {
    return <AdminLogin />;
  }

  if (!isAdmin) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#070709] text-white flex items-center justify-center p-6"
      >
        <div className="max-w-md w-full border border-red-400/35 bg-[#0E0F13] p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-white mb-3">
            غير مصرح بالدخول
          </h1>
          <p className="text-sm text-[#C0C0C0] leading-relaxed mb-6">
            الحساب الحالي ({user.email}) غير مدرج ضمن حسابات المشرفين المصرح لهم، أو لم يتم توثيق البريد الإلكتروني بعد.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => auth && signOut(auth)}
              className="px-5 py-2.5 bg-[#D4AF37] text-[#070709] font-bold text-sm hover:bg-[#E8C95F] transition-colors cursor-pointer"
            >
              تسجيل الخروج
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 border border-white/20 text-white text-sm hover:border-[#D4AF37] transition-colors"
            >
              العودة للمتجر
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#070709] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-l border-white/10 bg-[#0E0F13] flex flex-col">
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="font-display text-xl font-extrabold text-[#D4AF37] block">
            ألعاب اس دي
          </Link>
          <p className="text-xs text-[#C0C0C0] mt-1">لوحة التحكم الإدارية</p>
        </div>

        <nav aria-label="أقسام لوحة التحكم" className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4AF37] text-[#070709]'
                    : 'text-[#C0C0C0] hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t border-white/10 space-y-2 hidden lg:block">
          <p className="text-xs text-[#C0C0C0] truncate" dir="ltr">
            {user.email}
          </p>
          <Link
            to="/"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 border border-white/15 hover:border-[#D4AF37] text-xs font-medium text-white hover:text-[#D4AF37] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>معاينة المتجر</span>
          </Link>
          <button
            type="button"
            onClick={() => auth && signOut(auth)}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 border border-white/10 hover:border-red-400/50 text-xs text-[#C0C0C0] hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-8 border-b border-white/10 bg-[#070709] flex items-center justify-between gap-4">
          <div className="text-sm text-[#C0C0C0] truncate">
            لوحة الإدارة / <span className="text-white font-bold">{TABS.find((t) => t.id === activeTab)?.label}</span>
          </div>
          <div className="flex items-center gap-3 lg:hidden">
            <Link to="/" className="text-xs text-[#D4AF37] whitespace-nowrap">
              المتجر
            </Link>
            <button
              type="button"
              onClick={() => auth && signOut(auth)}
              className="text-xs text-[#C0C0C0] hover:text-red-300 whitespace-nowrap cursor-pointer"
            >
              خروج
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full">
          {activeTab === 'analytics' && (
            <AnalyticsPanel
              stats={stats}
              logs={logs}
              dataSource={statsSource}
              onExportCsv={handleExportCsv}
            />
          )}
          {activeTab === 'links' && (
            <LinkVersionPanel gameInfo={gameInfo} onSave={handleSaveGame} />
          )}
          {activeTab === 'screenshots' && (
            <ScreenshotsPanel screenshots={screenshots} onRefresh={setScreenshots} />
          )}
          {activeTab === 'info' && (
            <GameInfoPanel gameInfo={gameInfo} onSave={handleSaveGame} />
          )}
        </main>
      </div>
    </div>
  );
};
