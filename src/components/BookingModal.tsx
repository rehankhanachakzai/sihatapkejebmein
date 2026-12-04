import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck, Video, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO_DOCTORS } from '../data/doctors';
import { TranslationBundle } from '../data/translations';
import { CityId, DoctorProfile, Language } from '../types/healthcare';
import { validateBookingInput } from '../utils/filtering';
import { getDefaultUpcomingDate } from '../utils/patientDashboard';
import {
  buildConsultationRoomId,
  computeSlotUtcBounds,
  getConsultationTimeOptions,
  getTodayPktDateString,
} from '../utils/videoConsultation';

interface BookingModalProps {
  isOpen: boolean;
  doctor: DoctorProfile | null;
  language: Language;
  t: TranslationBundle;
  onClose: () => void;
  onOpenDashboard?: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  doctor,
  language,
  t,
  onClose,
  onOpenDashboard,
}) => {
  const { user, patientProfile, isAccountDeactivated, activeCities, bookSession } = useAuth();

  const timeOptions = getConsultationTimeOptions();

  const [requesterName, setRequesterName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [city, setCity] = useState<CityId>(doctor?.city ?? 'quetta');
  const [preferredDate, setPreferredDate] = useState(getTodayPktDateString());
  const [preferredSlot, setPreferredSlot] = useState(t.bookingModal.slots[0]);
  const [preferredTime, setPreferredTime] = useState<string>(timeOptions[0]?.value ?? 'immediate');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [savedToFirestore, setSavedToFirestore] = useState(false);
  const [assignedRoomId, setAssignedRoomId] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setCity(doctor?.city ?? patientProfile?.preferredCity ?? activeCities[0]?.id ?? 'quetta');
      setPreferredDate(getTodayPktDateString());
      setPreferredSlot(t.bookingModal.slots[0]);
      setPreferredTime(timeOptions[0]?.value ?? 'immediate');
      setNotes('');
      setErrors({});
      setSaveError(null);
      setSubmitted(false);
      setSavedToFirestore(false);
      setAssignedRoomId('');
      if (user) {
        setRequesterName(patientProfile?.displayName || user.displayName || '');
        if (patientProfile?.phone || user.email) {
          setContactNumber(patientProfile?.phone || user.email || '');
        }
      }
    }
  }, [isOpen, doctor, language, t.bookingModal.slots, user, patientProfile, activeCities]);

  if (!isOpen) return null;

  const isVerifiedLiveDoctor = Boolean(doctor && !doctor.isDemo && doctor.ownerUid);
  const selectedDoctorName = doctor
    ? language === 'ur'
      ? doctor.nameUr
      : doctor.nameEn
    : t.bookingModal.generalInquiryDoctor;

  const handleTimeOptionChange = (val: string) => {
    setPreferredTime(val);
    if (val === 'immediate') {
      setPreferredDate(getTodayPktDateString());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateBookingInput({
      requesterName,
      contactNumber,
      city,
      preferredSlot,
    });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSaveError(null);

    const effectiveDate =
      preferredTime === 'immediate'
        ? getTodayPktDateString()
        : preferredDate || getDefaultUpcomingDate();

    const selectedTimeOpt = timeOptions.find((opt) => opt.value === preferredTime);
    const slotSummary = selectedTimeOpt
      ? `${preferredSlot} · ${language === 'ur' ? selectedTimeOpt.labelUr : selectedTimeOpt.labelEn}`
      : preferredSlot;

    const { scheduledStartIso, scheduledEndIso } = computeSlotUtcBounds(
      effectiveDate,
      preferredSlot,
      preferredTime
    );

    if (user) {
      if (isAccountDeactivated) {
        setSaveError(t.bookingModal.deactivatedNotice);
        return;
      }
      setSaving(true);
      try {
        const targetDoctor = doctor ?? {
          id: 'general-demo',
          nameEn: t.bookingModal.generalInquiryDoctor,
          nameUr: t.bookingModal.generalInquiryDoctor,
          specialtyId: DEMO_DOCTORS[2].specialtyId,
          city,
          consultationFeePkr: 800,
          isDemo: true,
        };
        const createdId = await bookSession({
          patientName: requesterName,
          patientContact: contactNumber,
          doctor: targetDoctor,
          city,
          preferredDate: effectiveDate,
          preferredSlot: slotSummary,
          scheduledStartIso,
          scheduledEndIso,
          notes,
        });
        setPreferredDate(effectiveDate);
        setPreferredSlot(slotSummary);
        setAssignedRoomId(buildConsultationRoomId(createdId));
        setSavedToFirestore(true);
        setSubmitted(true);
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : String(err));
      } finally {
        setSaving(false);
      }
      return;
    }

    setPreferredDate(effectiveDate);
    setPreferredSlot(slotSummary);
    setSavedToFirestore(false);
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setErrors({});
    setSaveError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2545]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between gap-4 p-6 border-b border-slate-200">
          <h2 id="booking-modal-title" className="text-xl font-bold text-[#0B2545]">
            {t.bookingModal.title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.bookingModal.cancelBtn}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#0B2545] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="space-y-4 text-center py-4">
              <CheckCircle2 className="w-12 h-12 text-[#0D9488] mx-auto" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#0B2545]">{t.bookingModal.successTitle}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {savedToFirestore ? t.bookingModal.savedSuccessBody : t.bookingModal.successBody}
              </p>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-start text-sm space-y-1.5">
                <p>
                  <span className="text-slate-500">{t.bookingModal.doctorLabel}:</span>{' '}
                  <span className="font-medium text-[#0B2545]">{selectedDoctorName}</span>
                </p>
                <p>
                  <span className="text-slate-500">{t.bookingModal.nameLabel}:</span>{' '}
                  <span className="font-medium text-[#0B2545]">{requesterName}</span>
                </p>
                <p>
                  <span className="text-slate-500">{t.bookingModal.dateLabel}:</span>{' '}
                  <span dir="ltr" className="font-medium text-[#0B2545] tabular-nums">
                    {preferredDate}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500">{t.bookingModal.slotLabel}:</span>{' '}
                  <span className="font-medium text-[#0B2545]">{preferredSlot}</span>
                </p>
                {assignedRoomId && (
                  <p>
                    <span className="text-slate-500">{t.bookingModal.roomAssignedLabel}:</span>{' '}
                    <span dir="ltr" className="font-mono text-xs font-semibold text-[#0D9488]">
                      {assignedRoomId}
                    </span>
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                {onOpenDashboard && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onOpenDashboard();
                    }}
                    className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.bookingModal.viewDashboardBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                >
                  {t.bookingModal.doneBtn}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
              {isVerifiedLiveDoctor ? (
                <div className="p-3.5 rounded-lg bg-teal-50 border border-[#0D9488]/30 flex items-start gap-2.5 text-xs text-[#0B2545] leading-relaxed">
                  <Video className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t.bookingModal.videoConsultationNotice}</span>
                </div>
              ) : (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-[#0B2545] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t.bookingModal.demoProfileBookingNote}</span>
                </div>
              )}

              {user && isAccountDeactivated && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-800"
                >
                  {t.bookingModal.deactivatedNotice}
                </div>
              )}

              {saveError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
                >
                  {saveError}
                </div>
              )}

              <div className="text-sm">
                <span className="text-slate-500">{t.bookingModal.doctorLabel}: </span>
                <span className="font-semibold text-[#0B2545]">{selectedDoctorName}</span>
              </div>

              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-sm font-medium text-[#0B2545] mb-1.5"
                >
                  {t.bookingModal.nameLabel}
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder={t.bookingModal.namePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                />
                {errors.requesterName && (
                  <p className="text-xs text-red-600 mt-1">
                    {t.validation[errors.requesterName as keyof typeof t.validation]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-contact"
                  className="block text-sm font-medium text-[#0B2545] mb-1.5"
                >
                  {t.bookingModal.contactLabel}
                </label>
                <input
                  id="booking-contact"
                  type="text"
                  dir="ltr"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder={t.bookingModal.contactPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                />
                {errors.contactNumber && (
                  <p className="text-xs text-red-600 mt-1">
                    {t.validation[errors.contactNumber as keyof typeof t.validation]}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-city"
                    className="block text-sm font-medium text-[#0B2545] mb-1.5"
                  >
                    {t.bookingModal.cityLabel}
                  </label>
                  <select
                    id="booking-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value as CityId)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                  >
                    {activeCities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {language === 'ur' ? c.nameUr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-sm font-medium text-[#0B2545] mb-1.5"
                  >
                    {t.bookingModal.dateLabel}
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => {
                      setPreferredDate(e.target.value);
                      if (preferredTime === 'immediate' && e.target.value !== getTodayPktDateString()) {
                        setPreferredTime('10:00');
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="booking-slot"
                    className="block text-sm font-medium text-[#0B2545] mb-1.5"
                  >
                    {t.bookingModal.slotLabel}
                  </label>
                  <select
                    id="booking-slot"
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                  >
                    {t.bookingModal.slots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-time"
                    className="block text-sm font-medium text-[#0B2545] mb-1.5"
                  >
                    {t.bookingModal.timeLabel}
                  </label>
                  <select
                    id="booking-time"
                    value={preferredTime}
                    onChange={(e) => handleTimeOptionChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                  >
                    {timeOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {language === 'ur' ? opt.labelUr : opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-sm font-medium text-[#0B2545] mb-1.5"
                >
                  {t.bookingModal.notesLabel}
                </label>
                <input
                  id="booking-notes"
                  type="text"
                  maxLength={240}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.bookingModal.notesPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
                />
              </div>

              <p className="text-xs text-slate-500">{t.bookingModal.noMedicalDataNote}</p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  {t.bookingModal.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={saving || (Boolean(user) && isAccountDeactivated)}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                >
                  {user ? t.bookingModal.submitDashboardBtn : t.bookingModal.submitBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
