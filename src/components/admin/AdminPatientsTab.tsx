import React, { useState } from 'react';
import { Calendar, Search, ShieldAlert, UserCheck, UserX } from 'lucide-react';
import { TranslationBundle } from '../../data/translations';
import { updatePatientAccountByAdmin } from '../../services/adminService';
import {
  AccountStatus,
  AppointmentRecord,
  CityRecord,
  Language,
  PatientProfile,
} from '../../types/healthcare';
import { filterAdminPatients } from '../../utils/adminSystem';
import { formatCityName } from '../../utils/filtering';

interface AdminPatientsTabProps {
  language: Language;
  t: TranslationBundle;
  patients: PatientProfile[];
  appointments: AppointmentRecord[];
  cities: CityRecord[];
}

export const AdminPatientsTab: React.FC<AdminPatientsTabProps> = ({
  language,
  t,
  patients,
  appointments,
  cities,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'all'>('all');
  const [selectedPatientUid, setSelectedPatientUid] = useState<string | null>(null);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = filterAdminPatients(patients, searchQuery, statusFilter);

  const handleToggleAccount = async (patient: PatientProfile) => {
    const nextStatus: AccountStatus =
      (patient.accountStatus ?? 'active') === 'active' ? 'deactivated' : 'active';
    setActionError(null);
    setBusyUid(patient.uid);
    try {
      await updatePatientAccountByAdmin(patient.uid, {
        accountStatus: nextStatus,
        role: patient.role ?? 'patient',
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-start gap-3 text-xs sm:text-sm text-slate-600">
        <ShieldAlert className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
        <p>{t.adminDashboard.patients.privacyNote}</p>
      </div>

      {actionError && (
        <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
          {actionError}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#0B2545]">
            {t.adminDashboard.patients.title}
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
                placeholder={t.adminDashboard.patients.searchPlaceholder}
                className="w-full sm:w-64 ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AccountStatus | 'all')}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">{t.adminDashboard.patients.allStatuses}</option>
              <option value="active">{t.adminDashboard.patients.active}</option>
              <option value="deactivated">{t.adminDashboard.patients.deactivated}</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            {t.adminDashboard.patients.emptyText}
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((patient) => {
              const status = patient.accountStatus ?? 'active';
              const patientAppts = appointments.filter((a) => a.patientId === patient.uid);
              const isExpanded = selectedPatientUid === patient.uid;

              return (
                <div
                  key={patient.uid}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#0B2545]">{patient.displayName}</span>
                        <span
                          className={`text-xs font-bold ${
                            status === 'active' ? 'text-[#0D9488]' : 'text-red-700'
                          }`}
                        >
                          {status === 'active'
                            ? t.adminDashboard.patients.active
                            : t.adminDashboard.patients.deactivated}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span dir="ltr" className="font-medium text-[#0B2545] tabular-nums">
                          {patient.phone || t.adminDashboard.patients.noPhone}
                        </span>
                        {patient.email && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span dir="ltr">{patient.email}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{formatCityName(patient.preferredCity, language, cities)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{patientAppts.length} bookings</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPatientUid(isExpanded ? null : patient.uid)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B2545] bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                        <span>{t.adminDashboard.patients.inspectAppointments}</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyUid === patient.uid}
                        onClick={() => void handleToggleAccount(patient)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                          status === 'active'
                            ? 'text-red-700 bg-white border border-red-200 hover:bg-red-50'
                            : 'text-white bg-[#0D9488] hover:bg-[#0F766E]'
                        }`}
                      >
                        {status === 'active' ? (
                          <>
                            <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.adminDashboard.patients.deactivateBtn}</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.adminDashboard.patients.activateBtn}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2 text-xs">
                      {patientAppts.length === 0 ? (
                        <p className="text-slate-500">
                          {t.adminDashboard.appointments.emptyText}
                        </p>
                      ) : (
                        patientAppts.map((appt) => (
                          <div
                            key={appt.id}
                            className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b last:border-b-0 border-slate-100"
                          >
                            <span className="font-medium text-[#0B2545]">
                              {language === 'ur' ? appt.doctorNameUr : appt.doctorNameEn} ·{' '}
                              <span dir="ltr" className="tabular-nums">
                                {appt.preferredDate}
                              </span>
                            </span>
                            <span className="font-bold uppercase text-[#0D9488]">
                              {appt.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
