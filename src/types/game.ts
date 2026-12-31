export type GameStatus = 'available' | 'coming_soon' | 'maintenance';
export type DeviceType = 'mobile' | 'pc';
export type ScreenshotCategory = 'exterior' | 'interior';

export interface GameInfo {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  descriptionAr: string;
  version: string;
  fileSize: string;
  status: GameStatus;
  downloadUrl: string;
  heroImageUrl: string;
  releaseNotes: string;
  platformLabel: string;
  contactEmail: string;
  websiteUrl: string;
  socialTelegram: string;
  socialYoutube: string;
  socialX: string;
  updatedAt?: string;
}

export interface DownloadStats {
  totalDownloads: number;
  mobileDownloads: number;
  pcDownloads: number;
  todayDownloads: number;
  todayDate: string;
  updatedAt?: string;
}

export interface DownloadLog {
  id: string;
  gameId: string;
  deviceType: DeviceType;
  version: string;
  source: string;
  createdAt: string;
}

export interface ScreenshotItem {
  id: string;
  gameId: string;
  category: ScreenshotCategory;
  titleAr: string;
  captionAr: string;
  imageUrl: string;
  visualKey?: string;
  order: number;
  createdAt: string;
}

export const PRIMARY_GAME_ID = 'gedaref-zero-hour';
export const HERO_BG_DEFAULT = '/assets/aistudio/1798741633333_01e9e65e.jpg';

export function getTodayIsoDate(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const DEFAULT_GAME_INFO: GameInfo = {
  titleAr: 'القضارف: ساعة الصفر',
  titleEn: 'GEDAREF: ZERO HOUR',
  subtitleAr: 'عملية تكتيكية ثلاثية الأبعاد في قلب الميدان السوداني',
  descriptionAr:
    'خض تجربة قتال تكتيكي ثلاثية الأبعاد مستوحاة من تضاريس وبيئة القضارف، طُوّرت بعناية بواسطة شركة اس دي جينيسس للتكنولوجيا الحديثة المحدودة. تتضمن اللعبة مهام ميدانية متعددة، نظام تحكم متكامل للمركبات العسكرية، ومواجهات داخل المباني والقواعد الجوية بدقة بصرية عالية.',
  version: 'v1.0',
  fileSize: '1.8 GB',
  status: 'available',
  downloadUrl: '',
  heroImageUrl: HERO_BG_DEFAULT,
  releaseNotes: [
    'الإطلاق الرسمي الأول للعبة القضارف: ساعة الصفر (v1.0).',
    'تضمين خريطة المطار العسكري والمحيط الصحراوي الكامل.',
    'نظام قتال تكتيكي داخل المباني والمنشآت العسكرية.',
    'تحسين استقرار الأداء وإضاءة المشاهد الليلية على الكمبيوتر والهاتف.',
  ].join('\n'),
  platformLabel: 'كمبيوتر (Windows) · أندرويد (قريباً)',
  contactEmail: 'contact@sdgenesis.com',
  websiteUrl: '',
  socialTelegram: '',
  socialYoutube: '',
  socialX: '',
};

export const DEFAULT_STATS: DownloadStats = {
  totalDownloads: 0,
  mobileDownloads: 0,
  pcDownloads: 0,
  todayDownloads: 0,
  todayDate: getTodayIsoDate(),
};

export const DEFAULT_SCREENSHOTS: ScreenshotItem[] = [
  {
    id: 'ext-airbase-night',
    gameId: PRIMARY_GAME_ID,
    category: 'exterior',
    titleAr: 'مدرج القاعدة الجوية — العرض الليلي',
    captionAr: 'نظرة بانورامية خارجية للمدرج الرئيسي والحظائر وأبراج المراقبة في ساعة الصفر.',
    imageUrl: HERO_BG_DEFAULT,
    order: 1,
    createdAt: '2026-12-31T00:00:00.000Z',
  },
  {
    id: 'ext-tactical-map',
    gameId: PRIMARY_GAME_ID,
    category: 'exterior',
    titleAr: 'الخريطة التكتيكية ومناطق الانتشار',
    captionAr: 'مخطط مسرح العمليات الخارجي مع نقاط الإنزال ومسارات القوافل العسكرية.',
    imageUrl: '',
    visualKey: 'exterior_map',
    order: 2,
    createdAt: '2026-12-31T00:00:00.000Z',
  },
  {
    id: 'ext-perimeter-radar',
    gameId: PRIMARY_GAME_ID,
    category: 'exterior',
    titleAr: 'قطاع الرادار والدفاع الجوي',
    captionAr: 'معاينة منظومة الرصد والمراقبة الليلية على محيط القاعدة الخارجية.',
    imageUrl: '',
    visualKey: 'exterior_radar',
    order: 3,
    createdAt: '2026-12-31T00:00:00.000Z',
  },
  {
    id: 'int-command-bunker',
    gameId: PRIMARY_GAME_ID,
    category: 'interior',
    titleAr: 'غرفة القيادة والتحكم الداخلية',
    captionAr: 'مخطط داخلي لغرفة العمليات المحصنة وشاشات متابعة التحركات الميدانية.',
    imageUrl: '',
    visualKey: 'interior_command',
    order: 1,
    createdAt: '2026-12-31T00:00:00.000Z',
  },
  {
    id: 'int-vehicle-hangar',
    gameId: PRIMARY_GAME_ID,
    category: 'interior',
    titleAr: 'حظيرة المركبات والمدرعات',
    captionAr: 'تجهيز المركبات التكتيكية وتوزيع الذخيرة داخل الحظيرة الرئيسية.',
    imageUrl: '',
    visualKey: 'interior_hangar',
    order: 2,
    createdAt: '2026-12-31T00:00:00.000Z',
  },
  {
    id: 'int-cqb-sector',
    gameId: PRIMARY_GAME_ID,
    category: 'interior',
    titleAr: 'القتال داخل المباني والممرات',
    captionAr: 'مواجهة تكتيكية قريبة داخل المنشأة العسكرية مع زوايا تغطية متعددة.',
    imageUrl: '',
    visualKey: 'interior_cqb',
    order: 3,
    createdAt: '2026-12-31T00:00:00.000Z',
  },
];
