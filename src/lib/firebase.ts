import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  type Firestore,
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import appletConfig from '../../firebase-applet-config.json';

interface ResolvedFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseId: string;
}

export const FIRESTORE_DATABASE_ID = 'ai-studio-e26d72f5-69c1-454d-a966-599c257acad9';

function resolveConfig(): ResolvedFirebaseConfig | null {
  const env = import.meta.env;
  const envApiKey = (env.VITE_FIREBASE_API_KEY as string | undefined)?.trim();
  const envProjectId = (env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim();
  const rawEnvDbId = (env.VITE_FIREBASE_DATABASE_ID as string | undefined)?.trim();
  const envDatabaseId = rawEnvDbId && rawEnvDbId !== '(default)' ? rawEnvDbId : '';

  if (envApiKey && envProjectId) {
    return {
      apiKey: envApiKey,
      authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() || `${envProjectId}.firebaseapp.com`,
      projectId: envProjectId,
      storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined)?.trim() || `${envProjectId}.firebasestorage.app`,
      messagingSenderId: (env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined)?.trim() || '',
      appId: (env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() || '',
      databaseId: envDatabaseId || appletConfig?.firestoreDatabaseId || FIRESTORE_DATABASE_ID,
    };
  }

  if (appletConfig?.apiKey && appletConfig?.projectId && appletConfig.projectId !== 'remixed-project-id') {
    return {
      apiKey: appletConfig.apiKey,
      authDomain: appletConfig.authDomain,
      projectId: appletConfig.projectId,
      storageBucket: appletConfig.storageBucket,
      messagingSenderId: appletConfig.messagingSenderId,
      appId: appletConfig.appId,
      databaseId: appletConfig.firestoreDatabaseId || FIRESTORE_DATABASE_ID,
    };
  }

  return null;
}

const resolved = resolveConfig();

export const isFirebaseConfigured = Boolean(resolved);
export const firebaseProjectId = resolved?.projectId ?? '';
export const firebaseDatabaseId = resolved?.databaseId ?? FIRESTORE_DATABASE_ID;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (resolved) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp({
    apiKey: resolved.apiKey,
    authDomain: resolved.authDomain,
    projectId: resolved.projectId,
    storageBucket: resolved.storageBucket,
    messagingSenderId: resolved.messagingSenderId,
    appId: resolved.appId,
  });
  auth = getAuth(app);
  void setPersistence(auth, browserLocalPersistence).catch(() => {
    // Fallback to default in-memory/session persistence if storage is blocked
  });
  db = getFirestore(app, resolved.databaseId || FIRESTORE_DATABASE_ID);
  storage = getStorage(app);
}

export { app, auth, db, storage };
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const user = auth?.currentUser;
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

export function getAllowedAdminEmails(): string[] {
  const envList = (import.meta.env.VITE_ADMIN_EMAILS as string | undefined) ?? '';
  const fromEnv = envList
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set(['sdzrdgdhfg@gmail.com', ...fromEnv]));
}

export function isBootstrappedAdmin(user: User | null): boolean {
  if (!user || !user.email) return false;
  const normalizedEmail = user.email.trim().toLowerCase();
  if (!getAllowedAdminEmails().includes(normalizedEmail)) return false;
  if (normalizedEmail === 'sdzrdgdhfg@gmail.com') return true;
  return user.emailVerified;
}

export function translateAuthError(code: string, hostname?: string): string {
  const host = hostname || (typeof window !== 'undefined' ? window.location.hostname : '');
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صالحة.';
    case 'auth/too-many-requests':
      return 'تم تجاوز عدد المحاولات المسموح بها. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
    case 'auth/operation-not-allowed':
      return 'طريقة تسجيل الدخول هذه غير مفعّلة بعد في Firebase Console. فعّل Google أو Email/Password من Authentication → Sign-in method.';
    case 'auth/configuration-not-found':
      return 'لم يتم تفعيل Firebase Authentication بعد في المشروع. افتح Firebase Console واضغط Get Started داخل قسم Authentication.';
    case 'auth/unauthorized-domain':
      return `النطاق الحالي (${host}) غير مضاف ضمن النطاقات المصرح بها في Firebase. افتح Firebase Console → Authentication → Settings → Authorized domains وأضف النطاق: ${host}`;
    case 'auth/popup-closed-by-user':
      return 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية. جرّب مرة أخرى أو افتح الصفحة في تبويب جديد.';
    case 'auth/cancelled-popup-request':
      return 'تم إلغاء طلب تسجيل الدخول السابق. اضغط زر تسجيل الدخول مرة واحدة فقط.';
    case 'auth/popup-blocked':
      return 'قام المتصفح أو نافذة المعاينة بحظر النافذة المنبثقة. اسمح بالنوافذ المنبثقة أو اضغط «فتح صفحة الدخول في تبويب جديد».';
    case 'auth/web-storage-unsupported':
      return 'المتصفح يمنع تخزين الجلسة داخل الإطار الحالي. افتح صفحة الإدارة في تبويب جديد ثم سجّل الدخول.';
    case 'auth/internal-error':
      return 'حدث خطأ داخلي أثناء فتح نافذة Google داخل المعاينة. جرّب فتح صفحة الدخول في تبويب جديد.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بخادم المصادقة. تحقق من اتصال الإنترنت.';
    default:
      return code
        ? `تعذر إتمام تسجيل الدخول (${code}). جرّب فتح الصفحة في تبويب جديد أو راجع إعدادات Firebase Authentication.`
        : 'تعذر إتمام تسجيل الدخول. تأكد من صحة البيانات وإعدادات Firebase.';
  }
}
