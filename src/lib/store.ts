import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  addDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  auth,
  db,
  storage,
  isBootstrappedAdmin,
  isFirebaseConfigured,
  OperationType,
  handleFirestoreError,
  buildFirestoreErrorInfo,
} from './firebase';
import {
  DEFAULT_GAME_INFO,
  DEFAULT_SCREENSHOTS,
  DEFAULT_STATS,
  PRIMARY_GAME_ID,
  getTodayIsoDate,
  type DownloadLog,
  type DownloadStats,
  type GameInfo,
  type ScreenshotCategory,
  type ScreenshotItem,
} from '../types/game';
import {
  computeNextStats,
  detectDeviceType,
  sanitizeUrl,
  validateGameInfo,
  validateScreenshotInput,
} from './validation';

const LS_KEYS = {
  game: 'sd_games_game_info_v1',
  stats: 'sd_games_stats_v1',
  logs: 'sd_games_download_logs_v1',
  screenshots: 'sd_games_screenshots_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
  }
}

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

export async function checkIsAdminUser(): Promise<boolean> {
  const user = auth?.currentUser ?? null;
  if (!user) return false;
  if (isBootstrappedAdmin(user)) return true;
  if (!db) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.active === true;
  } catch {
    return false;
  }
}

export async function fetchGameInfo(): Promise<{ data: GameInfo; source: 'firestore' | 'local' }> {
  const localFallback = { ...DEFAULT_GAME_INFO, ...readLocal<Partial<GameInfo>>(LS_KEYS.game, {}) };
  if (!db || !isFirebaseConfigured) {
    return { data: localFallback, source: 'local' };
  }
  try {
    const snap = await getDoc(doc(db, 'games', PRIMARY_GAME_ID));
    if (snap.exists()) {
      const raw = snap.data();
      const merged: GameInfo = {
        ...DEFAULT_GAME_INFO,
        titleAr: String(raw.titleAr ?? DEFAULT_GAME_INFO.titleAr),
        titleEn: String(raw.titleEn ?? DEFAULT_GAME_INFO.titleEn),
        subtitleAr: String(raw.subtitleAr ?? DEFAULT_GAME_INFO.subtitleAr),
        descriptionAr: String(raw.descriptionAr ?? DEFAULT_GAME_INFO.descriptionAr),
        version: String(raw.version ?? DEFAULT_GAME_INFO.version),
        fileSize: String(raw.fileSize ?? DEFAULT_GAME_INFO.fileSize),
        status: raw.status === 'coming_soon' || raw.status === 'maintenance' ? raw.status : 'available',
        downloadUrl: sanitizeUrl(String(raw.downloadUrl ?? '')),
        heroImageUrl: sanitizeUrl(String(raw.heroImageUrl ?? DEFAULT_GAME_INFO.heroImageUrl)) || DEFAULT_GAME_INFO.heroImageUrl,
        releaseNotes: String(raw.releaseNotes ?? DEFAULT_GAME_INFO.releaseNotes),
        platformLabel: String(raw.platformLabel ?? DEFAULT_GAME_INFO.platformLabel),
        contactEmail: String(raw.contactEmail ?? DEFAULT_GAME_INFO.contactEmail),
        websiteUrl: sanitizeUrl(String(raw.websiteUrl ?? '')),
        socialTelegram: sanitizeUrl(String(raw.socialTelegram ?? '')),
        socialYoutube: sanitizeUrl(String(raw.socialYoutube ?? '')),
        socialX: sanitizeUrl(String(raw.socialX ?? '')),
        updatedAt: toIsoString(raw.updatedAt),
      };
      writeLocal(LS_KEYS.game, merged);
      return { data: merged, source: 'firestore' };
    }
    return { data: localFallback, source: 'firestore' };
  } catch (error) {
    console.warn('Fallback to local game info:', buildFirestoreErrorInfo(error, OperationType.GET, `games/${PRIMARY_GAME_ID}`));
    return { data: localFallback, source: 'local' };
  }
}

const SAVE_TIMEOUT_MS = 25_000;

class SaveTimeoutError extends Error {
  readonly code = 'save-timeout';
  constructor() {
    super('انتهت مهلة الحفظ بعد 25 ثانية، تحقق من اتصال الإنترنت أو من تفعيل Firestore Database');
    this.name = 'SaveTimeoutError';
  }
}

async function withTimeout<T>(promise: Promise<T>, ms: number = SAVE_TIMEOUT_MS): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => reject(new SaveTimeoutError()), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}

export function mapFirestoreErrorToArabic(error: unknown): string {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const code = rawCode.toLowerCase();
  const rawMessage = error instanceof Error ? error.message : String(error);
  const msg = rawMessage.toLowerCase();
  const detail = rawCode || rawMessage
    ? ` [${rawCode ? `${rawCode}: ` : ''}${rawMessage}]`
    : '';

  if (code === 'permission-denied' || msg.includes('permission-denied') || msg.includes('missing or insufficient permissions')) {
    return `تم رفض الصلاحية في Firestore Rules؛ تأكد من السماح بالكتابة لحساب الأدمن.${detail}`;
  }
  if (code === 'save-timeout') {
    return `انتهت مهلة الحفظ بعد 25 ثانية، تحقق من اتصال الإنترنت أو من تفعيل قاعدة Firestore.${detail}`;
  }
  if (code === 'unavailable' || msg.includes('offline') || msg.includes('client is offline')) {
    return `تعذر الوصول إلى خادم Firestore (غير متصل بالإنترنت أو الخادم غير متاح).${detail}`;
  }
  if (code === 'unauthenticated' || msg.includes('unauthenticated')) {
    return `انتهت صلاحية جلسة الدخول؛ يرجى تسجيل الخروج ثم إعادة الدخول بحساب الإدارة.${detail}`;
  }
  if (code === 'not-found' || msg.includes('not-found') || (msg.includes('database') && msg.includes('not found'))) {
    return `قاعدة بيانات Firestore غير موجودة بهذا المعرف؛ تحقق من إعداد VITE_FIREBASE_DATABASE_ID.${detail}`;
  }
  if (code === 'failed-precondition') {
    return `تعذر تنفيذ الحفظ بسبب شرط مسبق في Firestore.${detail}`;
  }
  if (code === 'resource-exhausted' || msg.includes('quota exceeded')) {
    return `تم تجاوز حصة الكتابة اليومية لقاعدة بيانات Firestore. يرجى المحاولة لاحقاً.${detail}`;
  }
  return `تعذر الحفظ في قاعدة البيانات.${detail || ' تحقق من اتصال الإنترنت وصلاحيات Firestore.'}`;
}

export async function saveGameInfo(info: GameInfo): Promise<'firestore' | 'local'> {
  const check = validateGameInfo(info);
  if (!check.valid) {
    throw new Error(check.error || 'بيانات اللعبة غير صالحة.');
  }

  const sanitized: GameInfo = {
    ...info,
    titleAr: info.titleAr.trim(),
    titleEn: info.titleEn.trim(),
    subtitleAr: info.subtitleAr.trim().slice(0, 240),
    descriptionAr: info.descriptionAr.trim(),
    version: info.version.trim(),
    fileSize: info.fileSize.trim(),
    downloadUrl: sanitizeUrl(info.downloadUrl),
    heroImageUrl: sanitizeUrl(info.heroImageUrl) || DEFAULT_GAME_INFO.heroImageUrl,
    releaseNotes: info.releaseNotes.trim(),
    platformLabel: info.platformLabel.trim().slice(0, 80),
    contactEmail: info.contactEmail.trim().slice(0, 160),
    websiteUrl: sanitizeUrl(info.websiteUrl),
    socialTelegram: sanitizeUrl(info.socialTelegram),
    socialYoutube: sanitizeUrl(info.socialYoutube),
    socialX: sanitizeUrl(info.socialX),
    updatedAt: new Date().toISOString(),
  };

  writeLocal(LS_KEYS.game, sanitized);

  if (!db || !isFirebaseConfigured) {
    console.warn('Firestore db is not initialized; saved game info locally.');
    return 'local';
  }
  if (!auth?.currentUser) {
    throw new Error('انتهت صلاحية جلسة الدخول؛ يرجى تسجيل الدخول مرة أخرى لحساب الإدارة.');
  }

  const path = `games/${PRIMARY_GAME_ID}`;
  const docRef = doc(db, 'games', PRIMARY_GAME_ID);
  try {
    await withTimeout(
      setDoc(
        docRef,
        {
          titleAr: sanitized.titleAr,
          titleEn: sanitized.titleEn,
          subtitleAr: sanitized.subtitleAr,
          descriptionAr: sanitized.descriptionAr,
          version: sanitized.version,
          fileSize: sanitized.fileSize,
          status: sanitized.status,
          downloadUrl: sanitized.downloadUrl,
          heroImageUrl: sanitized.heroImageUrl,
          releaseNotes: sanitized.releaseNotes,
          platformLabel: sanitized.platformLabel,
          contactEmail: sanitized.contactEmail,
          websiteUrl: sanitized.websiteUrl,
          socialTelegram: sanitized.socialTelegram,
          socialYoutube: sanitized.socialYoutube,
          socialX: sanitized.socialX,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
      SAVE_TIMEOUT_MS
    );
    return 'firestore';
  } catch (error) {
    console.error('Firestore Error:', JSON.stringify(buildFirestoreErrorInfo(error, OperationType.WRITE, path)), error);
    throw new Error(mapFirestoreErrorToArabic(error));
  }
}

export function subscribeDownloadStats(
  onUpdate: (stats: DownloadStats, source: 'firestore' | 'local') => void
): () => void {
  const localStats = readLocal<DownloadStats>(LS_KEYS.stats, DEFAULT_STATS);
  const normalizedLocal: DownloadStats = {
    ...DEFAULT_STATS,
    ...localStats,
    todayDownloads:
      localStats.todayDate === getTodayIsoDate() ? Math.max(0, localStats.todayDownloads || 0) : 0,
    todayDate: getTodayIsoDate(),
  };
  onUpdate(normalizedLocal, 'local');

  if (!db || !isFirebaseConfigured) {
    return () => {};
  }

  const statsDocRef = doc(db, 'stats', PRIMARY_GAME_ID);
  const unsubscribe = onSnapshot(
    statsDocRef,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(normalizedLocal, 'firestore');
        return;
      }
      const raw = snap.data();
      const today = getTodayIsoDate();
      const stats: DownloadStats = {
        totalDownloads: Number.isFinite(Number(raw.totalDownloads)) ? Math.max(0, Number(raw.totalDownloads)) : 0,
        mobileDownloads: Number.isFinite(Number(raw.mobileDownloads)) ? Math.max(0, Number(raw.mobileDownloads)) : 0,
        pcDownloads: Number.isFinite(Number(raw.pcDownloads)) ? Math.max(0, Number(raw.pcDownloads)) : 0,
        todayDownloads:
          raw.todayDate === today && Number.isFinite(Number(raw.todayDownloads))
            ? Math.max(0, Number(raw.todayDownloads))
            : 0,
        todayDate: typeof raw.todayDate === 'string' ? raw.todayDate : today,
        updatedAt: toIsoString(raw.updatedAt),
      };
      writeLocal(LS_KEYS.stats, stats);
      onUpdate(stats, 'firestore');
    },
    (error) => {
      console.warn(
        'Live stats fallback to localStorage:',
        buildFirestoreErrorInfo(error, OperationType.GET, `stats/${PRIMARY_GAME_ID}`)
      );
      onUpdate(normalizedLocal, 'local');
    }
  );

  return unsubscribe;
}

export async function recordDownloadEvent(
  currentStats: DownloadStats,
  version: string,
  sourceLabel: string = 'hero_button'
): Promise<{ nextStats: DownloadStats; persistedIn: 'firestore' | 'local' }> {
  const deviceType = detectDeviceType(typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const today = getTodayIsoDate();
  const nextLocal = computeNextStats(currentStats, deviceType, today);

  // Immediately persist to localStorage so visitors always see 0 -> 1 -> 2 -> 3 across refreshes
  writeLocal(LS_KEYS.stats, nextLocal);

  const localLog: DownloadLog = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    gameId: PRIMARY_GAME_ID,
    deviceType,
    version: version.slice(0, 32) || 'v1.0',
    source: sourceLabel.slice(0, 40),
    createdAt: new Date().toISOString(),
  };
  const prevLogs = readLocal<DownloadLog[]>(LS_KEYS.logs, []);
  writeLocal(LS_KEYS.logs, [localLog, ...prevLogs].slice(0, 100));

  if (!db || !isFirebaseConfigured) {
    return { nextStats: nextLocal, persistedIn: 'local' };
  }

  const statsRef = doc(db, 'stats', PRIMARY_GAME_ID);
  try {
    const snap = await getDoc(statsRef);
    if (!snap.exists()) {
      await setDoc(statsRef, {
        totalDownloads: 1,
        mobileDownloads: deviceType === 'mobile' ? 1 : 0,
        pcDownloads: deviceType === 'pc' ? 1 : 0,
        todayDownloads: 1,
        todayDate: today,
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      const sameDay = existing.todayDate === today;
      await updateDoc(statsRef, {
        totalDownloads: increment(1),
        [deviceType === 'mobile' ? 'mobileDownloads' : 'pcDownloads']: increment(1),
        todayDownloads: sameDay ? increment(1) : 1,
        todayDate: today,
        updatedAt: serverTimestamp(),
      });
    }

    await addDoc(collection(db, 'download_logs'), {
      gameId: PRIMARY_GAME_ID,
      deviceType,
      version: version.slice(0, 32) || 'v1.0',
      source: sourceLabel.slice(0, 40),
      createdAt: serverTimestamp(),
    });

    return { nextStats: nextLocal, persistedIn: 'firestore' };
  } catch (error) {
    console.warn(
      'Download persisted locally (Firestore unavailable):',
      buildFirestoreErrorInfo(error, OperationType.WRITE, `stats/${PRIMARY_GAME_ID}`)
    );
    return { nextStats: nextLocal, persistedIn: 'local' };
  }
}

export async function fetchDownloadLogs(): Promise<{ logs: DownloadLog[]; source: 'firestore' | 'local' }> {
  const localLogs = readLocal<DownloadLog[]>(LS_KEYS.logs, []);
  if (!db || !isFirebaseConfigured || !auth?.currentUser) {
    return { logs: localLogs, source: 'local' };
  }

  try {
    const q = query(
      collection(db, 'download_logs'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const logs: DownloadLog[] = snap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        gameId: String(raw.gameId ?? PRIMARY_GAME_ID),
        deviceType: raw.deviceType === 'mobile' ? 'mobile' : 'pc',
        version: String(raw.version ?? 'v1.0'),
        source: String(raw.source ?? 'storefront'),
        createdAt: toIsoString(raw.createdAt),
      };
    });
    return { logs, source: 'firestore' };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'download_logs');
  }
}

export async function fetchScreenshots(): Promise<{ items: ScreenshotItem[]; source: 'firestore' | 'local' }> {
  const localItems = readLocal<ScreenshotItem[] | null>(LS_KEYS.screenshots, null);
  const fallback = localItems && localItems.length >= 0 ? localItems : DEFAULT_SCREENSHOTS;

  if (!db || !isFirebaseConfigured) {
    return { items: fallback, source: 'local' };
  }

  try {
    const q = query(
      collection(db, 'screenshots'),
      where('category', 'in', ['exterior', 'interior']),
      limit(60)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: fallback, source: 'firestore' };
    }
    const items: ScreenshotItem[] = snap.docs
      .map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          gameId: String(raw.gameId ?? PRIMARY_GAME_ID),
          category: (raw.category === 'interior' ? 'interior' : 'exterior') as ScreenshotCategory,
          titleAr: String(raw.titleAr ?? ''),
          captionAr: String(raw.captionAr ?? ''),
          imageUrl: sanitizeUrl(String(raw.imageUrl ?? '')),
          visualKey: typeof raw.visualKey === 'string' ? raw.visualKey : undefined,
          order: Number.isFinite(Number(raw.order)) ? Number(raw.order) : 0,
          createdAt: toIsoString(raw.createdAt),
        };
      })
      .sort((a, b) => a.order - b.order);
    writeLocal(LS_KEYS.screenshots, items);
    return { items, source: 'firestore' };
  } catch (error) {
    console.warn(
      'Screenshots fallback to defaults/localStorage:',
      buildFirestoreErrorInfo(error, OperationType.LIST, 'screenshots')
    );
    return { items: fallback, source: 'local' };
  }
}

export async function uploadScreenshotFile(file: File, category: ScreenshotCategory): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG, PNG, WebP).');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('حجم الصورة يتجاوز الحد الأقصى (8 ميجابايت).');
  }
  if (!storage || !isFirebaseConfigured || !auth?.currentUser) {
    throw new Error('رفع الملفات يتطلب تفعيل Firebase Storage. يمكنك إدخال رابط الصورة المباشر مؤقتاً.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `screenshots/${category}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return await getDownloadURL(storageRef);
}

export async function addScreenshotItem(input: {
  category: ScreenshotCategory;
  titleAr: string;
  captionAr: string;
  imageUrl: string;
  order?: number;
}): Promise<ScreenshotItem> {
  const check = validateScreenshotInput(input);
  if (!check.valid) {
    throw new Error(check.error || 'بيانات الصورة غير صالحة.');
  }

  const sanitizedUrl = sanitizeUrl(input.imageUrl);
  const newItem: ScreenshotItem = {
    id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    gameId: PRIMARY_GAME_ID,
    category: input.category,
    titleAr: input.titleAr.trim(),
    captionAr: input.captionAr.trim(),
    imageUrl: sanitizedUrl,
    order: input.order ?? 100,
    createdAt: new Date().toISOString(),
  };

  const currentLocal = readLocal<ScreenshotItem[]>(LS_KEYS.screenshots, DEFAULT_SCREENSHOTS);

  if (!db || !isFirebaseConfigured || !auth?.currentUser) {
    const updated = [...currentLocal, newItem];
    writeLocal(LS_KEYS.screenshots, updated);
    return newItem;
  }

  try {
    const docRef = await withTimeout(
      addDoc(collection(db, 'screenshots'), {
        gameId: PRIMARY_GAME_ID,
        category: newItem.category,
        titleAr: newItem.titleAr,
        captionAr: newItem.captionAr,
        imageUrl: newItem.imageUrl,
        order: newItem.order,
        createdAt: serverTimestamp(),
      }),
      SAVE_TIMEOUT_MS
    );
    const saved = { ...newItem, id: docRef.id };
    writeLocal(LS_KEYS.screenshots, [...currentLocal, saved]);
    return saved;
  } catch (error) {
    console.error('Firestore Error:', JSON.stringify(buildFirestoreErrorInfo(error, OperationType.CREATE, 'screenshots')), error);
    throw new Error(mapFirestoreErrorToArabic(error));
  }
}

export async function deleteScreenshotItem(item: ScreenshotItem): Promise<void> {
  const currentLocal = readLocal<ScreenshotItem[]>(LS_KEYS.screenshots, DEFAULT_SCREENSHOTS);
  const filtered = currentLocal.filter((s) => s.id !== item.id);
  writeLocal(LS_KEYS.screenshots, filtered);

  if (!db || !isFirebaseConfigured || !auth?.currentUser) return;
  if (item.id.startsWith('ext-') || item.id.startsWith('int-') || item.id.startsWith('shot-')) {
    try {
      await withTimeout(deleteDoc(doc(db, 'screenshots', item.id)), SAVE_TIMEOUT_MS);
    } catch {
      // Safe to ignore for local seed defaults
    }
    return;
  }
  try {
    await withTimeout(deleteDoc(doc(db, 'screenshots', item.id)), SAVE_TIMEOUT_MS);
  } catch (error) {
    console.error('Firestore Error:', JSON.stringify(buildFirestoreErrorInfo(error, OperationType.DELETE, `screenshots/${item.id}`)), error);
    throw new Error(mapFirestoreErrorToArabic(error));
  }
}
