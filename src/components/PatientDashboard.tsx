import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  History,
  LockKeyhole,
  LogOut,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Video,
  VideoOff,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import {
  AppointmentRecord,
  CityId,
  ConsultationPhase,
  DoctorProfile,
  Language,
  MeetingStatus,
  PageId,
} from '../types/healthcare';
import { formatCityName, getSpecialtyById, isValidPakistaniPhone } from '../utils/filtering';
import {
  getDashboardSummary,
  getDefaultUpcomingDate,
  partitionAppointments,
} from '../utils/patientDashboard';
import {
  computeSlotUtcBounds,
  evaluateConsultationState,
  formatScheduledTimeRange,
  getConsultationTimeOptions,
  getTodayPktDateString,
} from '../utils/videoConsultation';

interface PatientDashboardProps {
  language: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
  onViewProfile: (doctor: DoctorProfile) => void;
  onOpenBooking: (doctor: DoctorProfile | null) => void;
  onJoinConsultation: (appointment: AppointmentRecord) => void;
}

type DashboardTab = 'all' | 'upcoming' | 'history' | 'saved';

export const PatientDashboard: React.FC<PatientDashboardProps> = ({
  language,
  t,
  onNavigate,
  onViewProfile,
  onOpenBooking,
  onJoinConsultation,
}) => {
  const {
    user,
    authReady,
    authBusy,
    authError,
    dataLoading,
    firestoreError,
    patientProfile,
    isAccountDeactivated,
    isDoctor,
    appointments,
    consultationSessions,
    savedDoctors,
    catalogDoctors,
    activeSpecialties,
    activeCities,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
    updatePreferredCity,
    updatePatientPhone,
    bookSession,
    completeSession,
    cancelSession,
    rescheduleSession,
    removeSavedDoctor,
  } = useAuth();

  const timeOptions = getConsultationTimeOptions();

  const [activeTab, setActiveTab] = useState<DashboardTab>('all');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [creatingSample, setCreatingSample] = useState(false);
  const [updatingCity, setUpdatingCity] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [phoneInput, setPhoneInput] = useState(patientProfile?.phone ?? '');
  const [phoneSaving, setPhoneSaving] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [phoneSaved, setPhoneSaved] = useState(false);

  const [editingApptId, setEditingApptId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editSlot, setEditSlot] = useState('');
  const [editTime, setEditTime] = useState(timeOptions[0]?.value ?? 'immediate');
  const [editNotes, setEditNotes] = useState('');

  useEffect(() => {
    setPhoneInput(patientProfile?.phone ?? '');
  }, [patientProfile?.phone]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  if (!authReady) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
        {t.dashboard.loadingText}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-xl bg-[#0B2545]/5 border border-slate-200 flex items-center justify-center mx-auto">
            <LockKeyhole className="w-7 h-7 text-[#0B2545]" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#0B2545]">{t.dashboard.gateTitle}</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg mx-auto">
              {t.dashboard.gateBody}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3 text-start text-xs sm:text-sm text-slate-700">
            <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.dashboard.securityNote}</span>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-center justify-between gap-3 text-start"
            >
              <span>{authError}</span>
              <button
                type="button"
                onClick={clearAuthError}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                {t.profileModal.closeBtn}
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              <span>{authBusy ? t.dashboard.signingIn : t.dashboard.gateSignInBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
            >
              <span>{t.dashboard.emailSignInLinkBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('find-doctor')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <span>{t.dashboard.browseDoctorsBtn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { upcoming, history } = partitionAppointments(appointments);
  const summary = getDashboardSummary(appointments, savedDoctors);
  const preferredCity: CityId = patientProfile?.preferredCity ?? 'quetta';
  const displayName = patientProfile?.displayName || user.displayName || 'Patient';

  const handleCityChange = async (nextCity: CityId) => {
    if (isAccountDeactivated) {
      setActionError(t.dashboard.deactivatedBody);
      return;
    }
    setActionError(null);
    setUpdatingCity(true);
    try {
      await updatePreferredCity(nextCity, language);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setUpdatingCity(false);
    }
  };

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);
    setPhoneSaved(false);
    if (isAccountDeactivated) {
      setPhoneError(t.dashboard.deactivatedBody);
      return;
    }
    if (!isValidPakistaniPhone(phoneInput)) {
      setPhoneError(t.validation.invalidPakistaniPhone);
      return;
    }
    setPhoneSaving(true);
    try {
      await updatePatientPhone(phoneInput, language);
      setPhoneSaved(true);
    } catch (err) {
      setPhoneError(err instanceof Error ? err.message : String(err));
    } finally {
      setPhoneSaving(false);
    }
  };

  const handleCreateSampleSession = async () => {
    if (isAccountDeactivated) {
      setActionError(t.dashboard.deactivatedBody);
      return;
    }
    setActionError(null);
    setCreatingSample(true);
    try {
      const sampleDoctor =
        catalogDoctors.find((doc) => doc.city === preferredCity) ?? catalogDoctors[0];
      if (!sampleDoctor) {
        return;
      }
      const sampleDate = getDefaultUpcomingDate();
      const sampleSlot = t.bookingModal.slots[0];
      const { scheduledStartIso, scheduledEndIso } = computeSlotUtcBounds(
        sampleDate,
        sampleSlot,
        '10:00'
      );
      await bookSession({
        doctor: sampleDoctor,
        city: preferredCity,
        preferredDate: sampleDate,
        preferredSlot: sampleSlot,
        scheduledStartIso,
        scheduledEndIso,
        notes:
          language === 'ur'
            ? 'نمائشی شیڈول سیشن'
            : 'Demonstration session scheduled from Patient Dashboard',
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setCreatingSample(false);
    }
  };

  const handleStartReschedule = (appt: AppointmentRecord) => {
    setActionError(null);
    setEditingApptId(appt.id);
    setEditDate(appt.preferredDate || getTodayPktDateString());
    setEditSlot(appt.preferredSlot || t.bookingModal.slots[0]);
    setEditTime(timeOptions[0]?.value ?? 'immediate');
    setEditNotes(appt.notes || '');
  };

  const handleSaveReschedule = async (e: React.FormEvent, apptId: string) => {
    e.preventDefault();
    if (!editDate.trim() || !editSlot.trim()) return;
    setActionError(null);
    setBusyItemId(apptId);
    const effectiveDate = editTime === 'immediate' ? getTodayPktDateString() : editDate.trim();
    const { scheduledStartIso, scheduledEndIso } = computeSlotUtcBounds(
      effectiveDate,
      editSlot.trim(),
      editTime
    );
    try {
      await rescheduleSession(apptId, {
        preferredDate: effectiveDate,
        preferredSlot: editSlot.trim(),
        scheduledStartIso,
        scheduledEndIso,
        notes: editNotes.trim(),
      });
      setEditingApptId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyItemId(null);
    }
  };

  const handleComplete = async (apptId: string) => {
    setActionError(null);
    setBusyItemId(apptId);
    try {
      await completeSession(apptId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyItemId(null);
    }
  };

  const handleCancel = async (apptId: string) => {
    setActionError(null);
    setBusyItemId(apptId);
    try {
      await cancelSession(apptId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRemoveSaved = async (doctorId: string) => {
    setActionError(null);
    setBusyItemId(doctorId);
    try {
      await removeSavedDoctor(doctorId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyItemId(null);
    }
  };

  const tabs: { id: DashboardTab; label: string; count?: number }[] = [
    { id: 'all', label: t.dashboard.tabs.all },
    { id: 'upcoming', label: t.dashboard.tabs.upcoming, count: summary.upcomingCount },
    { id: 'history', label: t.dashboard.tabs.history, count: summary.historyCount },
    { id: 'saved', label: t.dashboard.tabs.saved, count: summary.savedDoctorsCount },
  ];

  const getDoctorFromCatalog = (doctorId: string): DoctorProfile | undefined =>
    catalogDoctors.find((doc) => doc.id === doctorId);

  return (
    <div className="space-y-8">
      {/* Patient Session Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.dashboard.securityNote}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">
              {t.dashboard.welcomePrefix} {displayName}
            </h2>
            {user.email && (
              <p dir="ltr" className="text-sm text-slate-500 text-start">
                {user.email}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="dashboard-preferred-city"
                className="text-xs font-semibold text-slate-600 whitespace-nowrap"
              >
                {t.dashboard.preferredCityLabel}:
              </label>
              <select
                id="dashboard-preferred-city"
                value={preferredCity}
                disabled={updatingCity || isAccountDeactivated}
                onChange={(e) => void handleCityChange(e.target.value as CityId)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-[#0B2545] font-medium disabled:opacity-60 focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              >
                {activeCities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {language === 'ur' ? c.nameUr : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={isAccountDeactivated}
              onClick={() => onOpenBooking(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.scheduleNewBtn}</span>
            </button>

            {isDoctor && (
              <button
                type="button"
                onClick={() => onNavigate('doctor-dashboard')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Stethoscope className="w-4 h-4" aria-hidden="true" />
                <span>{t.nav.doctorDashboard}</span>
              </button>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{t.dashboard.signOut}</span>
            </button>
          </div>
        </div>

        {/* Deactivated Account Notice */}
        {isAccountDeactivated && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-sm text-red-800"
          >
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold">{t.dashboard.deactivatedTitle}</p>
              <p className="text-xs sm:text-sm mt-0.5 text-red-700">{t.dashboard.deactivatedBody}</p>
            </div>
          </div>
        )}

        {/* Editable Pakistani Phone Number */}
        <form
          onSubmit={(e) => void handleSavePhone(e)}
          noValidate
          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label
              htmlFor="dashboard-patient-phone"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B2545]"
            >
              <Phone className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
              <span>{t.dashboard.phoneLabel}</span>
            </label>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 sm:max-w-md">
              <input
                id="dashboard-patient-phone"
                type="tel"
                dir="ltr"
                disabled={phoneSaving || isAccountDeactivated}
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  setPhoneError(null);
                  setPhoneSaved(false);
                }}
                placeholder={t.dashboard.phonePlaceholder}
                className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white text-[#0B2545] tabular-nums disabled:opacity-60 focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
              />
              <button
                type="submit"
                disabled={phoneSaving || isAccountDeactivated}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {phoneSaving ? t.dashboard.savingPhoneBtn : t.dashboard.savePhoneBtn}
              </button>
            </div>
          </div>

          {phoneError && (
            <p role="alert" className="text-xs text-red-700 font-medium">
              {phoneError}
            </p>
          )}
          {phoneSaved && (
            <p className="text-xs text-[#0D9488] font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.dashboard.phoneSavedNotice}</span>
            </p>
          )}
        </form>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {t.dashboard.stats.upcomingLabel}
              </p>
              <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                {summary.upcomingCount}
              </p>
            </div>
            <Calendar className="w-6 h-6 text-[#0D9488]" aria-hidden="true" />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {t.dashboard.stats.historyLabel}
              </p>
              <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                {summary.historyCount}
              </p>
            </div>
            <History className="w-6 h-6 text-[#0B2545]/75" aria-hidden="true" />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {t.dashboard.stats.savedLabel}
              </p>
              <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                {summary.savedDoctorsCount}
              </p>
            </div>
            <Bookmark className="w-6 h-6 text-[#0D9488]" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Dashboard Error Feedback */}
      {(firestoreError || actionError) && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center justify-between gap-4"
        >
          <span>{actionError || firestoreError}</span>
          {actionError && (
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-xs font-semibold underline shrink-0 cursor-pointer"
            >
              {t.profileModal.closeBtn}
            </button>
          )}
        </div>
      )}

      {/* Segmented Navigation Tabs */}
      <div
        role="tablist"
        aria-label={t.dashboard.title}
        className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl w-fit max-w-full"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#0B2545] text-white font-semibold'
                  : 'text-slate-600 hover:text-[#0B2545] hover:bg-slate-50 font-medium'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="ms-1.5 tabular-nums opacity-80">({tab.count})</span>
              )}
            </button>
          );
        })}
      </div>

      {dataLoading && appointments.length === 0 && savedDoctors.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          {t.dashboard.loadingText}
        </div>
      ) : (
        <div className="space-y-8">
          {/* 1. Upcoming Sessions */}
          {(activeTab === 'all' || activeTab === 'upcoming') && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <h3 className="text-lg sm:text-xl font-bold text-[#0B2545]">
                  {t.dashboard.upcomingTitle}
                </h3>
                <button
                  type="button"
                  disabled={isAccountDeactivated}
                  onClick={() => onOpenBooking(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{t.dashboard.scheduleNewBtn}</span>
                </button>
              </div>

              {upcoming.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <Calendar className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
                  <h4 className="text-base font-bold text-[#0B2545]">
                    {t.dashboard.upcomingEmptyTitle}
                  </h4>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {t.dashboard.upcomingEmptyBody}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      disabled={isAccountDeactivated}
                      onClick={() => onOpenBooking(null)}
                      className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                    >
                      {t.dashboard.scheduleNewBtn}
                    </button>
                    <button
                      type="button"
                      disabled={creatingSample || isAccountDeactivated}
                      onClick={() => void handleCreateSampleSession()}
                      className="px-4 py-2.5 text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                    >
                      {t.dashboard.createSampleSessionBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcoming.map((appt) => {
                    const spec = getSpecialtyById(activeSpecialties, appt.specialtyId);
                    const specName = language === 'ur' ? spec?.nameUr : spec?.nameEn;
                    const docName = language === 'ur' ? appt.doctorNameUr : appt.doctorNameEn;
                    const cityName = formatCityName(appt.city, language, activeCities);
                    const isBusy = busyItemId === appt.id;
                    const isEditing = editingApptId === appt.id;
                    const isVerifiedDoc = appt.isDemoProfile === false;
                    const session = consultationSessions[appt.id];
                    const evaluation = evaluateConsultationState(appt, session, nowMs, {
                      isAccountDeactivated,
                    });

                    const consultPhaseLabel = (phase: ConsultationPhase): string => {
                      switch (phase) {
                        case 'too_early':
                          return t.dashboard.consultationLabels.tooEarly;
                        case 'late_arrival':
                          return t.dashboard.consultationLabels.lateArrival;
                        case 'in_progress':
                          return t.dashboard.consultationLabels.inProgress;
                        case 'missed':
                          return t.dashboard.consultationLabels.missed;
                        case 'cancelled':
                          return t.dashboard.consultationLabels.cancelled;
                        case 'completed':
                          return t.dashboard.consultationLabels.completed;
                        default:
                          return t.dashboard.consultationLabels.confirmed;
                      }
                    };

                    const meetingStatusLabel = (status: MeetingStatus): string => {
                      switch (status) {
                        case 'waiting_for_doctor':
                          return t.dashboard.consultationLabels.waitingForDoctor;
                        case 'waiting_for_patient':
                          return t.dashboard.consultationLabels.waitingForPatient;
                        case 'in_progress':
                          return t.dashboard.consultationLabels.meetingInProgress;
                        case 'ended':
                          return t.dashboard.consultationLabels.meetingEnded;
                        default:
                          return t.dashboard.consultationLabels.meetingNotStarted;
                      }
                    };

                    return (
                      <article
                        key={appt.id}
                        className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-4"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                              <span className="inline-flex items-center gap-1 text-[#0D9488]">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{consultPhaseLabel(evaluation.phase)}</span>
                              </span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="text-[#0B2545]">
                                {t.dashboard.consultationLabels.meetingStatusTitle}:{' '}
                                <span className="text-[#0D9488]">
                                  {meetingStatusLabel(evaluation.meetingStatus)}
                                </span>
                              </span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className={isVerifiedDoc ? 'text-[#0D9488]' : 'text-slate-500'}>
                                {isVerifiedDoc ? t.doctorCard.verifiedBadge : t.dashboard.demoTag}
                              </span>
                            </div>

                            <h4 className="text-base sm:text-lg font-bold text-[#0B2545]">
                              {docName}
                            </h4>
                            <p className="text-sm text-slate-600">
                              {specName} · {cityName}
                            </p>
                          </div>

                          <div className="text-start md:text-end shrink-0 space-y-1">
                            <p className="text-xs text-slate-500">{t.dashboard.feeLabel}</p>
                            <p className="text-base font-bold text-[#0B2545] tabular-nums">
                              {t.doctorCard.pkr} {appt.consultationFeePkr.toLocaleString()}
                            </p>
                            <p dir="ltr" className="text-xs font-mono text-slate-500">
                              {appt.consultationRoomId}
                            </p>
                          </div>
                        </div>

                        {isEditing ? (
                          <form
                            onSubmit={(e) => void handleSaveReschedule(e, appt.id)}
                            className="p-4 rounded-lg bg-white border border-slate-200 space-y-3"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label
                                  htmlFor={`reschedule-date-${appt.id}`}
                                  className="block text-xs font-semibold text-[#0B2545] mb-1"
                                >
                                  {t.dashboard.dateLabel}
                                </label>
                                <input
                                  id={`reschedule-date-${appt.id}`}
                                  type="date"
                                  required
                                  value={editDate}
                                  onChange={(e) => setEditDate(e.target.value)}
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor={`reschedule-slot-${appt.id}`}
                                  className="block text-xs font-semibold text-[#0B2545] mb-1"
                                >
                                  {t.dashboard.slotLabel}
                                </label>
                                <select
                                  id={`reschedule-slot-${appt.id}`}
                                  value={editSlot}
                                  onChange={(e) => setEditSlot(e.target.value)}
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488]"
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
                                  htmlFor={`reschedule-time-${appt.id}`}
                                  className="block text-xs font-semibold text-[#0B2545] mb-1"
                                >
                                  {t.bookingModal.timeLabel}
                                </label>
                                <select
                                  id={`reschedule-time-${appt.id}`}
                                  value={editTime}
                                  onChange={(e) => {
                                    setEditTime(e.target.value);
                                    if (e.target.value === 'immediate') {
                                      setEditDate(getTodayPktDateString());
                                    }
                                  }}
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488]"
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
                                htmlFor={`reschedule-notes-${appt.id}`}
                                className="block text-xs font-semibold text-[#0B2545] mb-1"
                              >
                                {t.dashboard.notesLabel}
                              </label>
                              <input
                                id={`reschedule-notes-${appt.id}`}
                                type="text"
                                maxLength={240}
                                value={editNotes}
                                onChange={(e) => setEditNotes(e.target.value)}
                                placeholder={t.bookingModal.notesPlaceholder}
                                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                              />
                            </div>

                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingApptId(null)}
                                className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                              >
                                {t.dashboard.actions.cancelEdit}
                              </button>
                              <button
                                type="submit"
                                disabled={isBusy}
                                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 rounded-lg cursor-pointer"
                              >
                                {t.dashboard.actions.saveChanges}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-2 border-t border-slate-200/80">
                              <div>
                                <span className="text-slate-500">{t.dashboard.dateLabel}: </span>
                                <span dir="ltr" className="font-medium text-[#0B2545] tabular-nums">
                                  {appt.preferredDate}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500">
                                  {t.dashboard.consultationLabels.timeRangeLabel}:{' '}
                                </span>
                                <span dir="ltr" className="font-medium text-[#0B2545] tabular-nums">
                                  {formatScheduledTimeRange(evaluation.window, language)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                <VideoOff className="w-3.5 h-3.5 text-[#0D9488] shrink-0" aria-hidden="true" />
                                <span>{t.dashboard.consultationLabels.noRecordingNotice}</span>
                              </div>
                              {appt.notes && (
                                <div className="sm:col-span-3">
                                  <span className="text-slate-500">
                                    {t.dashboard.notesLabel}:{' '}
                                  </span>
                                  <span className="text-slate-700">{appt.notes}</span>
                                </div>
                              )}
                              {appt.adminResolutionNote && (
                                <div className="sm:col-span-3 text-xs text-[#0B2545] bg-white border border-slate-200 rounded-lg px-3 py-2">
                                  {appt.adminResolutionNote}
                                </div>
                              )}
                            </div>

                            {!evaluation.canJoin && (
                              <div className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
                                {evaluation.reason === 'demo_doctor_unavailable'
                                  ? t.dashboard.consultationLabels.demoDoctorNotice
                                  : evaluation.reason === 'missed'
                                  ? t.dashboard.consultationLabels.missed
                                  : evaluation.reason === 'too_early'
                                  ? t.dashboard.consultationLabels.windowOpensNotice
                                  : consultPhaseLabel(evaluation.phase)}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-2 pt-2">
                              <button
                                type="button"
                                disabled={!evaluation.canJoin || isBusy || isAccountDeactivated}
                                onClick={() => onJoinConsultation(appt)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                              >
                                <Video className="w-4 h-4" aria-hidden="true" />
                                <span>{t.dashboard.actions.joinConsultation}</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStartReschedule(appt)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0B2545] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.dashboard.actions.reschedule}</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleComplete(appt.id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.dashboard.actions.markCompleted}</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleCancel(appt.id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.dashboard.actions.cancelSession}</span>
                              </button>
                            </div>
                          </>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 2. Appointment History */}
          {(activeTab === 'all' || activeTab === 'history') && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg sm:text-xl font-bold text-[#0B2545]">
                  {t.dashboard.historyTitle}
                </h3>
              </div>

              {history.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <History className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
                  <h4 className="text-base font-bold text-[#0B2545]">
                    {t.dashboard.historyEmptyTitle}
                  </h4>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {t.dashboard.historyEmptyBody}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((appt) => {
                    const spec = getSpecialtyById(activeSpecialties, appt.specialtyId);
                    const specName = language === 'ur' ? spec?.nameUr : spec?.nameEn;
                    const docName = language === 'ur' ? appt.doctorNameUr : appt.doctorNameEn;
                    const cityName = formatCityName(appt.city, language, activeCities);
                    const isCompleted = appt.status === 'completed';
                    const isMissed = appt.status === 'missed';
                    const catalogDoctor = getDoctorFromCatalog(appt.doctorId);

                    return (
                      <article
                        key={appt.id}
                        className="p-4 sm:p-5 rounded-xl border border-slate-200 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                            <span
                              className={`inline-flex items-center gap-1 ${
                                isCompleted
                                  ? 'text-[#0D9488]'
                                  : isMissed
                                  ? 'text-amber-700'
                                  : 'text-slate-600'
                              }`}
                            >
                              {isCompleted ? (
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : isMissed ? (
                                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>
                                {isCompleted
                                  ? t.dashboard.statusLabels.completed
                                  : isMissed
                                  ? t.dashboard.statusLabels.missed
                                  : t.dashboard.statusLabels.cancelled}
                              </span>
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span dir="ltr" className="text-slate-500 tabular-nums">
                              {appt.preferredDate}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-slate-500">{appt.preferredSlot}</span>
                          </div>

                          <h4 className="text-base font-bold text-[#0B2545]">{docName}</h4>
                          <p className="text-sm text-slate-600">
                            {specName} · {cityName}
                          </p>
                          {appt.notes && (
                            <p className="text-xs text-slate-500">
                              {t.dashboard.notesLabel}: {appt.notes}
                            </p>
                          )}
                          {appt.adminResolutionNote && (
                            <p className="text-xs text-[#0B2545] bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5">
                              {appt.adminResolutionNote}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <span className="text-sm font-semibold text-[#0B2545] tabular-nums">
                            {t.doctorCard.pkr} {appt.consultationFeePkr.toLocaleString()}
                          </span>
                          {catalogDoctor && (
                            <button
                              type="button"
                              disabled={isAccountDeactivated}
                              onClick={() => onOpenBooking(catalogDoctor)}
                              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                            >
                              {t.dashboard.actions.bookSession}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 3. Saved Doctor Profiles */}
          {(activeTab === 'all' || activeTab === 'saved') && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <h3 className="text-lg sm:text-xl font-bold text-[#0B2545]">
                  {t.dashboard.savedTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('find-doctor')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] cursor-pointer self-start sm:self-auto"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>{t.dashboard.browseDoctorsBtn}</span>
                </button>
              </div>

              {savedDoctors.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <Bookmark className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
                  <h4 className="text-base font-bold text-[#0B2545]">
                    {t.dashboard.savedEmptyTitle}
                  </h4>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {t.dashboard.savedEmptyBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('find-doctor')}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.dashboard.browseDoctorsBtn}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedDoctors.map((saved) => {
                    const spec = getSpecialtyById(activeSpecialties, saved.specialtyId);
                    const specName = language === 'ur' ? spec?.nameUr : spec?.nameEn;
                    const docName = language === 'ur' ? saved.doctorNameUr : saved.doctorNameEn;
                    const cityName = formatCityName(saved.city, language, activeCities);
                    const catalogDoctor = getDoctorFromCatalog(saved.doctorId);
                    const isBusy = busyItemId === saved.doctorId;
                    const isVerifiedDoc =
                      Boolean(catalogDoctor?.isVerifiedByAdmin) && catalogDoctor?.isDemo === false;

                    return (
                      <article
                        key={saved.id}
                        className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-[#0D9488]">
                            {isVerifiedDoc ? t.doctorCard.verifiedBadge : t.dashboard.demoTag}
                          </p>
                          <h4 className="text-base sm:text-lg font-bold text-[#0B2545]">
                            {docName}
                          </h4>
                          <p className="text-sm text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span>{specName}</span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                              <span>{cityName}</span>
                            </span>
                          </p>
                          <p className="text-sm font-semibold text-[#0B2545] tabular-nums pt-1">
                            {t.doctorCard.feeLabel}: {t.doctorCard.pkr}{' '}
                            {saved.consultationFeePkr.toLocaleString()}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/80">
                          {catalogDoctor && (
                            <>
                              <button
                                type="button"
                                onClick={() => onViewProfile(catalogDoctor)}
                                className="px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0B2545] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                              >
                                {t.dashboard.actions.viewProfile}
                              </button>
                              <button
                                type="button"
                                disabled={isAccountDeactivated}
                                onClick={() => onOpenBooking(catalogDoctor)}
                                className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                              >
                                {t.dashboard.actions.bookSession}
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleRemoveSaved(saved.doctorId)}
                            className="inline-flex items-center gap-1 px-3 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer ms-auto"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.dashboard.actions.removeSaved}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
