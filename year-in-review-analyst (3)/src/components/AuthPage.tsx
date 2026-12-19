import { useState } from 'react';
import { AlertCircle, ArrowRight, Loader2, Moon, Sun } from 'lucide-react';
import {
  normalizePhoneNumber,
  validateFullName,
  validatePhoneNumber,
} from '../utils/validation';
import { Footer } from './Footer';

type AuthMode = 'signup' | 'login';

const COUNTRY_CODES = [
  { code: '+1', label: 'US / CA (+1)' },
  { code: '+91', label: 'IN (+91)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'AU (+61)' },
  { code: '+49', label: 'DE (+49)' },
  { code: '+33', label: 'FR (+33)' },
  { code: '+81', label: 'JP (+81)' },
  { code: '+65', label: 'SG (+65)' },
  { code: '+971', label: 'AE (+971)' },
];

interface AuthPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  isLoading: boolean;
  serverError: string | null;
  onClearError: () => void;
  onSignup: (name: string, phone: string) => Promise<boolean>;
  onLogin: (phone: string, name?: string) => Promise<boolean>;
}

export function AuthPage({
  isDark,
  onToggleTheme,
  isLoading,
  serverError,
  onClearError,
  onSignup,
  onLogin,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('signup');
  const [name, setName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [localPhone, setLocalPhone] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = localError || serverError;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setLocalError(null);
    onClearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    if (mode === 'signup') {
      const nameErr = validateFullName(name);
      if (nameErr) {
        setLocalError(nameErr);
        return;
      }
    } else if (name.trim().length > 0) {
      const nameErr = validateFullName(name);
      if (nameErr) {
        setLocalError(nameErr);
        return;
      }
    }

    const phoneErr = validatePhoneNumber(countryCode, localPhone);
    if (phoneErr) {
      setLocalError(phoneErr);
      return;
    }

    const normalizedPhone = normalizePhoneNumber(countryCode, localPhone);
    if (mode === 'signup') {
      await onSignup(name.trim(), normalizedPhone);
    } else {
      await onLogin(normalizedPhone, name.trim() || undefined);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <span className="font-serif-display text-lg font-medium tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
            Year-in-Review Analyst
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm px-2 py-1"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
            {isDark ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-5 sm:px-8 py-12 lg:py-20 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <section className="lg:col-span-6 space-y-6">
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Personal &amp; Team Reflection · Local Workspace
            </p>
            <h1 className="font-serif-display text-4xl lg:text-[2.9rem] font-medium tracking-tight leading-[1.1] text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              Turn a year of scattered notes into an honest briefing
            </h1>
            <p className="text-[15.5px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-lg">
              Sign up or log in with your name and phone number to open your workspace, import entries, challenge conclusions, and export privacy-safe stories.
            </p>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-sm text-slate-600 dark:text-slate-300 max-w-md">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">01</span>
                <span>Every insight links directly back to its source record.</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">02</span>
                <span>Sensitive notes stay withheld from shareable story exports.</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">03</span>
                <span>Challenge any conclusion and carry commitments into next year.</span>
              </div>
            </div>
          </section>

          <section className="lg:col-span-6 flex lg:justify-end">
            <div className="w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11192C] p-6 sm:p-8 space-y-6">
              <div className="space-y-4">
                <div
                  className="grid grid-cols-2 gap-1 p-1 rounded-md bg-slate-100 dark:bg-slate-800/70"
                  role="tablist"
                  aria-label="Authentication mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => switchMode('signup')}
                    className={`py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                      mode === 'signup'
                        ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    Sign Up
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => switchMode('login')}
                    className={`py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                      mode === 'login'
                        ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    Log In
                  </button>
                </div>

                <div>
                  <h2 className="font-serif-display text-2xl font-medium text-slate-900 dark:text-slate-50">
                    {mode === 'signup' ? 'Create your account' : 'Welcome back'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {mode === 'signup'
                      ? 'Enter your name and phone number to get started.'
                      : 'Enter your registered phone number to continue.'}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Full Name
                    {mode === 'login' && (
                      <span className="font-normal text-slate-400 dark:text-slate-500 ml-1">
                        (optional)
                      </span>
                    )}
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required={mode === 'signup'}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-phone"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Phone Number
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-[126px] shrink-0 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      id="auth-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      required
                      value={localPhone}
                      onChange={(e) => {
                        setLocalPhone(e.target.value);
                        if (localError) setLocalError(null);
                      }}
                      placeholder="98765 43210"
                      className="flex-1 min-w-0 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {displayedError && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="flex items-start gap-2 rounded-md border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-3 py-2.5 text-xs text-rose-800 dark:text-rose-200"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{displayedError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#11192C]"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  {isLoading
                    ? mode === 'signup'
                      ? 'Creating account…'
                      : 'Logging in…'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Log In'}
                  {!isLoading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                </button>
              </form>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-center">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {mode === 'signup' ? 'Already have an account?' : 'New to Year-in-Review Analyst?'}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
                    className="font-medium text-indigo-700 dark:text-indigo-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
                  >
                    {mode === 'signup' ? 'Log in' : 'Sign up'}
                  </button>
                </p>
                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  SMS verification is not connected. Signing in creates a session token stored in memory for this workspace.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
