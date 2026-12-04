import React, { useState } from 'react';
import { AlertCircle, Info, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import { PageId } from '../types/healthcare';
import { validateAuthForm } from '../utils/filtering';

interface AuthPageProps {
  t: TranslationBundle;
  onNavigate?: (page: PageId) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ t, onNavigate }) => {
  const {
    user,
    patientProfile,
    isDoctor,
    authBusy,
    authError,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    signOutUser,
    clearAuthError,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showConsoleGuide, setShowConsoleGuide] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setShowConsoleGuide(false);
    clearAuthError();

    const res = validateAuthForm({ mode, fullName, email, phone, password });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});

    const outcome =
      mode === 'register'
        ? await signUpWithEmail({ fullName, email, phone, password })
        : await signInWithEmail({ email, password });

    if (outcome.user) {
      setPassword('');
      if (onNavigate) {
        onNavigate(role === 'doctor' ? 'join-doctor' : 'dashboard');
      }
      return;
    }

    setSubmitError(outcome.error || 'Authentication failed.');
    if (outcome.operationNotAllowed) {
      setShowConsoleGuide(true);
    }
  };

  const handleGoogleSignIn = async () => {
    setSubmitError(null);
    setShowConsoleGuide(false);
    const ok = await signInWithGoogle();
    if (ok && onNavigate) {
      onNavigate(role === 'doctor' ? 'join-doctor' : 'dashboard');
    }
  };

  return (
    <div className="bg-slate-50 min-h-[70vh] py-12 sm:py-16">
      <div className="max-w-lg mx-auto px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[#0B2545]">{t.authPage.title}</h1>
          <p className="text-sm sm:text-base text-slate-600">{t.authPage.subtitle}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-start gap-3 text-xs sm:text-sm text-slate-600">
          <Info className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
          <p>{t.authPage.prototypeNotice}</p>
        </div>

        {/* Google Sign-In / Signed-In Session Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          {user ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-6 h-6 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <h2 className="text-lg font-bold text-[#0B2545]">{t.authPage.signedInHeading}</h2>
                  <p className="text-sm text-slate-700 font-medium">
                    {patientProfile?.displayName || user.displayName || user.email}
                  </p>
                  {user.email && (
                    <p dir="ltr" className="text-xs text-slate-500 text-start">
                      {user.email}
                    </p>
                  )}
                  {patientProfile?.phone && (
                    <p dir="ltr" className="text-xs text-slate-500 text-start tabular-nums">
                      {patientProfile.phone}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.authPage.goToDashboard}
                  </button>
                )}
                {onNavigate && isDoctor && (
                  <button
                    type="button"
                    onClick={() => onNavigate('doctor-dashboard')}
                    className="py-2.5 px-4 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.nav.doctorDashboard}
                  </button>
                )}
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('join-doctor')}
                    className="py-2.5 px-4 text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    {t.authPage.goToJoinDoctor}
                  </button>
                )}
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>{t.authPage.signOutBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">{t.authPage.googleSubtitle}</p>
              {authError && !submitError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-2"
                >
                  <span>{authError}</span>
                  <button
                    type="button"
                    onClick={clearAuthError}
                    className="font-semibold underline shrink-0 cursor-pointer"
                  >
                    {t.profileModal.closeBtn}
                  </button>
                </div>
              )}
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleGoogleSignIn()}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {authBusy ? t.dashboard.signingIn : t.authPage.googleSignInBtn}
              </button>
            </div>
          )}
        </div>

        {/* Email & Password Authentication Card (Shown when signed out) */}
        {!user && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            {/* Login / Register Tabs */}
            <div
              role="tablist"
              aria-label={t.authPage.title}
              className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setErrors({});
                  setSubmitError(null);
                  setShowConsoleGuide(false);
                }}
                className={`py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#0B2545] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B2545]'
                }`}
              >
                {t.authPage.loginTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setErrors({});
                  setSubmitError(null);
                  setShowConsoleGuide(false);
                }}
                className={`py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#0B2545] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B2545]'
                }`}
              >
                {t.authPage.registerTab}
              </button>
            </div>

            {/* Patient / Doctor Role Switch */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('patient')}
                  className={`py-2.5 px-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                    role === 'patient'
                      ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0B2545] font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t.authPage.patientRole}
                </button>
                <button
                  type="button"
                  onClick={() => setRole('doctor')}
                  className={`py-2.5 px-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                    role === 'doctor'
                      ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0B2545] font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t.authPage.doctorRole}
                </button>
              </div>
              {role === 'doctor' && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  {t.authPage.doctorRegistrationHint}
                </p>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
                {showConsoleGuide && (
                  <p className="text-xs font-mono text-red-800 ps-6" dir="ltr">
                    Project plexiform-dream-hdrm3 → Authentication → Sign-in method → Email/Password → Enable → Save.
                  </p>
                )}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-sm font-medium text-[#0B2545] mb-1.5"
                  >
                    {t.authPage.fullNameLabel}
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.authPage.fullNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">
                      {t.validation[errors.fullName as keyof typeof t.validation]}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-[#0B2545] mb-1.5"
                >
                  {t.authPage.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.authPage.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">
                    {t.validation[errors.email as keyof typeof t.validation]}
                  </p>
                )}
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-phone"
                    className="block text-sm font-medium text-[#0B2545] mb-1.5"
                  >
                    {t.authPage.phoneLabel}
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.authPage.phonePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 tabular-nums"
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600 mt-1">
                      {t.validation[errors.phone as keyof typeof t.validation]}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-[#0B2545] mb-1.5"
                >
                  {t.authPage.passwordLabel}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.authPage.passwordPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                />
                {errors.password && (
                  <p className="text-xs text-red-600 mt-1">
                    {t.validation[errors.password as keyof typeof t.validation]}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {authBusy
                  ? mode === 'login'
                    ? t.authPage.submittingLogin
                    : t.authPage.submittingRegister
                  : mode === 'login'
                  ? t.authPage.submitLogin
                  : t.authPage.submitRegister}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
