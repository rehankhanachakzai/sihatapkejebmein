import React from 'react';
import { DoctorDashboard } from '../components/DoctorDashboard';
import { TranslationBundle } from '../data/translations';
import { AppointmentRecord, Language, PageId } from '../types/healthcare';

interface DoctorDashboardPageProps {
  language: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
  onJoinConsultation: (appointment: AppointmentRecord) => void;
}

export const DoctorDashboardPage: React.FC<DoctorDashboardPageProps> = ({
  language,
  t,
  onNavigate,
  onJoinConsultation,
}) => {
  return (
    <div className="bg-slate-50 min-h-[75vh] py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2545]">
            {t.doctorDashboard.title}
          </h1>
          <p className="text-base text-slate-600 max-w-3xl">{t.doctorDashboard.subtitle}</p>
        </div>

        <DoctorDashboard
          language={language}
          t={t}
          onNavigate={onNavigate}
          onJoinConsultation={onJoinConsultation}
        />
      </div>
    </div>
  );
};
