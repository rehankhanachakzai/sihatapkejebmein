import React, { useState } from 'react';
import { MapPin, Phone, ShieldCheck } from 'lucide-react';
import { TranslationBundle } from '../data/translations';
import { Language, PageId } from '../types/healthcare';

interface AboutPageProps {
  language: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ language, t, onNavigate }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-slate-50 min-h-[70vh] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2545]">{t.aboutPage.title}</h1>
          <p className="text-base sm:text-lg text-slate-600">{t.aboutPage.subtitle}</p>
        </div>

        {/* Mission Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <h2 className="text-2xl font-bold text-[#0B2545]">{t.aboutPage.missionTitle}</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t.aboutPage.missionBody1}
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t.aboutPage.missionBody2}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('find-doctor')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
              >
                {t.hero.ctaFind}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 text-sm font-semibold text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-full min-h-[260px] rounded-xl overflow-hidden border border-slate-200 bg-slate-200">
              {!imgError ? (
                <img
                  src="/src/assets/images/clinic_quetta_care_1795935140180.jpg"
                  alt={t.aboutPage.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B2545] to-[#0D9488] text-white p-8">
                  <p className="font-bold text-lg">{t.brandName}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Regional Focus */}
        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-[#0B2545]">{t.aboutPage.citiesTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-[#0D9488] font-bold">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <h3>{t.aboutPage.quettaTitle}</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{t.aboutPage.quettaDesc}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-[#0D9488] font-bold">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <h3>{t.aboutPage.chamanTitle}</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{t.aboutPage.chamanDesc}</p>
            </div>
          </div>
        </section>

        {/* Coordination Contacts */}
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-[#0B2545]">{t.aboutPage.teamTitle}</h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">{t.aboutPage.teamSubtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#0B2545]">
                  {language === 'ur' ? 'ریحان خان' : 'Rehan Khan'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{t.contactPage.rehanRole}</p>
              </div>
              <a
                href="tel:03180004417"
                dir="ltr"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg tabular-nums shrink-0"
              >
                <Phone className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                <span>03180004417</span>
              </a>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#0B2545]">
                  {language === 'ur' ? 'حیدر علی' : 'Haider Ali'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  {t.contactPage.haiderRole}
                </p>
              </div>
              <a
                href="tel:03273802949"
                dir="ltr"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg tabular-nums shrink-0"
              >
                <Phone className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                <span>03273802949</span>
              </a>
            </div>
          </div>
        </section>

        {/* Stage Notice */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#0B2545]">{t.aboutPage.stageNoticeTitle}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.aboutPage.stageNoticeBody}</p>
          </div>
        </section>
      </div>
    </div>
  );
};
