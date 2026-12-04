import React, { useEffect, useState } from 'react';
import {
  Calendar,
  ClipboardList,
  Globe,
  LayoutDashboard,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import { AdminApplicationsTab } from '../components/admin/AdminApplicationsTab';
import { AdminAppointmentsTab } from '../components/admin/AdminAppointmentsTab';
import { AdminCitiesTab } from '../components/admin/AdminCitiesTab';
import { AdminDoctorsTab } from '../components/admin/AdminDoctorsTab';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminPatientsTab } from '../components/admin/AdminPatientsTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { AdminSpecialtiesTab } from '../components/admin/AdminSpecialtiesTab';
import { SPECIALTIES } from '../data/specialties';
import { TranslationBundle } from '../data/translations';
import { useAuth } from '../context/AuthContext';
import {
  subscribeAllAdmins,
  subscribeAllAppointmentsAdmin,
  subscribeAllDoctorApplications,
  subscribeAllDoctorsAdmin,
  subscribeAllPatientsAdmin,
  subscribeCities,
  subscribeSpecialties,
} from '../services/adminService';
import {
  AdminRecord,
  AppointmentRecord,
  CityRecord,
  DirectoryDoctorRecord,
  DoctorApplicationRecord,
  Language,
  PageId,
  PatientProfile,
  SpecialtyRecord,
} from '../types/healthcare';
import { computeAdminMetrics, DEFAULT_CITIES } from '../utils/adminSystem';

interface AdminDashboardPageProps {
  language: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
}

type AdminSection =
  | 'overview'
  | 'applications'
  | 'doctors'
  | 'patients'
  | 'appointments'
  | 'specialties'
  | 'cities'
  | 'settings';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  language,
  t,
  onNavigate,
}) => {
  const {
    user,
    authReady,
    isAdmin,
    serverVerifiedAdmin,
    adminCheckLoading,
    websiteSettings,
    signOutUser,
  } = useAuth();

  const [section, setSection] = useState<AdminSection>('overview');
  const [applications, setApplications] = useState<DoctorApplicationRecord[]>([]);
  const [doctors, setDoctors] = useState<DirectoryDoctorRecord[]>([]);
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [specialties, setSpecialties] = useState<SpecialtyRecord[]>(
    SPECIALTIES.map((s) => ({ ...s, isActive: true }))
  );
  const [cities, setCities] = useState<CityRecord[]>(DEFAULT_CITIES);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user || !isAdmin || !serverVerifiedAdmin) return;

    const onErr = (err: Error) => setAdminError(err.message);
    const unsubApps = subscribeAllDoctorApplications(setApplications, onErr);
    const unsubDocs = subscribeAllDoctorsAdmin(setDoctors, onErr);
    const unsubPatients = subscribeAllPatientsAdmin(setPatients, onErr);
    const unsubAppts = subscribeAllAppointmentsAdmin(setAppointments, onErr);
    const unsubSpecs = subscribeSpecialties((recs) => {
      if (recs.length > 0) setSpecialties(recs);
    });
    const unsubCities = subscribeCities((recs) => {
      if (recs.length > 0) setCities(recs);
    });
    const unsubAdmins = subscribeAllAdmins(setAdmins, onErr);

    return () => {
      unsubApps();
      unsubDocs();
      unsubPatients();
      unsubAppts();
      unsubSpecs();
      unsubCities();
      unsubAdmins();
    };
  }, [authReady, user, isAdmin, serverVerifiedAdmin]);

  if (!authReady || adminCheckLoading) {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-16 px-4 text-center text-sm text-slate-600">
        {t.adminLogin.verifyingBtn}
      </div>
    );
  }

  if (!user || !isAdmin || !serverVerifiedAdmin) {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-14 px-4">
        <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <ShieldCheck className="w-10 h-10 text-[#0B2545] mx-auto" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#0B2545]">
            {!user ? t.adminLogin.title : t.adminLogin.accessDeniedTitle}
          </h1>
          <p className="text-sm text-slate-600">
            {!user ? t.adminLogin.subtitle : t.adminLogin.accessDeniedBody}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('admin-login')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
            >
              {t.adminLogin.title}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
            >
              {t.adminLogin.backHomeBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const metrics = computeAdminMetrics({
    patients,
    applications,
    doctors,
    appointments,
    specialties,
    cities,
  });

  const navItems: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: t.adminDashboard.sections.overview, icon: LayoutDashboard },
    { id: 'patients', label: t.adminDashboard.sections.patients, icon: Users },
    { id: 'doctors', label: t.adminDashboard.sections.doctors, icon: UserCheck },
    {
      id: 'applications',
      label: t.adminDashboard.sections.applications,
      icon: ClipboardList,
      badge: metrics.pendingApplications || undefined,
    },
    { id: 'appointments', label: t.adminDashboard.sections.appointments, icon: Calendar },
    { id: 'specialties', label: t.adminDashboard.sections.specialties, icon: Stethoscope },
    { id: 'cities', label: t.adminDashboard.sections.cities, icon: MapPin },
    { id: 'settings', label: t.adminDashboard.sections.settings, icon: Settings },
  ];

  return (
    <div className="bg-slate-50 min-h-[80vh] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t.adminDashboard.verifiedBadge}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr">{user.email}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">
              {t.adminDashboard.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">{t.adminDashboard.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
              <span>{t.adminDashboard.backToSite}</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{t.adminDashboard.signOut}</span>
            </button>
          </div>
        </div>

        {adminError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700"
          >
            {adminError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar / Mobile Nav */}
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B2545] text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#2DD4BF]' : 'text-[#0D9488]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        active ? 'text-[#2DD4BF]' : 'text-amber-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Section Workspace */}
          <div className="lg:col-span-9 min-w-0">
            {section === 'overview' && (
              <AdminOverviewTab
                language={language}
                t={t}
                metrics={metrics}
                recentApplications={applications}
                specialties={specialties}
                cities={cities}
                onOpenApplications={() => setSection('applications')}
              />
            )}

            {section === 'applications' && (
              <AdminApplicationsTab
                language={language}
                t={t}
                adminUid={user.uid}
                applications={applications}
                specialties={specialties}
                cities={cities}
              />
            )}

            {section === 'doctors' && (
              <AdminDoctorsTab
                language={language}
                t={t}
                doctors={doctors}
                specialties={specialties}
                cities={cities}
              />
            )}

            {section === 'patients' && (
              <AdminPatientsTab
                language={language}
                t={t}
                patients={patients}
                appointments={appointments}
                cities={cities}
              />
            )}

            {section === 'appointments' && (
              <AdminAppointmentsTab
                language={language}
                t={t}
                appointments={appointments}
              />
            )}

            {section === 'specialties' && (
              <AdminSpecialtiesTab
                language={language}
                t={t}
                specialties={specialties}
              />
            )}

            {section === 'cities' && (
              <AdminCitiesTab language={language} t={t} cities={cities} />
            )}

            {section === 'settings' && (
              <AdminSettingsTab
                t={t}
                currentAdminUid={user.uid}
                settings={websiteSettings}
                admins={admins}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
