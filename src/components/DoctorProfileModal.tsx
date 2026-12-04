import React from 'react';
import {
  Bookmark,
  Calendar,
  Clock,
  Languages,
  MapPin,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import { DoctorProfile, Language } from '../types/healthcare';
import { formatCityName, getSpecialtyById } from '../utils/filtering';

interface DoctorProfileModalProps {
  doctor: DoctorProfile | null;
  language: Language;
  t: TranslationBundle;
  onClose: () => void;
  onBookRequest: (doctor: DoctorProfile) => void;
  isSaved?: boolean;
  onToggleSave?: (doctor: DoctorProfile) => void;
}

export const DoctorProfileModal: React.FC<DoctorProfileModalProps> = ({
  doctor,
  language,
  t,
  onClose,
  onBookRequest,
  isSaved = false,
  onToggleSave,
}) => {
  const { activeSpecialties, activeCities } = useAuth();

  if (!doctor) return null;

  const specialty = getSpecialtyById(activeSpecialties, doctor.specialtyId);
  const specialtyName =
    (language === 'ur' ? specialty?.nameUr : specialty?.nameEn) || doctor.specialtyId;
  const doctorName = language === 'ur' ? doctor.nameUr : doctor.nameEn;
  const cityName = formatCityName(doctor.city, language, activeCities);
  const languagesList = (language === 'ur' ? doctor.languagesUr : doctor.languagesEn).join(' · ');
  const availability = language === 'ur' ? doctor.availabilityUr : doctor.availabilityEn;
  const experienceText =
    language === 'ur' ? doctor.experienceYearsPlaceholderUr : doctor.experienceYearsPlaceholder;
  const bio = language === 'ur' ? doctor.bioUr : doctor.bioEn;
  const isVerified = !doctor.isDemo && doctor.isVerifiedByAdmin;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2545]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-200">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] mb-1">
              {isVerified && <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              <span>
                {isVerified
                  ? t.doctorCard.verifiedBadge
                  : `${t.doctorCard.demoBadge} · ${doctor.demoCode}`}
              </span>
            </p>
            <h2 id="profile-modal-title" className="text-xl font-bold text-[#0B2545]">
              {doctorName}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {specialtyName} · {cityName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.profileModal.closeBtn}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#0B2545] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700">
            {isVerified ? t.profileModal.verifiedNotice : t.profileModal.demoNotice}
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{bio}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-sm">
            <div className="flex items-start gap-2.5">
              <Stethoscope className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500">{t.profileModal.qualificationLabel}</dt>
                <dd className="font-medium text-[#0B2545] mt-0.5">
                  {doctor.qualificationPlaceholder}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500">{t.profileModal.cityLabel}</dt>
                <dd className="font-medium text-[#0B2545] mt-0.5">{cityName}</dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Languages className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500">{t.profileModal.languagesLabel}</dt>
                <dd className="font-medium text-[#0B2545] mt-0.5">{languagesList}</dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500">{t.profileModal.experienceLabel}</dt>
                <dd className="font-medium text-[#0B2545] mt-0.5">{experienceText}</dd>
              </div>
            </div>

            <div className="sm:col-span-2 flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500">{t.profileModal.availabilityLabel}</dt>
                <dd className="font-medium text-[#0B2545] mt-0.5">{availability}</dd>
              </div>
            </div>
          </dl>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200">
            <div>
              <p className="text-xs text-slate-500">{t.profileModal.feeLabel}</p>
              <p className="text-lg font-bold text-[#0B2545] tabular-nums">
                {t.doctorCard.pkr} {doctor.consultationFeePkr.toLocaleString()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {onToggleSave && (
                <button
                  type="button"
                  aria-pressed={isSaved}
                  onClick={() => onToggleSave(doctor)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0B2545]'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark
                    className={`w-4 h-4 ${isSaved ? 'fill-[#0D9488] text-[#0D9488]' : 'text-slate-500'}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? t.doctorCard.savedProfile : t.doctorCard.saveProfile}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {t.profileModal.closeBtn}
              </button>
              <button
                type="button"
                onClick={() => onBookRequest(doctor)}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
              >
                {t.profileModal.bookRequestBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
