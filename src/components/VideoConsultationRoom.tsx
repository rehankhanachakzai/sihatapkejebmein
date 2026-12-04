import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  LockKeyhole,
  PhoneOff,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import {
  endConsultationAndMarkCompleted,
  enterConsultationPresence,
  leaveConsultationPresence,
  subscribeConsultationSession,
  authorizeConsultationJoin,
} from '../services/consultationService';
import {
  AppointmentRecord,
  ConsultationAuthorizationResponse,
  ConsultationPhase,
  ConsultationSessionRecord,
  Language,
  MeetingStatus,
} from '../types/healthcare';
import {
  buildJitsiMeetingOptions,
  canUserAccessAppointment,
  evaluateConsultationState,
  formatScheduledTimeRange,
} from '../utils/videoConsultation';

interface JitsiExternalApiInstance {
  addListener?: (event: string, listener: (payload?: unknown) => void) => void;
  getNumberOfParticipants?: () => number;
  dispose?: () => void;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI?: new (
      domain: string,
      options: ReturnType<typeof buildJitsiMeetingOptions>
    ) => JitsiExternalApiInstance;
  }
}

interface VideoConsultationRoomProps {
  appointment: AppointmentRecord;
  language: Language;
  t: TranslationBundle;
  onExit: (role?: 'patient' | 'doctor') => void;
}

function loadJitsiExternalScript(domain: string): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Browser environment required'));
  }
  if (window.JitsiMeetExternalAPI) {
    return Promise.resolve();
  }

  const scriptId = `jitsi-external-api-${domain.replace(/[^a-zA-Z0-9]/g, '-')}`;
  const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      if (window.JitsiMeetExternalAPI) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Jitsi Meet External API script')),
        { once: true }
      );
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `https://${domain}/external_api.js`;
    script.async = true;
    script.onload = () => {
      if (window.JitsiMeetExternalAPI) {
        resolve();
      } else {
        reject(new Error('JitsiMeetExternalAPI constructor not found after script load'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Jitsi Meet External API script'));
    document.head.appendChild(script);
  });
}

export const VideoConsultationRoom: React.FC<VideoConsultationRoomProps> = ({
  appointment,
  language,
  t,
  onExit,
}) => {
  const { user, patientProfile, isAccountDeactivated } = useAuth();

  const role: 'patient' | 'doctor' =
    user && appointment.doctorUid && user.uid === appointment.doctorUid ? 'doctor' : 'patient';

  const hasOwnershipAccess = canUserAccessAppointment(appointment, user?.uid);

  const [session, setSession] = useState<ConsultationSessionRecord | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [authData, setAuthData] = useState<ConsultationAuthorizationResponse | null>(null);
  const [authorizing, setAuthorizing] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [scriptError, setScriptError] = useState<string | null>(null);
  const [remoteJoinedViaJitsi, setRemoteJoinedViaJitsi] = useState(false);
  const [endingConsultation, setEndingConsultation] = useState(false);
  const [endedByAction, setEndedByAction] = useState(false);
  const [mountNonce, setMountNonce] = useState(0);

  const jitsiContainerRef = useRef<HTMLDivElement | null>(null);
  const jitsiApiRef = useRef<JitsiExternalApiInstance | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!hasOwnershipAccess) return;
    const unsub = subscribeConsultationSession(appointment.id, (nextSession) => {
      setSession(nextSession);
    });
    return () => unsub();
  }, [appointment.id, hasOwnershipAccess]);

  const evaluation = evaluateConsultationState(appointment, session, nowMs, {
    isAccountDeactivated: role === 'patient' ? isAccountDeactivated : false,
  });

  const displayName =
    role === 'doctor'
      ? language === 'ur'
        ? appointment.doctorNameUr || appointment.doctorNameEn
        : appointment.doctorNameEn
      : appointment.patientName || patientProfile?.displayName || user?.displayName || 'Patient';

  useEffect(() => {
    let active = true;

    if (!user || !hasOwnershipAccess) {
      setAuthorizing(false);
      setAuthError(t.consultationRoom.accessDeniedTitle);
      return;
    }

    setAuthorizing(true);
    setAuthError(null);
    setAuthData(null);

    authorizeConsultationJoin(user, appointment, displayName)
      .then(async (res) => {
        if (!active) return;
        setAuthData(res);
        setAuthorizing(false);
        await enterConsultationPresence({ appointment, role });
      })
      .catch((err) => {
        if (!active) return;
        setAuthError(err instanceof Error ? err.message : String(err));
        setAuthorizing(false);
      });

    return () => {
      active = false;
      void leaveConsultationPresence({ appointmentId: appointment.id, role });
    };
  }, [appointment.id, user?.uid, hasOwnershipAccess, role]);

  const disposeJitsi = useCallback(() => {
    if (jitsiApiRef.current) {
      try {
        jitsiApiRef.current.dispose?.();
      } catch {
        // Ignore teardown errors
      }
      jitsiApiRef.current = null;
    }
  }, []);

  const isClosed =
    endedByAction ||
    appointment.status === 'completed' ||
    appointment.status === 'cancelled' ||
    appointment.status === 'missed' ||
    session?.meetingStatus === 'ended';

  useEffect(() => {
    if (isClosed) {
      disposeJitsi();
    }
  }, [isClosed, disposeJitsi]);

  useEffect(() => {
    let cancelled = false;
    if (!authData || isClosed || !jitsiContainerRef.current) return;

    setScriptError(null);

    loadJitsiExternalScript(authData.domain)
      .then(() => {
        if (cancelled || !jitsiContainerRef.current || !window.JitsiMeetExternalAPI) {
          return;
        }
        disposeJitsi();

        const options = buildJitsiMeetingOptions({
          roomName: authData.roomName,
          jwt: authData.jwt,
          displayName,
          language,
          parentNode: jitsiContainerRef.current,
        });

        const api = new window.JitsiMeetExternalAPI(authData.domain, options);
        jitsiApiRef.current = api;

        api.addListener?.('participantJoined', () => {
          setRemoteJoinedViaJitsi(true);
        });
        api.addListener?.('participantLeft', () => {
          const count = api.getNumberOfParticipants?.() ?? 1;
          if (count <= 1) {
            setRemoteJoinedViaJitsi(false);
          }
        });
        api.addListener?.('readyToClose', () => {
          disposeJitsi();
          void leaveConsultationPresence({ appointmentId: appointment.id, role }).finally(() => {
            onExit(role);
          });
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setScriptError(err instanceof Error ? err.message : t.consultationRoom.scriptErrorNotice);
      });

    return () => {
      cancelled = true;
      disposeJitsi();
    };
  }, [authData, isClosed, displayName, language, appointment.id, role, mountNonce, disposeJitsi, onExit, t.consultationRoom.scriptErrorNotice]);

  const handleLeaveCall = async () => {
    disposeJitsi();
    await leaveConsultationPresence({ appointmentId: appointment.id, role });
    onExit(role);
  };

  const handleEndAndComplete = async () => {
    if (!user || role !== 'doctor') return;
    setEndingConsultation(true);
    try {
      disposeJitsi();
      await endConsultationAndMarkCompleted({
        appointment,
        doctorUid: user.uid,
      });
      setEndedByAction(true);
    } finally {
      setEndingConsultation(false);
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

  const docName = language === 'ur' ? appointment.doctorNameUr : appointment.doctorNameEn;
  const patientName = appointment.patientName || appointment.patientId;
  const otherJoined =
    role === 'patient'
      ? Boolean(session?.doctorJoined) || remoteJoinedViaJitsi
      : Boolean(session?.patientJoined) || remoteJoinedViaJitsi;

  return (
    <div className="bg-slate-50 min-h-[78vh] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar & Metadata Summary */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => void handleLeaveCall()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                <span>
                  {role === 'doctor'
                    ? t.consultationRoom.backToDoctorDashboard
                    : t.consultationRoom.backToDashboard}
                </span>
              </button>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">
                {t.consultationRoom.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-[#0B2545]">
                <VideoOff className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                <span>{t.consultationRoom.noRecordingBadge}</span>
              </span>

              {!isClosed && authData && (
                <button
                  type="button"
                  onClick={() => void handleLeaveCall()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" aria-hidden="true" />
                  <span>{t.consultationRoom.leaveCallBtn}</span>
                </button>
              )}

              {role === 'doctor' && !isClosed && authData && (
                <button
                  type="button"
                  disabled={endingConsultation}
                  onClick={() => void handleEndAndComplete()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {endingConsultation
                      ? t.consultationRoom.endingBtn
                      : t.consultationRoom.endAndCompleteBtn}
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-4 border-t border-slate-100 text-xs sm:text-sm">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500 text-xs flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                <span>{t.consultationRoom.dateLabel}</span>
              </p>
              <p dir="ltr" className="font-semibold text-[#0B2545] tabular-nums mt-1 text-start">
                {appointment.preferredDate}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500 text-xs flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                <span>{t.consultationRoom.timeLabel}</span>
              </p>
              <p dir="ltr" className="font-semibold text-[#0B2545] tabular-nums mt-1 text-start">
                {formatScheduledTimeRange(evaluation.window, language)}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500 text-xs">{t.consultationRoom.doctorLabel}</p>
              <p className="font-semibold text-[#0B2545] mt-1 truncate">{docName}</p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500 text-xs">{t.consultationRoom.patientLabel}</p>
              <p className="font-semibold text-[#0B2545] mt-1 truncate">{patientName}</p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500 text-xs">{t.consultationRoom.consultationStatusLabel}</p>
              <p className="font-semibold text-[#0B2545] mt-1">{phaseLabel(evaluation.phase)}</p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500 text-xs">{t.consultationRoom.meetingStatusLabel}</p>
              <p className="font-semibold text-[#0D9488] mt-1">
                {meetingLabel(evaluation.meetingStatus)}
              </p>
            </div>
          </div>
        </div>

        {/* Main Room Stage */}
        {endedByAction || appointment.status === 'completed' || session?.meetingStatus === 'ended' ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#0D9488] mx-auto" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0B2545]">
              {t.consultationRoom.endedSuccessTitle}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              {t.consultationRoom.endedSuccessBody}
            </p>
            <button
              type="button"
              onClick={() => onExit(role)}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
            >
              {role === 'doctor'
                ? t.consultationRoom.backToDoctorDashboard
                : t.consultationRoom.backToDashboard}
            </button>
          </div>
        ) : authorizing ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <ShieldCheck className="w-10 h-10 text-[#0D9488] mx-auto animate-pulse" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#0B2545]">
              {t.consultationRoom.authorizingTitle}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {t.consultationRoom.authorizingBody}
            </p>
          </div>
        ) : authError || !authData ? (
          <div
            role="alert"
            className="bg-white border border-red-200 rounded-xl p-8 sm:p-10 text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
              <LockKeyhole className="w-6 h-6 text-red-700" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-[#0B2545]">
              {t.consultationRoom.accessDeniedTitle}
            </h2>
            <p className="text-sm text-red-700 max-w-lg mx-auto leading-relaxed">
              {authError || t.consultationRoom.accessDeniedTitle}
            </p>
            <button
              type="button"
              onClick={() => onExit(role)}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
            >
              {role === 'doctor'
                ? t.consultationRoom.backToDoctorDashboard
                : t.consultationRoom.backToDashboard}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Security Transparency Notice */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-700">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {authData.securityMode === 'jaas_jwt'
                    ? t.consultationRoom.securityJaasNotice
                    : t.consultationRoom.securityHmacNotice}
                </span>
              </div>
              <span dir="ltr" className="font-mono text-xs text-slate-500 shrink-0">
                {appointment.consultationRoomId}
              </span>
            </div>

            {/* Waiting Screen / Live Presence Banner */}
            {!otherJoined ? (
              <div
                role="status"
                className="p-5 rounded-xl bg-[#0B2545] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-[#0D9488]/20 border border-[#2DD4BF]/40 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-[#2DD4BF]" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm sm:text-base font-bold">
                      {t.consultationRoom.waitingTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-200">
                      {role === 'patient'
                        ? t.consultationRoom.waitingForDoctorDesc
                        : t.consultationRoom.waitingForPatientDesc}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-[#2DD4BF] self-start sm:self-center shrink-0">
                  <Clock className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>{meetingLabel(evaluation.meetingStatus)}</span>
                </span>
              </div>
            ) : (
              <div
                role="status"
                className="p-4 rounded-xl bg-teal-50 border border-[#0D9488]/30 flex items-center gap-3 text-sm font-medium text-[#0B2545]"
              >
                <UserCheck className="w-5 h-5 text-[#0D9488] shrink-0" aria-hidden="true" />
                <span>{t.consultationRoom.liveJoinedNotice}</span>
              </div>
            )}

            {/* Embedded Jitsi Video Container */}
            <div className="bg-slate-950 border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              {scriptError ? (
                <div className="p-10 text-center space-y-4 bg-white">
                  <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" aria-hidden="true" />
                  <p className="text-sm text-slate-700 max-w-md mx-auto">
                    {t.consultationRoom.scriptErrorNotice}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setMountNonce((n) => n + 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      <span>{t.consultationRoom.retryLoadBtn}</span>
                    </button>
                    <a
                      href={`https://${authData.domain}/${authData.roomName}${
                        authData.jwt ? `?jwt=${encodeURIComponent(authData.jwt)}` : ''
                      }`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      <span>{t.consultationRoom.openInNewTabBtn}</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div
                  ref={jitsiContainerRef}
                  aria-label={t.consultationRoom.title}
                  className="w-full h-[520px] sm:h-[600px]"
                />
              )}
            </div>

            {evaluation.isLateArrival && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900 flex items-center gap-2">
                <Video className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.dashboard.consultationLabels.lateArrival}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
