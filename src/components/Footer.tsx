import React from 'react';
import { Phone, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import { Language, PageId } from '../types/healthcare';
import { LogoMark } from './Logo';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  language: Language;
  t: TranslationBundle;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, language, t }) => {
  const { activeCities, websiteSettings } = useAuth();

  const navLinks: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'find-doctor', label: t.nav.findDoctor },
    { id: 'specialties', label: t.nav.specialties },
    { id: 'how-it-works', label: t.nav.howItWorks },
    { id: 'join-doctor', label: t.nav.joinDoctor },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
    { id: 'dashboard', label: t.nav.dashboard },
    { id: 'doctor-dashboard', label: t.nav.doctorDashboard },
    { id: 'auth', label: t.nav.login },
  ];

  const brandName = language === 'ur' ? websiteSettings.siteNameUr : websiteSettings.siteNameEn;
  const tagline = language === 'ur' ? websiteSettings.taglineUr : websiteSettings.taglineEn;

  return (
    <footer className="bg-[#0B2545] text-slate-200 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] rounded-md"
            >
              <LogoMark className="w-10 h-10 shrink-0" inverted />
              <span className="text-lg font-bold text-white whitespace-nowrap">{brandName}</span>
            </button>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xs">{t.footer.description}</p>
            <p className="text-xs text-[#2DD4BF] font-medium">{tagline}</p>
          </div>

          {/* Navigation Column */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.pagesTitle}</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-slate-300 hover:text-white hover:underline transition-colors text-start cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Supported Cities Column */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.citiesTitle}</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              {activeCities.map((city) => (
                <li key={city.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('find-doctor')}
                    className="hover:text-white transition-colors text-start cursor-pointer"
                  >
                    {language === 'ur' ? city.nameUr : city.nameEn}, {city.province}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contacts & Admin Portal Column */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.contactTitle}</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium text-white">
                  {language === 'ur' ? 'ریحان خان' : 'Rehan Khan'}
                </p>
                <a
                  href={`tel:${websiteSettings.supportPhoneRehan}`}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#2DD4BF] transition-colors tabular-nums mt-0.5"
                >
                  <Phone className="w-3.5 h-3.5 text-[#2DD4BF]" aria-hidden="true" />
                  <span>{websiteSettings.supportPhoneRehan}</span>
                </a>
              </div>
              <div>
                <p className="font-medium text-white">
                  {language === 'ur' ? 'حیدر علی' : 'Haider Ali'}
                </p>
                <a
                  href={`tel:${websiteSettings.supportPhoneHaider}`}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#2DD4BF] transition-colors tabular-nums mt-0.5"
                >
                  <Phone className="w-3.5 h-3.5 text-[#2DD4BF]" aria-hidden="true" />
                  <span>{websiteSettings.supportPhoneHaider}</span>
                </a>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('admin-login')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2DD4BF] hover:text-white transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.footer.adminPortal}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Disclosure */}
        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.stageNote}</p>
        </div>
      </div>
    </footer>
  );
};
