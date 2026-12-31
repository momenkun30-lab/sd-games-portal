import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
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

function resolveConfig(): ResolvedFirebaseConfig | null {
  const env = import.meta.env;
  const envApiKey = (env.VITE_FIREBASE_API_KEY as string | undefined)?.trim();
  const envProjectId = (env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim();

  if (envApiKey && envProjectId) {
    return {
      apiKey: envApiKey,
      authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() || `${envProjectId}.firebaseapp.com`,
      projectId: envProjectId,
      storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined)?.trim() || `${envProjectId}.firebasestorage.app`,
      messagingSenderId: (env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined)?.trim() || '',
      appId: (env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() || '',
      databaseId: (env.VITE_FIREBASE_DATABASE_ID as string | undefined)?.trim() || '(default)',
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
      databaseId: appletConfig.firestoreDatabaseId || '(default)',
    };
  }

  return null;
}

const resolved = resolveConfig();

export const isFirebaseConfigured = Boolean(resolved);
export const firebaseProjectId = resolved?.projectId ?? '';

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
  db = resolved.databaseId && resolved.databaseId !== '(default)'
    ? getFirestore(app, resolved.databaseId)
    : getFirestore(app);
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
  if (!user || !user.email || !user.emailVerified) return false;
  return getAllowedAdminEmails().includes(user.email.toLowerCase());
}

export function translateAuthError(code: string): string {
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
      return 'تسجيل الدخول بالبريد الإلكتروني غير مفعّل بعد في Firebase Console. يمكنك تفعيله من Authentication > Sign-in method أو استخدام تسجيل الدخول عبر Google.';
    case 'auth/popup-closed-by-user':
      return 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.';
    case 'auth/popup-blocked':
      return 'قام المتصفح بحظر نافذة تسجيل الدخول المنبثقة.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بخادم المصادقة. تحقق من اتصال الإنترنت.';
    default:
      return 'تعذر إتمام تسجيل الدخول. تأكد من صحة البيانات وإعدادات Firebase.';
  }
}
