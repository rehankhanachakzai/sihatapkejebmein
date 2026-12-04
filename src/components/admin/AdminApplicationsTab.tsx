import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { TranslationBundle } from '../../data/translations';
import {
  approveDoctorApplication,
  rejectDoctorApplication,
} from '../../services/adminService';
import {
  ApplicationStatus,
  CityRecord,
  DoctorApplicationRecord,
  Language,
  SpecialtyItem,
} from '../../types/healthcare';
import { filterAdminApplications } from '../../utils/adminSystem';
import { formatCityName, getSpecialtyById } from '../../utils/filtering';

interface AdminApplicationsTabProps {
  language: Language;
  t: TranslationBundle;
  adminUid: string;
  applications: DoctorApplicationRecord[];
  specialties: SpecialtyItem[];
  cities: CityRecord[];
}

export const AdminApplicationsTab: React.FC<AdminApplicationsTabProps> = ({
  language,
  t,
  adminUid,
  applications,
  specialties,
  cities,
}) => {
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<DoctorApplicationRecord | null>(null);
  const [credentialsChecked, setCredentialsChecked] = useState(false);
  const [initialFee, setInitialFee] = useState('1500');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectMode, setRejectMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = filterAdminApplications(applications, statusFilter, searchQuery);

  const openModal = (app: DoctorApplicationRecord) => {
    setSelectedApp(app);
    setCredentialsChecked(app.credentialsReviewed);
    setInitialFee('1500');
    setRejectionReason(app.rejectionReason || '');
    setRejectMode(false);
    setActionError(null);
  };

  const handleApprove = async () => {
    if (!selectedApp) return;
    setActionError(null);
    setBusy(true);
    try {
      await approveDoctorApplication(
        selectedApp,
        adminUid,
        credentialsChecked,
        Number(initialFee) || 1500
      );
      setSelectedApp(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!selectedApp) return;
    setActionError(null);
    setBusy(true);
    try {
      await rejectDoctorApplication(
        selectedApp.id,
        adminUid,
        rejectionReason,
        credentialsChecked
      );
      setSelectedApp(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#0B2545]">
            {t.adminDashboard.applications.title}
          </h2>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.adminDashboard.applications.searchPlaceholder}
                className="w-full sm:w-64 ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ApplicationStatus | 'ALL')
              }
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="ALL">{t.adminDashboard.applications.allStatuses}</option>
              <option value="PENDING">PENDING</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            {t.adminDashboard.applications.emptyText}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pe-4 text-start font-semibold">
                    {t.adminDashboard.applications.fields.fullName}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.applications.fields.specialty}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.applications.fields.city}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.applications.fields.pmdcNumber}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.applications.fields.status}
                  </th>
                  <th className="py-3 ps-3 text-end font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((app) => {
                  const spec = getSpecialtyById(specialties, app.specialtyId);
                  return (
                    <tr key={app.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 pe-4">
                        <p className="font-semibold text-[#0B2545]">{app.fullName}</p>
                        <p className="text-xs text-slate-500" dir="ltr">
                          {app.phone} · {app.email}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        {(language === 'ur' ? spec?.nameUr : spec?.nameEn) ||
                          app.specialtyId}
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        {formatCityName(app.cityId, language, cities)}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-[#0B2545]" dir="ltr">
                        {app.pmdcNumber}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`text-xs font-bold ${
                            app.status === 'APPROVED'
                              ? 'text-[#0D9488]'
                              : app.status === 'REJECTED'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 ps-3 text-end">
                        <button
                          type="button"
                          onClick={() => openModal(app)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.adminDashboard.applications.viewApplication}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Application Detail & Verification Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2545]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-200">
              <div>
                <p className="text-xs font-bold text-[#0D9488]">{selectedApp.status}</p>
                <h3 className="text-xl font-bold text-[#0B2545] mt-0.5">
                  {selectedApp.fullName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5" dir="ltr">
                  ID: {selectedApp.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              {actionError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
                >
                  {actionError}
                </div>
              )}

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.phone}
                  </dt>
                  <dd className="font-medium text-[#0B2545]" dir="ltr">
                    {selectedApp.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.email}
                  </dt>
                  <dd className="font-medium text-[#0B2545]" dir="ltr">
                    {selectedApp.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.city}
                  </dt>
                  <dd className="font-medium text-[#0B2545]">
                    {formatCityName(selectedApp.cityId, language, cities)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.specialty}
                  </dt>
                  <dd className="font-medium text-[#0B2545]">
                    {(language === 'ur'
                      ? getSpecialtyById(specialties, selectedApp.specialtyId)?.nameUr
                      : getSpecialtyById(specialties, selectedApp.specialtyId)?.nameEn) ||
                      selectedApp.specialtyId}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.qualifications}
                  </dt>
                  <dd className="font-medium text-[#0B2545]">{selectedApp.qualifications}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.university}
                  </dt>
                  <dd className="font-medium text-[#0B2545]">{selectedApp.university}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.graduationYear}
                  </dt>
                  <dd className="font-medium text-[#0B2545] tabular-nums">
                    {selectedApp.graduationYear}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.experience}
                  </dt>
                  <dd className="font-medium text-[#0B2545]">{selectedApp.experience}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.pmdcNumber}
                  </dt>
                  <dd className="font-mono font-semibold text-[#0B2545]" dir="ltr">
                    {selectedApp.pmdcNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">
                    {t.adminDashboard.applications.fields.appliedOn}
                  </dt>
                  <dd className="font-medium text-[#0B2545] tabular-nums" dir="ltr">
                    {new Date(selectedApp.createdAtMs).toISOString().slice(0, 10)}
                  </dd>
                </div>
              </dl>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-xs font-bold text-[#0B2545]">
                  {t.adminDashboard.applications.fields.documents}
                </p>
                <ul className="space-y-1.5">
                  {selectedApp.submittedDocuments.map((d, i) => (
                    <li
                      key={`${d.fileName}-${i}`}
                      className="flex items-center gap-2 text-xs text-slate-700"
                    >
                      <FileText className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
                      <span className="font-semibold uppercase">{d.type}:</span>
                      <span dir="ltr">{d.fileName}</span>
                      {d.referenceNote && (
                        <span className="text-slate-500">({d.referenceNote})</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {selectedApp.status !== 'APPROVED' && (
                <div className="p-4 rounded-xl border border-slate-200 space-y-4">
                  <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0B2545] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={credentialsChecked}
                      onChange={(e) => setCredentialsChecked(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#0D9488]"
                    />
                    <span className="font-medium">
                      {t.adminDashboard.applications.credentialCheckLabel}
                    </span>
                  </label>

                  {!rejectMode ? (
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
                      <div>
                        <label
                          htmlFor="admin-initial-fee"
                          className="block text-xs font-semibold text-slate-600 mb-1"
                        >
                          {t.adminDashboard.applications.defaultFeeLabel}
                        </label>
                        <input
                          id="admin-initial-fee"
                          type="number"
                          min={0}
                          max={50000}
                          dir="ltr"
                          value={initialFee}
                          onChange={(e) => setInitialFee(e.target.value)}
                          className="w-40 px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setRejectMode(true)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          <span>{t.adminDashboard.applications.rejectBtn}</span>
                        </button>

                        <button
                          type="button"
                          disabled={busy || !credentialsChecked}
                          onClick={() => void handleApprove()}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 rounded-lg cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                          <span>{t.adminDashboard.applications.confirmApprove}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label
                          htmlFor="admin-rejection-reason"
                          className="block text-xs font-semibold text-[#0B2545] mb-1"
                        >
                          {t.adminDashboard.applications.rejectionReasonLabel}
                        </label>
                        <textarea
                          id="admin-rejection-reason"
                          rows={2}
                          maxLength={300}
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder={t.adminDashboard.applications.rejectionPlaceholder}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setRejectMode(false)}
                          className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                        >
                          {t.dashboard.actions.cancelEdit}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleReject()}
                          className="px-4 py-2 text-sm font-semibold text-white bg-red-700 hover:bg-red-800 disabled:opacity-50 rounded-lg cursor-pointer"
                        >
                          {t.adminDashboard.applications.confirmReject}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedApp.status === 'APPROVED' && (
                <div className="p-4 rounded-xl bg-[#0D9488]/10 border border-[#0D9488]/30 flex items-center gap-2 text-sm text-[#0B2545]">
                  <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0" aria-hidden="true" />
                  <span>
                    Published Doctor Profile ID:{' '}
                    <span dir="ltr" className="font-mono font-semibold">
                      {selectedApp.publishedDoctorId}
                    </span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
