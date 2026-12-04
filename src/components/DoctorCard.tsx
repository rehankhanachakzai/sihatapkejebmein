import React, { useState } from 'react';
import { Bookmark, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import { DoctorProfile, Language } from '../types/healthcare';
import { formatCityName, getSpecialtyById } from '../utils/filtering';

interface DoctorCardProps {
  doctor: DoctorProfile;
  language: Language;
  t: TranslationBundle;
  onViewProfile: (doctor: DoctorProfile) => void;
  isSaved?: boolean;
  onToggleSave?: (doctor: DoctorProfile) => void;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({
  doctor,
  language,
  t,
  onViewProfile,
  isSaved = false,
  onToggleSave,
}) => {
  const { activeSpecialties, activeCities } = useAuth();
  const [imgError, setImgError] = useState(false);

  const specialty = getSpecialtyById(activeSpecialties, doctor.specialtyId);
  const specialtyName =
    (language === 'ur' ? specialty?.nameUr : specialty?.nameEn) || doctor.specialtyId;
  const doctorName = language === 'ur' ? doctor.nameUr : doctor.nameEn;
  const cityName = formatCityName(doctor.city, language, activeCities);
  const experienceText =
    language === 'ur' ? doctor.experienceYearsPlaceholderUr : doctor.experienceYearsPlaceholder;
  const isVerified = !doctor.isDemo && doctor.isVerifiedByAdmin;

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md">
      {/* Photograph Frame */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-200">
        {doctor.photoSrc && !imgError ? (
          <img
            src={doctor.photoSrc}
            alt={doctorName}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-[#0D9488]/10 px-4 text-center">
            <div className="w-20 h-20 rounded-full bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-xs">
              <UserRound className="w-10 h-10 text-[#0B2545]/70" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-slate-500">{doctor.demoCode}</span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B2545]/80 via-[#0B2545]/35 to-transparent px-4 pt-8 pb-2.5">
          <p className="text-xs font-medium text-white/95">
            {isVerified ? t.doctorCard.verifiedPhotoLabel : t.doctorCard.photoPlaceholder}
          </p>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] tracking-wide">
            {isVerified && <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
            <span>
              {isVerified
                ? t.doctorCard.verifiedBadge
                : `${t.doctorCard.demoBadge} · ${doctor.demoCode}`}
            </span>
          </p>

          <h3 className="text-lg font-bold text-[#0B2545] leading-snug">{doctorName}</h3>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
            <span className="font-medium text-[#0B2545]">{specialtyName}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>{cityName}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-slate-500">{t.doctorCard.feeLabel}</p>
              <p className="font-semibold text-[#0B2545] tabular-nums">
                {t.doctorCard.pkr} {doctor.consultationFeePkr.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{t.doctorCard.experienceLabel}</p>
              <p className="font-medium text-slate-700 truncate" title={experienceText}>
                {experienceText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onViewProfile(doctor)}
              className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2545]"
            >
              {t.doctorCard.viewProfile}
            </button>

            {onToggleSave && (
              <button
                type="button"
                aria-pressed={isSaved}
                aria-label={isSaved ? t.doctorCard.savedProfile : t.doctorCard.saveProfile}
                title={isSaved ? t.doctorCard.savedProfile : t.doctorCard.saveProfile}
                onClick={() => onToggleSave(doctor)}
                className={`px-3 py-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488] ${
                  isSaved
                    ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0B2545]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${isSaved ? 'fill-[#0D9488] text-[#0D9488]' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? t.doctorCard.savedProfile : t.doctorCard.saveProfile}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
