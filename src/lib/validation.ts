import {
  DeviceType,
  DownloadStats,
  GameInfo,
  GameStatus,
  ScreenshotCategory,
  getTodayIsoDate,
} from '../types/game';

export const STATUS_LABELS_AR: Record<GameStatus, string> = {
  available: 'متاح الآن',
  coming_soon: 'قريباً',
  maintenance: 'تحت الصيانة',
};

export const VERSION_PATTERN = /^[vV]?[0-9A-Za-z._-]+$/;
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function detectDeviceType(userAgent: string): DeviceType {
  if (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/i.test(userAgent)) {
    return 'mobile';
  }
  return 'pc';
}

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function normalizeDownloadUrl(raw: string): string {
  const safe = sanitizeUrl(raw);
  if (!safe) return '';
  try {
    const parsed = new URL(safe);
    if (parsed.hostname.includes('drive.google.com')) {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (fileMatch?.[1]) {
        return `https://drive.google.com/uc?export=download&id=${fileMatch[1]}`;
      }
      const idParam = parsed.searchParams.get('id');
      if (idParam && /^[a-zA-Z0-9_-]+$/.test(idParam) && (parsed.pathname === '/open' || parsed.pathname === '/uc')) {
        return `https://drive.google.com/uc?export=download&id=${idParam}`;
      }
    }
  } catch {
    return safe;
  }
  return safe;
}

export function computeNextStats(
  current: DownloadStats,
  deviceType: DeviceType,
  nowDate: string = getTodayIsoDate()
): DownloadStats {
  const isSameDay = current.todayDate === nowDate;
  return {
    totalDownloads: Math.max(0, Math.floor(current.totalDownloads)) + 1,
    mobileDownloads:
      Math.max(0, Math.floor(current.mobileDownloads)) + (deviceType === 'mobile' ? 1 : 0),
    pcDownloads:
      Math.max(0, Math.floor(current.pcDownloads)) + (deviceType === 'pc' ? 1 : 0),
    todayDownloads: isSameDay ? Math.max(0, Math.floor(current.todayDownloads)) + 1 : 1,
    todayDate: nowDate,
    updatedAt: new Date().toISOString(),
  };
}

export function formatDownloadCount(count: number): string {
  const safe = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
  return new Intl.NumberFormat('en-US').format(safe);
}

export function parseReleaseNotes(releaseNotes: string): string[] {
  return releaseNotes
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*]+/, '').trim())
    .filter((line) => line.length > 0);
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateGameInfo(info: Partial<GameInfo>): ValidationResult {
  const titleAr = (info.titleAr ?? '').trim();
  const titleEn = (info.titleEn ?? '').trim();
  const descriptionAr = (info.descriptionAr ?? '').trim();
  const version = (info.version ?? '').trim();
  const fileSize = (info.fileSize ?? '').trim();
  const downloadUrl = (info.downloadUrl ?? '').trim();
  const heroImageUrl = (info.heroImageUrl ?? '').trim();
  const releaseNotes = (info.releaseNotes ?? '').trim();

  if (titleAr.length < 2 || titleAr.length > 120) {
    return { valid: false, error: 'عنوان اللعبة بالعربية يجب أن يكون بين حرفين و120 حرفاً.' };
  }
  if (titleEn.length < 2 || titleEn.length > 120) {
    return { valid: false, error: 'اسم اللعبة بالإنجليزية يجب أن يكون بين حرفين و120 حرفاً.' };
  }
  if (descriptionAr.length < 10 || descriptionAr.length > 2000) {
    return { valid: false, error: 'وصف اللعبة يجب أن يكون بين 10 و2000 حرف.' };
  }
  if (version.length < 1 || version.length > 32 || !VERSION_PATTERN.test(version)) {
    return { valid: false, error: 'صيغة رقم الإصدار غير صحيحة (مثال: v1.0 أو 1.2.0).' };
  }
  if (fileSize.length < 1 || fileSize.length > 40) {
    return { valid: false, error: 'حجم الملف مطلوب ويجب ألا يتجاوز 40 حرفاً.' };
  }
  if (downloadUrl && !sanitizeUrl(downloadUrl)) {
    return { valid: false, error: 'رابط التحميل يجب أن يبدأ بـ https:// أو http://.' };
  }
  if (downloadUrl.length > 1000) {
    return { valid: false, error: 'رابط التحميل طويل جداً (الحد الأقصى 1000 حرف).' };
  }
  if (heroImageUrl && !sanitizeUrl(heroImageUrl)) {
    return { valid: false, error: 'رابط صورة الخلفية غير صالح.' };
  }
  if (releaseNotes.length > 3000) {
    return { valid: false, error: 'ملاحظات التحديث تجاوزت الحد الأقصى (3000 حرف).' };
  }
  return { valid: true };
}

export function validateScreenshotInput(input: {
  titleAr: string;
  captionAr?: string;
  imageUrl: string;
  category: ScreenshotCategory;
}): ValidationResult {
  const titleAr = input.titleAr.trim();
  const captionAr = (input.captionAr ?? '').trim();
  const imageUrl = input.imageUrl.trim();

  if (titleAr.length < 2 || titleAr.length > 120) {
    return { valid: false, error: 'عنوان الصورة يجب أن يكون بين حرفين و120 حرفاً.' };
  }
  if (captionAr.length > 300) {
    return { valid: false, error: 'وصف الصورة يجب ألا يتجاوز 300 حرف.' };
  }
  if (!imageUrl || !sanitizeUrl(imageUrl)) {
    return { valid: false, error: 'يرجى رفع صورة أو إدخال رابط صورة صالح يبدأ بـ https://.' };
  }
  if (imageUrl.length > 1000) {
    return { valid: false, error: 'رابط الصورة طويل جداً.' };
  }
  if (input.category !== 'exterior' && input.category !== 'interior') {
    return { valid: false, error: 'تصنيف الصورة غير صالح.' };
  }
  return { valid: true };
}
