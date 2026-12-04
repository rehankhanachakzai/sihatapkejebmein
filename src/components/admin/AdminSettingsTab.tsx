import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { TranslationBundle } from '../../data/translations';
import {
  grantAdminAccess,
  saveWebsiteSettings,
  updateAdminStatus,
} from '../../services/adminService';
import { AdminRecord, WebsiteSettingsRecord } from '../../types/healthcare';

interface AdminSettingsTabProps {
  t: TranslationBundle;
  currentAdminUid: string;
  settings: WebsiteSettingsRecord;
  admins: AdminRecord[];
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  t,
  currentAdminUid,
  settings,
  admins,
}) => {
  const [form, setForm] = useState<WebsiteSettingsRecord>(settings);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const [grantUid, setGrantUid] = useState('');
  const [grantEmail, setGrantEmail] = useState('');
  const [grantName, setGrantName] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [granting, setGranting] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    try {
      await saveWebsiteSettings(form);
      setSavedBanner(true);
    } finally {
      setSaving(false);
    }
  };

  const handleGrantAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    const cleanedUid = grantUid.trim();
    const cleanedEmail = grantEmail.trim().toLowerCase();
    const cleanedName = grantName.trim() || 'Administrator';
    if (!cleanedUid || !cleanedEmail) {
      setAdminError('Target Firebase UID and verified email address are required.');
      return;
    }
    setGranting(true);
    try {
      await grantAdminAccess({
        uid: cleanedUid,
        email: cleanedEmail,
        displayName: cleanedName,
        grantedBy: currentAdminUid,
      });
      setGrantUid('');
      setGrantEmail('');
      setGrantName('');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : String(err));
    } finally {
      setGranting(false);
    }
  };

  const handleToggleAdminStatus = async (admin: AdminRecord) => {
    setAdminError(null);
    if (admin.email.toLowerCase() === 'rr08312008@gmail.com') {
      setAdminError('The primary project owner administrator cannot be revoked.');
      return;
    }
    try {
      await updateAdminStatus(admin.uid, admin.displayName, !admin.isActive);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleSaveSettings(e)}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm"
      >
        <h2 className="text-lg font-bold text-[#0B2545]">{t.adminDashboard.settings.title}</h2>

        {savedBanner && (
          <div className="p-3 rounded-lg bg-[#0D9488]/10 border border-[#0D9488]/30 text-xs text-[#0B2545] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
            <span>{t.adminDashboard.settings.savedNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B2545] mb-1">
              {t.adminDashboard.settings.siteNameEn}
            </label>
            <input
              type="text"
              required
              value={form.siteNameEn}
              onChange={(e) => setForm({ ...form, siteNameEn: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2545] mb-1">
              {t.adminDashboard.settings.siteNameUr}
            </label>
            <input
              type="text"
              required
              value={form.siteNameUr}
              onChange={(e) => setForm({ ...form, siteNameUr: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2545] mb-1">
              {t.adminDashboard.settings.taglineEn}
            </label>
            <input
              type="text"
              required
              value={form.taglineEn}
              onChange={(e) => setForm({ ...form, taglineEn: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2545] mb-1">
              {t.adminDashboard.settings.taglineUr}
            </label>
            <input
              type="text"
              required
              value={form.taglineUr}
              onChange={(e) => setForm({ ...form, taglineUr: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2545] mb-1">
              {t.adminDashboard.settings.rehanPhone}
            </label>
            <input
              type="text"
              required
              dir="ltr"
              value={form.supportPhoneRehan}
              onChange={(e) => setForm({ ...form, supportPhoneRehan: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2545] mb-1">
              {t.adminDashboard.settings.haiderPhone}
            </label>
            <input
              type="text"
              required
              dir="ltr"
              value={form.supportPhoneHaider}
              onChange={(e) => setForm({ ...form, supportPhoneHaider: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-[#0B2545]">
          <input
            type="checkbox"
            checked={form.maintenanceBannerEnabled}
            onChange={(e) =>
              setForm({ ...form, maintenanceBannerEnabled: e.target.checked })
            }
            className="w-4 h-4 accent-[#0D9488]"
          />
          <span>{t.adminDashboard.settings.bannerEnabled}</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B2545] mb-1">
              {t.adminDashboard.settings.bannerEn}
            </label>
            <input
              type="text"
              value={form.maintenanceBannerEn}
              onChange={(e) => setForm({ ...form, maintenanceBannerEn: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2545] mb-1">
              {t.adminDashboard.settings.bannerUr}
            </label>
            <input
              type="text"
              value={form.maintenanceBannerUr}
              onChange={(e) => setForm({ ...form, maintenanceBannerUr: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
        >
          {t.adminDashboard.settings.saveSettingsBtn}
        </button>
      </form>

      {/* Admin Registry Management */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-base font-bold text-[#0B2545]">
              {t.adminDashboard.settings.adminRegistryTitle}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {t.adminDashboard.settings.adminRegistrySubtitle}
            </p>
          </div>
        </div>

        {adminError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {adminError}
          </div>
        )}

        <form onSubmit={(e) => void handleGrantAdmin(e)} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            dir="ltr"
            value={grantUid}
            onChange={(e) => setGrantUid(e.target.value)}
            placeholder={t.adminDashboard.settings.grantUidLabel}
            className="px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
          />
          <input
            type="email"
            required
            dir="ltr"
            value={grantEmail}
            onChange={(e) => setGrantEmail(e.target.value)}
            placeholder={t.adminDashboard.settings.grantEmailLabel}
            className="px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            required
            value={grantName}
            onChange={(e) => setGrantName(e.target.value)}
            placeholder={t.adminDashboard.settings.grantNameLabel}
            className="px-3 py-2 border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            disabled={granting}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
          >
            {t.adminDashboard.settings.grantBtn}
          </button>
        </form>

        {admins.length > 0 && (
          <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
            {admins.map((admin) => (
              <div
                key={admin.uid}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-[#0B2545]">{admin.displayName}</span>{' '}
                  <span dir="ltr" className="text-slate-600">
                    ({admin.email})
                  </span>
                  <p dir="ltr" className="font-mono text-slate-400">
                    UID: {admin.uid}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-bold ${
                      admin.isActive ? 'text-[#0D9488]' : 'text-red-700'
                    }`}
                  >
                    {admin.isActive ? 'ACTIVE' : 'REVOKED'}
                  </span>
                  {admin.uid !== currentAdminUid &&
                    admin.email.toLowerCase() !== 'rr08312008@gmail.com' && (
                      <button
                        type="button"
                        onClick={() => void handleToggleAdminStatus(admin)}
                        className="px-2.5 py-1 border border-slate-300 rounded bg-white hover:bg-slate-50 cursor-pointer"
                      >
                        {admin.isActive ? 'Revoke' : 'Restore'}
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
