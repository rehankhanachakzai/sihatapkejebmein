import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { DoctorCard } from '../components/DoctorCard';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import {
  CityFilter,
  DoctorProfile,
  DoctorSearchCriteria,
  Language,
  PageId,
  SpecialtyId,
} from '../types/healthcare';
import { getFeaturedDoctors } from '../utils/filtering';

interface HomePageProps {
  language: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
  onSearchDoctors: (criteria: DoctorSearchCriteria) => void;
  onViewProfile: (doctor: DoctorProfile) => void;
  onOpenBooking: () => void;
  savedDoctorIds?: Set<string>;
  onToggleSave?: (doctor: DoctorProfile) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  language,
  t,
  onNavigate,
  onSearchDoctors,
  onViewProfile,
  onOpenBooking,
  savedDoctorIds,
  onToggleSave,
}) => {
  const { catalogDoctors, activeSpecialties, activeCities, websiteSettings } = useAuth();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<CityFilter>('all');
  const [specialty, setSpecialty] = useState<SpecialtyId | 'all'>('all');
  const [heroImgError, setHeroImgError] = useState(false);

  const featuredDoctors = getFeaturedDoctors(catalogDoctors, 4);
  const ArrowIcon = language === 'ur' ? ArrowLeft : ArrowRight;
  const rehanPhone = websiteSettings.supportPhoneRehan || '03180004417';
  const haiderPhone = websiteSettings.supportPhoneHaider || '03273802949';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchDoctors({ query, city, specialty });
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 lg:pt-12 lg:pb-16">
          {/* Two-column balanced hero split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs sm:text-sm font-semibold text-[#0D9488] tracking-wide">
                {t.hero.kicker}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B2545] tracking-tight leading-[1.15]">
                {t.hero.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('find-doctor')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2545]"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>{t.hero.ctaFind}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
                >
                  <Calendar className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  <span>{t.hero.ctaBook}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('join-doctor')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm sm:text-base font-medium text-[#0B2545] hover:text-[#0D9488] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{t.hero.ctaJoin}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex">
              <div className="relative w-full min-h-[240px] lg:min-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_telemedicine_care_1795935139826.jpg"
                    alt={t.brandName}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#0B2545] to-[#0D9488] text-white text-center">
                    <Stethoscope className="w-12 h-12 mb-3 text-white/90" aria-hidden="true" />
                    <p className="font-bold text-lg">{t.brandName}</p>
                    <p className="text-sm text-white/80 mt-1">{t.tagline}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width Doctor Search Bar below the hero split */}
          <form
            onSubmit={handleSearchSubmit}
            aria-label={t.hero.ctaFind}
            className="mt-10 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              <div className="md:col-span-4">
                <label
                  htmlFor="hero-search-query"
                  className="block text-xs font-semibold text-[#0B2545] mb-1.5"
                >
                  {t.findDoctor.searchInputLabel}
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-search-query"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.hero.searchPlaceholder}
                    className="w-full ps-10 pe-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="hero-city-select"
                  className="block text-xs font-semibold text-[#0B2545] mb-1.5"
                >
                  {t.hero.cityLabel}
                </label>
                <select
                  id="hero-city-select"
                  value={city}
                  onChange={(e) => setCity(e.target.value as CityFilter)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                >
                  <option value="all">{t.hero.allCities}</option>
                  {activeCities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {language === 'ur' ? c.nameUr : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="hero-specialty-select"
                  className="block text-xs font-semibold text-[#0B2545] mb-1.5"
                >
                  {t.hero.specialtyLabel}
                </label>
                <select
                  id="hero-specialty-select"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value as SpecialtyId | 'all')}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                >
                  <option value="all">{t.hero.allSpecialties}</option>
                  {activeSpecialties.map((spec) => (
                    <option key={spec.id} value={spec.id}>
                      {language === 'ur' ? spec.nameUr : spec.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.hero.searchButton}
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3">{t.hero.coverageNote}</p>
          </form>
        </div>
      </section>

      {/* 2. How It Works Section */}
      <section className="bg-slate-50 border-b border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">{t.home.howTitle}</h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">{t.home.howSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('how-it-works')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] cursor-pointer self-start md:self-auto"
            >
              <span>{t.nav.howItWorks}</span>
              <ArrowIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.home.steps.map((step) => (
              <div
                key={step.num}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="text-sm font-bold text-[#0D9488] tabular-nums">{step.num}.</span>
                  <h3 className="text-lg font-bold text-[#0B2545] mt-2">{step.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Medical Specialties Section (All 15) */}
      <section className="bg-white border-b border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">
                {t.home.specialtiesTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                {t.home.specialtiesSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('specialties')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] cursor-pointer self-start md:self-auto"
            >
              <span>{t.home.viewAllSpecialties}</span>
              <ArrowIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeSpecialties.map((spec, index) => (
              <button
                key={spec.id}
                type="button"
                onClick={() =>
                  onSearchDoctors({
                    query: '',
                    city: 'all',
                    specialty: spec.id,
                  })
                }
                className="group text-start p-5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0D9488]/60 rounded-xl transition-colors duration-150 cursor-pointer flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-400 tabular-nums">
                    {String(index + 1).padStart(2, '0')}.
                  </p>
                  <h3 className="text-base font-bold text-[#0B2545] group-hover:text-[#0D9488] transition-colors">
                    {language === 'ur' ? spec.nameUr : spec.nameEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {language === 'ur' ? spec.focusUr : spec.focusEn}
                  </p>
                </div>
                <ArrowIcon
                  className="w-4 h-4 text-slate-400 group-hover:text-[#0D9488] shrink-0 mt-1 transition-colors"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Demonstration Doctors Section */}
      <section className="bg-slate-50 border-b border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">
                {t.home.featuredTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">{t.home.featuredSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('find-doctor')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] cursor-pointer self-start md:self-auto"
            >
              <span>{t.home.viewAllDoctors}</span>
              <ArrowIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mb-8 p-4 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-slate-700 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
            <p>{t.home.featuredDisclaimer}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDoctors.map((doctor) => (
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
        </div>
      </section>

      {/* 5. Why Choose Us Section */}
      <section className="bg-white border-b border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">{t.home.whyTitle}</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.home.whySubtitle}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {activeCities.map((c, idx) => (
                  <React.Fragment key={c.id}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545]">
                      <MapPin className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                      {language === 'ur' ? c.nameUr : c.nameEn}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {t.home.whyPoints.map((point, idx) => (
                <div key={idx} className="p-6 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-base font-bold text-[#0B2545]">{point.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{point.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Contact & Coordination Strip */}
      <section className="bg-white py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#0B2545] text-white rounded-xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl font-bold">{t.home.contactBannerTitle}</h2>
              <p className="text-sm sm:text-base text-slate-300">{t.home.contactBannerDesc}</p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="flex flex-wrap gap-6 text-sm">
                <div>
                  <p className="text-slate-300 text-xs">
                    {language === 'ur' ? 'ریحان خان' : 'Rehan Khan'}
                  </p>
                  <a
                    href={`tel:${rehanPhone}`}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#2DD4BF] tabular-nums mt-0.5"
                  >
                    <Phone className="w-4 h-4 text-[#2DD4BF]" aria-hidden="true" />
                    <span>{rehanPhone}</span>
                  </a>
                </div>
                <div>
                  <p className="text-slate-300 text-xs">
                    {language === 'ur' ? 'حیدر علی' : 'Haider Ali'}
                  </p>
                  <a
                    href={`tel:${haiderPhone}`}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#2DD4BF] tabular-nums mt-0.5"
                  >
                    <Phone className="w-4 h-4 text-[#2DD4BF]" aria-hidden="true" />
                    <span>{haiderPhone}</span>
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-3 text-sm font-semibold text-[#0B2545] bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.home.goToContact}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
