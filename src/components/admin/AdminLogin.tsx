import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Lock } from 'lucide-react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import {
  auth,
  firebaseProjectId,
  googleProvider,
  isFirebaseConfigured,
  translateAuthError,
} from '../../lib/firebase';

export const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');

  const isInIframe = useMemo(() => {
    try {
      return typeof window !== 'undefined' && window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/admin';
  const firebaseAuthSettingsUrl = firebaseProjectId
    ? `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/settings`
    : 'https://console.firebase.google.com';
  const firebaseProvidersUrl = firebaseProjectId
    ? `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/providers`
    : 'https://console.firebase.google.com';

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorCode('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (password.length < 6) {
      setError('كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.');
      return;
    }
    if (!auth || !isFirebaseConfigured) {
      setError('إعدادات Firebase غير مكتملة. يرجى إضافة متغيرات VITE_FIREBASE_* في ملف البيئة.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
      console.error('Email sign-in error:', err);
      setErrorCode(code);
      setError(translateAuthError(code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setErrorCode('');
    if (!auth || !isFirebaseConfigured) {
      setError('إعدادات Firebase غير مكتملة.');
      return;
    }
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
      console.error('Google sign-in error:', err);
      setErrorCode(code);
      setError(translateAuthError(code));
    } finally {
      setSubmitting(false);
    }
  };

  const showDomainLink =
    errorCode === 'auth/unauthorized-domain' || errorCode === 'auth/operation-not-allowed' || errorCode === 'auth/configuration-not-found';

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#070709] text-white flex flex-col items-center justify-center px-4 py-12"
    >
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#C0C0C0] hover:text-[#D4AF37] transition-colors mb-8"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى المتجر</span>
        </Link>

        <div className="border border-[#D4AF37]/35 bg-[#0E0F13] p-7 sm:p-9">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-white leading-tight">
                دخول الإدارة
              </h1>
              <p className="text-xs text-[#C0C0C0]">
                منصة ألعاب اس دي — اس دي جينيسس
              </p>
            </div>
          </div>

          {/* Primary Google Sign-In */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleLogin}
            className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#E8C95F] disabled:opacity-60 text-[#070709] font-display font-extrabold text-sm transition-colors cursor-pointer mb-3"
          >
            {submitting ? 'جاري فتح نافذة Google...' : 'تسجيل الدخول باستخدام حساب Google'}
          </button>

          {(isInIframe || error) && (
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-white/15 hover:border-[#D4AF37] text-xs font-medium text-[#C0C0C0] hover:text-[#D4AF37] transition-colors mb-5"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>فتح صفحة الدخول في تبويب جديد (إذا لم تفتح نافذة Google)</span>
            </a>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 border border-red-400/40 bg-red-950/30 text-sm text-red-200 leading-relaxed space-y-2.5"
            >
              <p>{error}</p>
              {showDomainLink && (
                <div className="flex flex-wrap gap-3 text-xs pt-1">
                  <a
                    href={firebaseAuthSettingsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#D4AF37] underline underline-offset-4 hover:text-[#E8C95F]"
                  >
                    <span>فتح النطاقات المصرح بها</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={firebaseProvidersUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#D4AF37] underline underline-offset-4 hover:text-[#E8C95F]"
                  >
                    <span>تفعيل مزودي الدخول</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          )}

          <div className="my-5 flex items-center gap-3 text-xs text-[#C0C0C0]/60">
            <span className="flex-1 h-px bg-white/10" />
            <span>أو بالبريد الإلكتروني وكلمة المرور</span>
            <span className="flex-1 h-px bg-white/10" />
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-[#C0C0C0] mb-1.5"
              >
                البريد الإلكتروني
              </label>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sdgenesis.com"
                className="w-full px-4 py-3 bg-[#070709] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#C0C0C0] mb-1.5"
              >
                كلمة المرور
              </label>
              <input
                id="admin-password"
                type="password"
                dir="ltr"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-[#070709] border border-white/15 focus:border-[#D4AF37] focus:outline-none text-white text-sm text-left"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 border border-white/25 hover:border-[#D4AF37] disabled:opacity-60 text-white hover:text-[#D4AF37] font-display font-bold text-sm transition-colors cursor-pointer"
            >
              {submitting ? 'جاري التحقق...' : 'تسجيل الدخول بالبريد الإلكتروني'}
            </button>
          </form>

          <p className="mt-6 text-xs text-[#C0C0C0]/75 leading-relaxed">
            تتم حماية لوحة التحكم عبر Firebase Authentication. لتسجيل الدخول بالبريد وكلمة المرور، فعّل مزود Email/Password من{' '}
            <a
              href={firebaseProvidersUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#D4AF37] underline underline-offset-4 hover:text-[#E8C95F]"
            >
              لوحة تحكم Firebase
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
};
