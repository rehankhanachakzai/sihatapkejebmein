import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import { DoctorSearchCriteria, Language, SpecialtyId } from '../types/healthcare';

interface SpecialtiesPageProps {
  language: Language;
  t: TranslationBundle;
  onSelectSpecialty: (criteria: DoctorSearchCriteria) => void;
}

export const SpecialtiesPage: React.FC<SpecialtiesPageProps> = ({
  language,
  t,
  onSelectSpecialty,
}) => {
  const { activeSpecialties } = useAuth();
  const [filterText, setFilterText] = useState('');
  const ArrowIcon = language === 'ur' ? ArrowLeft : ArrowRight;

  const filteredSpecialties = activeSpecialties.filter((s) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      s.nameEn.toLowerCase().includes(q) ||
      s.nameUr.toLowerCase().includes(q) ||
      s.focusEn.toLowerCase().includes(q) ||
      s.focusUr.toLowerCase().includes(q)
    );
  });

  const handleBrowse = (specialtyId: SpecialtyId) => {
    onSelectSpecialty({
      query: '',
      city: 'all',
      specialty: specialtyId,
    });
  };

  return (
    <div className="bg-slate-50 min-h-[70vh] py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#0D9488]">{t.specialtiesPage.countLabel}</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2545]">
              {t.specialtiesPage.title}
            </h1>
            <p className="text-base text-slate-600">{t.specialtiesPage.subtitle}</p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label={t.specialtiesPage.searchPlaceholder}
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={t.specialtiesPage.searchPlaceholder}
              className="w-full ps-10 pe-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSpecialties.map((spec, idx) => (
            <div
              key={spec.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-400 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </p>
                <h2 className="text-xl font-bold text-[#0B2545]">
                  {language === 'ur' ? spec.nameUr : spec.nameEn}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {language === 'ur' ? spec.focusUr : spec.focusEn}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleBrowse(spec.id)}
                className="inline-flex items-center justify-between w-full px-4 py-2.5 text-sm font-semibold text-[#0B2545] bg-slate-50 hover:bg-[#0D9488] hover:text-white border border-slate-200 hover:border-[#0D9488] rounded-lg transition-colors cursor-pointer"
              >
                <span>{t.specialtiesPage.browseDoctors}</span>
                <ArrowIcon className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
