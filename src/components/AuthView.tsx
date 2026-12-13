import React, { useEffect, useState } from 'react';
import { ArrowLeft, LockKeyhole, Sparkles } from 'lucide-react';
import { api, ApiError, type MeResponse } from '../lib/api';
import { t, type Language } from '../data/i18n';
import { SectionDetails } from './SectionDetails';

interface AuthViewProps {
  lang: Language;
  mode: 'login' | 'signup';
  onModeChange: (mode: 'login' | 'signup') => void;
  onAuthenticated: (data: MeResponse) => void;
  onBack: () => void;
  onDone?: () => void;
  token?: string | null;
  tokenMode?: 'reset' | 'verify' | null;
}

function TokenPanel({ lang, mode, token, onBack, onDone }: {
  lang: Language;
  mode: 'reset' | 'verify';
  token: string;
  onBack: () => void;
  onDone: () => void;
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (mode === 'reset' && password.length < 8) {
      setError(t(lang, 'passwordTooShort'));
      return;
    }
    setLoading(true);
    try {
      if (mode === 'reset') await api.resetPassword(token, password);
      else await api.verifyEmail(token);
      setNotice(t(lang, mode === 'reset' ? 'resetSuccess' : 'verifySuccess'));
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t(lang, 'networkError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-2xl font-black">
          {mode === 'reset' ? t(lang, 'resetPasswordTitle') : t(lang, 'verifyEmailTitle')}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {mode === 'reset'
            ? t(lang, 'resetPasswordHint')
            : t(lang, 'verifyEmailHint')}
        </p>
      </div>
      {mode === 'reset' && (
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5" htmlFor="reset-password">
            {t(lang, 'newPassword')}
          </label>
          <input
            id="reset-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            className="w-full px-4 py-2.5 rounded-xl bg-white/55 dark:bg-white/10 border border-white/80 dark:border-white/20 backdrop-blur-md text-sm text-[var(--sage-text)] outline-none focus:border-violet-400"
            placeholder="••••••••"
          />
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200">
          {notice}
        </div>
      )}
      <button type="submit" disabled={loading} className="btn-violet w-full justify-center px-5 py-3 text-sm disabled:opacity-60">
        {loading ? t(lang, 'working') : mode === 'reset' ? t(lang, 'updatePassword') : t(lang, 'verifyEmail')}
      </button>
      <button type="button" onClick={onBack} className="w-full text-center text-xs font-bold text-slate-400 hover:text-white">
        {t(lang, 'backToLogin')}
      </button>
    </form>
  );
}

function friendlyAuthError(error: unknown, lang: Language): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return t(lang, 'invalidCredentials');
    if (error.status === 409) return t(lang, 'emailInUse');
    if (error.status === 400) return t(lang, 'invalidSignup');
    if (error.status === 429) return t(lang, 'tooManyAttempts');
    return error.message;
  }
  return t(lang, 'networkError');
}

export const AuthView: React.FC<AuthViewProps> = ({
  lang,
  mode,
  onModeChange,
  onAuthenticated,
  onBack,
  onDone,
  token,
  tokenMode,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [website, setWebsite] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const isSignup = mode === 'signup';

  useEffect(() => {
    setError(null);
  }, [mode]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (isSignup && name.trim().length < 2) {
      setError(t(lang, 'nameTooShort'));
      return;
    }
    if (password.length < 8) {
      setError(t(lang, 'passwordTooShort'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t(lang, 'invalidSignup'));
      return;
    }
    setLoading(true);
    try {
      const data = isSignup
        ? await api.signup(name.trim(), email.trim().toLowerCase(), password, website)
        : await api.login(email.trim().toLowerCase(), password);
      onAuthenticated(data);
    } catch (err) {
      setError(friendlyAuthError(err, lang));
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot() {
    setError(null);
    setNotice(null);
    setDevResetUrl(null);
    if (!email.trim()) {
      setError(t(lang, 'invalidSignup'));
      return;
    }
    setForgotLoading(true);
    try {
      const res = await api.forgotPassword(email.trim().toLowerCase());
      if (res.devResetUrl) setDevResetUrl(res.devResetUrl);
      else setNotice(t(lang, 'resetSent'));
    } catch (err) {
      setError(friendlyAuthError(err, lang));
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <div className="min-h-screen text-[var(--sage-text)] flex flex-col">
      <header className="glass-panel border-b px-5 py-4 flex items-center justify-between">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs font-bold text-[var(--sage-muted)] hover:text-[var(--sage-accent)]">
          <ArrowLeft size={15} /> {t(lang, 'backHome')}
        </button>
        <div className="flex items-center gap-2">
          <LockKeyhole size={16} className="text-[#7c58d6]" />
          <span className="font-display font-black text-sm">{t(lang, 'brandName')}</span>
        </div>
      </header>

      <main className="flex-1 grid lg:grid-cols-2 max-w-5xl w-full mx-auto my-auto py-10 px-5 gap-8 items-center">
        <section className="hidden lg:block space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/55 dark:bg-violet-500/15 border border-white/80 dark:border-violet-400/35 text-[#5e3eb8] dark:text-violet-300 text-xs font-bold backdrop-blur-md shadow-sm">
            <Sparkles size={13} /> {t(lang, 'authTagline')}
          </span>
          <h1 className="font-display font-black text-4xl leading-tight">
            {t(lang, 'authTitle')}
          </h1>
          <p className="text-[var(--sage-muted)] leading-relaxed">{t(lang, 'authSubtitle')}</p>
          <div className="grid gap-3 text-sm text-[var(--sage-muted)]">
            <div className="sage-card p-4">
              <strong className="text-[var(--sage-accent)]">{t(lang, 'saveProgress')}</strong>
              <p className="mt-1">{t(lang, 'saveProgressHint')}</p>
            </div>
            <div className="sage-card p-4">
              <strong className="text-[#6d48cc] dark:text-violet-300">{t(lang, 'multiCourse')}</strong>
              <p className="mt-1">{t(lang, 'multiCourseHint')}</p>
            </div>
          </div>
        </section>

        <section className="sage-card p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-black">{isSignup ? t(lang, 'signupTitle') : t(lang, 'loginTitle')}</h2>
              <SectionDetails
                label={isSignup ? 'Sign up' : 'Sign in'}
                details={
                  isSignup
                    ? 'Create an account to save progress, unlock multiple courses, and pick up where you left off on any device.'
                    : 'Sign in to save progress, unlock multiple courses, and pick up where you left off on any device.'
                }
              />
            </div>
              <p className="text-xs text-[var(--sage-muted)] mt-1">
                {isSignup ? t(lang, 'signupHint') : t(lang, 'loginHint')}
              </p>
            </div>
            <div className="flex rounded-full bg-white/45 dark:bg-white/5 border border-white/75 dark:border-white/15 p-1 text-xs font-bold backdrop-blur-md">
              <button
                type="button"
                onClick={() => onModeChange('login')}
                className={`px-3 py-1.5 rounded-full transition ${!isSignup ? 'btn-violet' : 'text-[var(--sage-muted)] hover:text-[var(--sage-text)]'}`}
              >
                {t(lang, 'login')}
              </button>
              <button
                type="button"
                onClick={() => onModeChange('signup')}
                className={`px-3 py-1.5 rounded-full transition ${isSignup ? 'btn-violet' : 'text-[var(--sage-muted)] hover:text-[var(--sage-text)]'}`}
              >
                {t(lang, 'signup')}
              </button>
            </div>
          </div>

          {tokenMode && token ? (
            <TokenPanel
              lang={lang}
              mode={tokenMode}
              token={token}
              onBack={onBack}
              onDone={onDone ?? (() => {})}
            />
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <>
              <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="signup-website">Leave this field empty</label>
                <input
                  id="signup-website"
                  name="website"
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--sage-text)] mb-1.5" htmlFor="auth-name">
                  {t(lang, 'name')}
                </label>
                <input
                  id="auth-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                  minLength={2}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/55 dark:bg-white/10 border border-white/80 dark:border-white/20 backdrop-blur-md text-sm text-[var(--sage-text)] outline-none focus:border-violet-400"
                  placeholder={t(lang, 'namePlaceholder')}
                />
              </div>
              </>
            )}
            <div>
              <label className="block text-xs font-bold text-[var(--sage-text)] mb-1.5" htmlFor="auth-email">
                {t(lang, 'email')}
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-white/55 dark:bg-white/10 border border-white/80 dark:border-white/20 backdrop-blur-md text-sm text-[var(--sage-text)] outline-none focus:border-violet-400"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--sage-text)] mb-1.5" htmlFor="auth-password">
                {t(lang, 'password')}
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                required
                minLength={isSignup ? 8 : undefined}
                className="w-full px-4 py-2.5 rounded-xl bg-white/55 dark:bg-white/10 border border-white/80 dark:border-white/20 backdrop-blur-md text-sm text-[var(--sage-text)] outline-none focus:border-violet-400"
                placeholder="••••••••"
              />
              <p className="text-[11px] text-[var(--sage-muted)] mt-1.5">{t(lang, 'passwordHint')}</p>
            </div>
            {!isSignup && (
              <div className="flex justify-end -mt-2">
                <button
                  type="button"
                  onClick={handleForgot}
                  disabled={forgotLoading || !email.trim()}
                  className="text-[11px] font-bold text-[#6d48cc] dark:text-violet-300 hover:underline disabled:opacity-50"
                >
                  {forgotLoading ? t(lang, 'working') : t(lang, 'forgotPassword')}
                </button>
              </div>
            )}
            {notice && (
              <div role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                {notice}
              </div>
            )}
            {devResetUrl && (
              <div className="rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-2 text-[11px] text-[#3e2480] dark:text-violet-100">
                <span className="font-bold">{t(lang, 'resetSent')}</span>{' '}
                <a href={devResetUrl} className="underline">{devResetUrl}</a>
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-900 dark:text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-violet w-full justify-center px-5 py-3 text-sm disabled:opacity-60"
            >
              {loading ? (isSignup ? t(lang, 'creatingAccount') : t(lang, 'signingIn')) : isSignup ? t(lang, 'createAccount') : t(lang, 'signIn')}
            </button>
          </form>
          )}

          {!tokenMode && (
          <p className="mt-5 text-center text-xs text-[var(--sage-muted)]">
            {isSignup ? t(lang, 'haveAccount') : t(lang, 'noAccount')}{' '}
            <button
              type="button"
              onClick={() => onModeChange(isSignup ? 'login' : 'signup')}
              className="font-bold text-[#6d48cc] dark:text-violet-300 hover:underline"
            >
              {isSignup ? t(lang, 'login') : t(lang, 'signup')}
            </button>
          </p>
          )}
        </section>
      </main>
    </div>
  );
};