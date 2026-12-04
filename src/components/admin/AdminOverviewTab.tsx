import React from 'react';
import {
  Calendar,
  ClipboardList,
  MapPin,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import { TranslationBundle } from '../../data/translations';
import {
  AdminOverviewMetrics,
  CityRecord,
  DoctorApplicationRecord,
  Language,
  SpecialtyItem,
} from '../../types/healthcare';
import { formatCityName, getSpecialtyById } from '../../utils/filtering';

interface AdminOverviewTabProps {
  language: Language;
  t: TranslationBundle;
  metrics: AdminOverviewMetrics;
  recentApplications: DoctorApplicationRecord[];
  specialties: SpecialtyItem[];
  cities: CityRecord[];
  onOpenApplications: () => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  language,
  t,
  metrics,
  recentApplications,
  specialties,
  cities,
  onOpenApplications,
}) => {
  const cards = [
    {
      label: t.adminDashboard.overview.pendingApps,
      value: metrics.pendingApplications,
      icon: ClipboardList,
      accent: 'text-amber-700',
    },
    {
      label: t.adminDashboard.overview.approvedDoctors,
      value: metrics.activeApprovedDoctors,
      icon: UserCheck,
      accent: 'text-[#0D9488]',
    },
    {
      label: t.adminDashboard.overview.registeredPatients,
      value: metrics.totalPatients,
      icon: Users,
      accent: 'text-[#0B2545]',
    },
    {
      label: t.adminDashboard.overview.totalAppointments,
      value: metrics.totalAppointments,
      icon: Calendar,
      accent: 'text-[#0D9488]',
    },
    {
      label: t.adminDashboard.overview.activeSpecialties,
      value: metrics.activeSpecialties || specialties.length,
      icon: Stethoscope,
      accent: 'text-[#0B2545]',
    },
    {
      label: t.adminDashboard.overview.activeCities,
      value: metrics.activeCities || cities.length,
      icon: MapPin,
      accent: 'text-[#0D9488]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                  {card.value}
                </p>
              </div>
              <Icon className={`w-6 h-6 shrink-0 ${card.accent}`} aria-hidden="true" />
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 className="text-lg font-bold text-[#0B2545]">
            {t.adminDashboard.overview.recentAppsTitle}
          </h2>
          <button
            type="button"
            onClick={onOpenApplications}
            className="text-xs sm:text-sm font-semibold text-[#0D9488] hover:underline cursor-pointer"
          >
            {t.adminDashboard.sections.applications}
          </button>
        </div>

        {recentApplications.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">{t.adminDashboard.overview.noRecentApps}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentApplications.slice(0, 5).map((app) => {
              const spec = getSpecialtyById(specialties, app.specialtyId);
              return (
                <div
                  key={app.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#0B2545]">{app.fullName}</p>
                    <p className="text-xs text-slate-600">
                      {(language === 'ur' ? spec?.nameUr : spec?.nameEn) || app.specialtyId} ·{' '}
                      {formatCityName(app.cityId, language, cities)} · PMDC: {app.pmdcNumber}
                    </p>
                  </div>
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
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
