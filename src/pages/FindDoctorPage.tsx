import React from 'react';
import { Info, RotateCcw, Search } from 'lucide-react';
import { DoctorCard } from '../components/DoctorCard';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import {
  CityFilter,
  DoctorProfile,
  DoctorSearchCriteria,
  Language,
  SpecialtyId,
} from '../types/healthcare';
import { filterDoctors } from '../utils/filtering';

interface FindDoctorPageProps {
  language: Language;
  t: TranslationBundle;
  criteria: DoctorSearchCriteria;
  onChangeCriteria: (next: DoctorSearchCriteria) => void;
  onViewProfile: (doctor: DoctorProfile) => void;
  savedDoctorIds?: Set<string>;
  onToggleSave?: (doctor: DoctorProfile) => void;
}

export const FindDoctorPage: React.FC<FindDoctorPageProps> = ({
  language,
  t,
  criteria,
  onChangeCriteria,
  onViewProfile,
  savedDoctorIds,
  onToggleSave,
}) => {
  const { catalogDoctors, activeSpecialties, activeCities } = useAuth();
  const filtered = filterDoctors(catalogDoctors, activeSpecialties, criteria, activeCities);

  const cityTabs: { id: CityFilter; label: string }[] = [
    { id: 'all', label: t.findDoctor.filterAllCities },
    ...activeCities.map((c) => ({
      id: c.id,
      label: language === 'ur' ? c.nameUr : c.nameEn,
    })),
  ];

  const handleReset = () => {
    onChangeCriteria({ query: '', city: 'all', specialty: 'all' });
  };

  return (
    <div className="bg-slate-50 min-h-[70vh] py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2545]">{t.findDoctor.title}</h1>
          <p className="text-base text-slate-600">{t.findDoctor.subtitle}</p>
        </div>

        <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl flex items-start gap-3">
          <Info className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#0B2545]">{t.findDoctor.demoNoticeTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t.findDoctor.demoNoticeBody}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="group"
              aria-label={t.hero.cityLabel}
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
            >
              {cityTabs.map((tab) => {
                const active = criteria.city === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeCriteria({ ...criteria, city: tab.id })}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#0B2545] shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-[#0B2545]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 lg:max-w-2xl">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label={t.findDoctor.searchInputLabel}
                  value={criteria.query}
                  onChange={(e) => onChangeCriteria({ ...criteria, query: e.target.value })}
                  placeholder={t.findDoctor.searchInputPlaceholder}
                  className="w-full ps-10 pe-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                />
              </div>

              <select
                aria-label={t.findDoctor.specialtyFilterLabel}
                value={criteria.specialty}
                onChange={(e) =>
                  onChangeCriteria({
                    ...criteria,
                    specialty: e.target.value as SpecialtyId | 'all',
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              >
                <option value="all">{t.hero.allSpecialties}</option>
                {activeSpecialties.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {language === 'ur' ? spec.nameUr : spec.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs sm:text-sm text-slate-600">
            <p className="tabular-nums">
              {t.findDoctor.resultsCount.replace('{count}', String(filtered.length))}
            </p>
            {(criteria.query || criteria.city !== 'all' || criteria.specialty !== 'all') && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.findDoctor.resetFilters}</span>
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                language={language}
                t={t}
                onViewProfile={onViewProfile}
                isSaved={savedDoctorIds?.has(doctor.id) ?? false}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <h2 className="text-lg font-bold text-[#0B2545]">{t.findDoctor.emptyTitle}</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">{t.findDoctor.emptyBody}</p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
            >
              {t.findDoctor.resetFilters}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
