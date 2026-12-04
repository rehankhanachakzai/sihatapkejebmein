import React from 'react';
import { PatientDashboard } from '../components/PatientDashboard';
import { TranslationBundle } from '../data/translations';
import { AppointmentRecord, DoctorProfile, Language, PageId } from '../types/healthcare';

interface DashboardPageProps {
  language: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
  onViewProfile: (doctor: DoctorProfile) => void;
  onOpenBooking: (doctor: DoctorProfile | null) => void;
  onJoinConsultation: (appointment: AppointmentRecord) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  language,
  t,
  onNavigate,
  onViewProfile,
  onOpenBooking,
  onJoinConsultation,
}) => {
  return (
    <div className="bg-slate-50 min-h-[75vh] py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2545]">{t.dashboard.title}</h1>
          <p className="text-base text-slate-600 max-w-3xl">{t.dashboard.subtitle}</p>
        </div>

        <PatientDashboard
          language={language}
          t={t}
          onNavigate={onNavigate}
          onViewProfile={onViewProfile}
          onOpenBooking={onOpenBooking}
          onJoinConsultation={onJoinConsultation}
        />
      </div>
    </div>
  );
};
