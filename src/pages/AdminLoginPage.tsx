import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { LogoMark } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import { Language, PageId } from '../types/healthcare';

interface AdminLoginPageProps {
  language: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  language,
  t,
  onNavigate,
}) => {
  const {
    user,
    authReady,
    authBusy,
    authError,
    isAdmin,
    adminCheckLoading,
    adminVerificationError,
    signInWithGoogle,
    signOutUser,
    verifyAdminSession,
    clearAuthError,
  } = useAuth();

  const ArrowIcon = language === 'ur' ? ArrowLeft : ArrowRight;

  const handleAdminSignIn = async () => {
    const loggedInUser = await signInWithGoogle();
    if (loggedInUser) {
      const check = await verifyAdminSession(loggedInUser);
      if (check?.isAuthorizedAdmin) {
        onNavigate('admin-dashboard');
      }
    }
  };

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <LogoMark className="w-12 h-12" />
          </div>
          <h1 className="text-3xl font-bold text-[#0B2545]">{t.adminLogin.title}</h1>
          <p className="text-sm sm:text-base text-slate-600">{t.adminLogin.subtitle}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
          <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
          <p>{t.adminLogin.securityNote}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          {!authReady ? (
            <p className="text-sm text-slate-600 text-center py-4">{t.dashboard.loadingText}</p>
          ) : !user ? (
            <div className="space-y-4">
              {authError && (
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
                disabled={authBusy || adminCheckLoading}
                onClick={() => void handleAdminSignIn()}
                className="w-full py-3.5 px-4 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {authBusy || adminCheckLoading ? t.adminLogin.verifyingBtn : t.adminLogin.googleBtn}
              </button>
            </div>
          ) : adminCheckLoading ? (
            <p className="text-sm text-slate-600 text-center py-4">{t.adminLogin.verifyingBtn}</p>
          ) : isAdmin ? (
            <div className="space-y-5">
              <div className="p-4 rounded-lg bg-[#0D9488]/10 border border-[#0D9488]/30 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5 text-sm">
                  <p className="font-bold text-[#0B2545]">{t.adminDashboard.verifiedBadge}</p>
                  <p className="text-slate-700">
                    {t.adminLogin.signedInLabel}: <span dir="ltr">{user.email}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('admin-dashboard')}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                >
                  <span>{t.adminLogin.openDashboardBtn}</span>
                  <ArrowIcon className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 py-3 px-4 text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>{t.adminLogin.signOutBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                role="alert"
                className="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3"
              >
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-red-900">{t.adminLogin.accessDeniedTitle}</p>
                  <p className="text-red-800">{t.adminLogin.accessDeniedBody}</p>
                  <p className="text-xs text-red-700" dir="ltr">
                    {user.email} · {adminVerificationError || 'Unauthorized role'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>{t.adminLogin.signOutBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="py-2.5 px-4 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  {t.adminLogin.backHomeBtn}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* First Admin Assignment Guide */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#0B2545]">{t.adminLogin.bootstrapTitle}</h2>
          <ol className="space-y-2 text-xs sm:text-sm text-slate-600 list-decimal ps-5">
            {t.adminLogin.bootstrapSteps.map((step, idx) => (
              <li key={idx} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};
