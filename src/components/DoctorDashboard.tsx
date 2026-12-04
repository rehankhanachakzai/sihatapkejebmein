import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  LockKeyhole,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Video,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import {
  AppointmentRecord,
  ConsultationPhase,
  Language,
  MeetingStatus,
  PageId,
} from '../types/healthcare';
import { formatCityName, getSpecialtyById } from '../utils/filtering';
import {
  evaluateConsultationState,
  formatScheduledTimeRange,
} from '../utils/videoConsultation';

interface DoctorDashboardProps {
  language: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
  onJoinConsultation: (appointment: AppointmentRecord) => void;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
  language,
  t,
  onNavigate,
  onJoinConsultation,
}) => {
  const {
    user,
    authReady,
    authBusy,
    ownedDoctorProfiles,
    doctorAppointments,
    consultationSessions,
    activeSpecialties,
    activeCities,
    signInWithGoogle,
    markSessionMissed,
    cancelSession,
    endConsultationSession,
  } = useAuth();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center space-y-5">
        <div className="w-14 h-14 rounded-xl bg-[#0B2545]/5 border border-slate-200 flex items-center justify-center mx-auto">
          <LockKeyhole className="w-7 h-7 text-[#0B2545]" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-[#0B2545]">{t.doctorDashboard.gateTitle}</h2>
        <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed">
          {t.doctorDashboard.gateBody}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void signInWithGoogle()}
            className="px-6 py-3 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
          >
            {authBusy ? t.dashboard.signingIn : t.dashboard.gateSignInBtn}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="px-5 py-3 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
          >
            {t.dashboard.emailSignInLinkBtn}
          </button>
        </div>
      </div>
    );
  }

  if (ownedDoctorProfiles.length === 0 && doctorAppointments.length === 0) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center space-y-5">
        <div className="w-14 h-14 rounded-xl bg-[#0D9488]/10 border border-[#0D9488]/20 flex items-center justify-center mx-auto">
          <Stethoscope className="w-7 h-7 text-[#0D9488]" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-[#0B2545]">{t.doctorDashboard.gateTitle}</h2>
        <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed">
          {t.doctorDashboard.gateBody}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('join-doctor')}
            className="px-6 py-3 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
          >
            {t.doctorDashboard.applyBtn}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-5 py-3 text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            {t.doctorDashboard.patientPortalBtn}
          </button>
        </div>
      </div>
    );
  }

  const upcoming = doctorAppointments.filter((a) => a.status === 'upcoming');
  const history = doctorAppointments.filter((a) => a.status !== 'upcoming');
  const completedCount = history.filter((a) => a.status === 'completed').length;
  const missedCancelledCount = history.filter(
    (a) => a.status === 'missed' || a.status === 'cancelled'
  ).length;

  const primaryDoc = ownedDoctorProfiles[0];

  const handleEndConsultation = async (appt: AppointmentRecord) => {
    setActionError(null);
    setBusyId(appt.id);
    try {
      await endConsultationSession(appt);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkMissed = async (apptId: string) => {
    setActionError(null);
    setBusyId(apptId);
    try {
      await markSessionMissed(apptId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (apptId: string) => {
    setActionError(null);
    setBusyId(apptId);
    try {
      await cancelSession(apptId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  };

  const phaseLabel = (phase: ConsultationPhase): string => {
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

  const meetingLabel = (status: MeetingStatus): string => {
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
    <div className="space-y-8">
      {/* Practitioner Summary Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.doctorDashboard.verifiedBannerTitle}</span>
            </div>
            <h2 className="text-2xl font-bold text-[#0B2545]">
              {primaryDoc
                ? language === 'ur'
                  ? primaryDoc.nameUr
                  : primaryDoc.nameEn
                : user.displayName || user.email}
            </h2>
            {primaryDoc && (
              <p className="text-sm text-slate-600">
                {(language === 'ur'
                  ? getSpecialtyById(activeSpecialties, primaryDoc.specialtyId)?.nameUr
                  : getSpecialtyById(activeSpecialties, primaryDoc.specialtyId)?.nameEn) ||
                  primaryDoc.specialtyId}{' '}
                · {formatCityName(primaryDoc.cityId, language, activeCities)} ·{' '}
                {primaryDoc.qualifications}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-4 py-2 text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer self-start md:self-auto"
          >
            {t.doctorDashboard.patientPortalBtn}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {t.doctorDashboard.stats.upcomingLabel}
              </p>
              <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                {upcoming.length}
              </p>
            </div>
            <Calendar className="w-6 h-6 text-[#0D9488]" aria-hidden="true" />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {t.doctorDashboard.stats.completedLabel}
              </p>
              <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                {completedCount}
              </p>
            </div>
            <CheckCircle2 className="w-6 h-6 text-[#0D9488]" aria-hidden="true" />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {t.doctorDashboard.stats.missedCancelledLabel}
              </p>
              <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                {missedCancelledCount}
              </p>
            </div>
            <AlertCircle className="w-6 h-6 text-[#0B2545]/75" aria-hidden="true" />
          </div>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
        >
          {actionError}
        </div>
      )}

      {/* Assigned Upcoming Consultations */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-lg sm:text-xl font-bold text-[#0B2545]">
            {t.doctorDashboard.upcomingTitle}
          </h3>
        </div>

        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-600 py-6 text-center">
            {t.doctorDashboard.emptyUpcoming}
          </p>
        ) : (
          <div className="space-y-4">
            {upcoming.map((appt) => {
              const session = consultationSessions[appt.id];
              const evaluation = evaluateConsultationState(appt, session, nowMs);
              const isBusy = busyId === appt.id;

              return (
                <article
                  key={appt.id}
                  className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="inline-flex items-center gap-1 text-[#0D9488]">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{phaseLabel(evaluation.phase)}</span>
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-[#0B2545]">
                          {meetingLabel(evaluation.meetingStatus)}
                        </span>
                      </div>

                      <h4 className="text-base sm:text-lg font-bold text-[#0B2545]">
                        {t.doctorDashboard.patientLabel}: {appt.patientName || appt.patientId}
                      </h4>
                      {appt.patientContact && (
                        <p className="text-xs sm:text-sm text-slate-600" dir="ltr">
                          {t.doctorDashboard.contactLabel}: {appt.patientContact}
                        </p>
                      )}
                    </div>

                    <div className="text-start md:text-end shrink-0 space-y-1">
                      <p className="text-xs text-slate-500">
                        {t.dashboard.consultationLabels.roomLabel}
                      </p>
                      <p dir="ltr" className="text-xs font-mono font-semibold text-[#0B2545]">
                        {appt.consultationRoomId}
                      </p>
                    </div>
                  </div>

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
                    <div>
                      <span className="text-slate-500">{t.dashboard.feeLabel}: </span>
                      <span className="font-semibold text-[#0B2545] tabular-nums">
                        {t.doctorCard.pkr} {appt.consultationFeePkr.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {!evaluation.canJoin && evaluation.reason === 'too_early' && (
                    <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
                      {t.dashboard.consultationLabels.windowOpensNotice}
                    </p>
                  )}

                  {evaluation.shouldMarkMissed && (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      {t.dashboard.consultationLabels.missed}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={!evaluation.canJoin || isBusy}
                      onClick={() => onJoinConsultation(appt)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                    >
                      <Video className="w-4 h-4" aria-hidden="true" />
                      <span>{t.doctorDashboard.joinBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleEndConsultation(appt)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" aria-hidden="true" />
                      <span>{t.doctorDashboard.endCompleteBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleMarkMissed(appt.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.doctorDashboard.markMissedBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleCancel(appt.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.doctorDashboard.cancelBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Past & Closed Consultations */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-lg sm:text-xl font-bold text-[#0B2545]">
            {t.doctorDashboard.historyTitle}
          </h3>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-slate-600 py-6 text-center">
            {t.doctorDashboard.emptyHistory}
          </p>
        ) : (
          <div className="space-y-3">
            {history.map((appt) => {
              const statusLabel =
                appt.status === 'completed'
                  ? t.dashboard.statusLabels.completed
                  : appt.status === 'missed'
                  ? t.dashboard.statusLabels.missed
                  : t.dashboard.statusLabels.cancelled;
              return (
                <article
                  key={appt.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <span
                        className={
                          appt.status === 'completed'
                            ? 'text-[#0D9488]'
                            : appt.status === 'missed'
                            ? 'text-amber-700'
                            : 'text-red-700'
                        }
                      >
                        {statusLabel}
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
                    <p className="font-bold text-[#0B2545]">
                      {appt.patientName || appt.patientId}
                    </p>
                  </div>
                  <span dir="ltr" className="text-xs font-mono text-slate-500">
                    {appt.consultationRoomId}
                  </span>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
