import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { TranslationBundle } from '../data/translations';
import { PageId } from '../types/healthcare';

interface HowItWorksPageProps {
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ t, onNavigate }) => {
  return (
    <div className="bg-slate-50 min-h-[70vh] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2545]">{t.howItWorksPage.title}</h1>
          <p className="text-base sm:text-lg text-slate-600">{t.howItWorksPage.subtitle}</p>
        </div>

        {/* Patient Journey */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#0B2545]">{t.howItWorksPage.patientHeading}</h2>
            <button
              type="button"
              onClick={() => onNavigate('find-doctor')}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors self-start cursor-pointer"
            >
              {t.hero.ctaFind}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.howItWorksPage.patientSteps.map((step) => (
              <div key={step.num} className="bg-white border border-slate-200 rounded-xl p-6">
                <p className="text-sm font-bold text-[#0D9488] tabular-nums">{step.num}.</p>
                <h3 className="text-lg font-bold text-[#0B2545] mt-2">{step.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Doctor Journey */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#0B2545]">{t.howItWorksPage.doctorHeading}</h2>
            <button
              type="button"
              onClick={() => onNavigate('join-doctor')}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors self-start cursor-pointer"
            >
              {t.hero.ctaJoin}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.howItWorksPage.doctorSteps.map((step) => (
              <div key={step.num} className="bg-white border border-slate-200 rounded-xl p-6">
                <p className="text-sm font-bold text-[#0B2545] tabular-nums">{step.num}.</p>
                <h3 className="text-lg font-bold text-[#0B2545] mt-2">{step.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Prototype Scope Notice */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex items-start gap-4">
          <ShieldCheck className="w-6 h-6 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-[#0B2545]">{t.howItWorksPage.roadmapTitle}</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t.howItWorksPage.roadmapBody}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
