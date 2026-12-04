import React, { useState } from 'react';
import { CheckCircle2, MapPin, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import { CityFilter, Language } from '../types/healthcare';
import { validateContactForm } from '../utils/filtering';

interface ContactPageProps {
  language: Language;
  t: TranslationBundle;
}

export const ContactPage: React.FC<ContactPageProps> = ({ language, t }) => {
  const { activeCities, websiteSettings } = useAuth();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [city, setCity] = useState<CityFilter>('quetta');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const rehanPhone = websiteSettings.supportPhoneRehan || '03180004417';
  const haiderPhone = websiteSettings.supportPhoneHaider || '03273802949';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateContactForm({ name, contact, city, message });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  return (
    <div className="bg-slate-50 min-h-[70vh] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-3 mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2545]">{t.contactPage.title}</h1>
          <p className="text-base sm:text-lg text-slate-600">{t.contactPage.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct Contacts */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#0B2545]">{t.contactPage.directTitle}</h2>
                <p className="text-sm text-slate-600 mt-1">{t.contactPage.directSubtitle}</p>
              </div>

              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-base font-bold text-[#0B2545]">
                    {language === 'ur' ? 'ریحان خان' : 'Rehan Khan'}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{t.contactPage.rehanRole}</p>
                  <a
                    href={`tel:${rehanPhone}`}
                    dir="ltr"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] tabular-nums mt-2"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>{rehanPhone}</span>
                  </a>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-base font-bold text-[#0B2545]">
                    {language === 'ur' ? 'حیدر علی' : 'Haider Ali'}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{t.contactPage.haiderRole}</p>
                  <a
                    href={`tel:${haiderPhone}`}
                    dir="ltr"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] tabular-nums mt-2"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>{haiderPhone}</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#0B2545]">
                <MapPin className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                <h2>{t.contactPage.regionalTitle}</h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.contactPage.regionalBody}
              </p>
            </div>
          </div>

          {/* Message Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#0D9488] mx-auto" aria-hidden="true" />
                <h2 className="text-xl font-bold text-[#0B2545]">{t.contactPage.successTitle}</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  {t.contactPage.successBody}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setContact('');
                    setMessage('');
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                >
                  {t.bookingModal.doneBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <h2 className="text-xl font-bold text-[#0B2545] pb-3 border-b border-slate-100">
                  {t.contactPage.formTitle}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.contactPage.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.contactPage.namePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                    />
                    {errors.name && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.name as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-info"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.contactPage.contactLabel}
                    </label>
                    <input
                      id="contact-info"
                      type="text"
                      dir="ltr"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={t.contactPage.contactPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                    />
                    {errors.contact && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.contact as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-city"
                    className="block text-sm font-medium text-[#0B2545] mb-1.5"
                  >
                    {t.contactPage.cityLabel}
                  </label>
                  <select
                    id="contact-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value as CityFilter)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                  >
                    {activeCities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {language === 'ur' ? c.nameUr : c.nameEn}
                      </option>
                    ))}
                    <option value="all">{t.hero.allCities}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[#0B2545] mb-1.5"
                  >
                    {t.contactPage.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.contactPage.messagePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                  />
                  {errors.message && (
                    <p className="text-xs text-red-600 mt-1">
                      {t.validation[errors.message as keyof typeof t.validation]}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                >
                  {t.contactPage.submitBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
