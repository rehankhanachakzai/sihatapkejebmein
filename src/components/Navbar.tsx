import React, { useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import { TranslationBundle } from '../data/translations';
import { Language, PageId } from '../types/healthcare';
import { LogoMark } from './Logo';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  language: Language;
  onToggleLanguage: () => void;
  t: TranslationBundle;
  isSignedIn?: boolean;
  isDoctor?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  language,
  onToggleLanguage,
  t,
  isSignedIn = false,
  isDoctor = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: PageId; label: string }[] = [
    { id: 'find-doctor', label: t.nav.findDoctor },
    { id: 'specialties', label: t.nav.specialties },
    { id: 'how-it-works', label: t.nav.howItWorks },
    { id: 'join-doctor', label: t.nav.joinDoctor },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
    { id: 'dashboard', label: t.nav.dashboard },
    ...(isDoctor ? [{ id: 'doctor-dashboard' as PageId, label: t.nav.doctorDashboard }] : []),
  ];

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark & Medical Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488] rounded-md shrink-0 cursor-pointer"
          aria-label={t.brandName}
        >
          <LogoMark className="w-9 h-9 shrink-0" />
          <span className="text-base sm:text-lg font-bold tracking-tight text-[#0B2545] whitespace-nowrap shrink-0">
            {t.brandName}
          </span>
        </button>

        {/* Zone 2: Single-line Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-4 2xl:gap-5"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D9488] ${
                  isActive
                    ? 'text-[#0D9488] border-[#0D9488]'
                    : 'text-slate-600 border-transparent hover:text-[#0B2545] hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switch & Primary Sign In / Dashboard Action */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={language === 'en' ? 'Switch language to Urdu' : 'Switch language to English'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
          >
            <Globe className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
            <span>{t.langSwitchLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick(isSignedIn ? 'dashboard' : 'auth')}
            className="hidden sm:inline-flex items-center justify-center px-3.5 xl:px-4 py-2 text-xs xl:text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
          >
            {isSignedIn ? t.nav.dashboard : t.nav.login}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#0B2545] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              currentPage === 'home'
                ? 'bg-[#0D9488]/10 text-[#0D9488]'
                : 'text-[#0B2545] hover:bg-slate-50'
            }`}
          >
            {t.nav.home}
          </button>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentPage === item.id
                  ? 'bg-[#0D9488]/10 text-[#0D9488]'
                  : 'text-[#0B2545] hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          {!isDoctor && (
            <button
              type="button"
              onClick={() => handleNavClick('doctor-dashboard')}
              className={`w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentPage === 'doctor-dashboard'
                  ? 'bg-[#0D9488]/10 text-[#0D9488]'
                  : 'text-[#0B2545] hover:bg-slate-50'
              }`}
            >
              {t.nav.doctorDashboard}
            </button>
          )}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleNavClick(isSignedIn ? 'dashboard' : 'auth')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
            >
              {isSignedIn ? t.nav.dashboard : t.nav.login}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
