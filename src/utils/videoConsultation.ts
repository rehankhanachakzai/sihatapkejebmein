import {
  AppointmentRecord,
  ConsultationPhase,
  ConsultationSessionRecord,
  Language,
  MeetingStatus,
} from '../types/healthcare';
import { clampText, sanitizeId } from './patientDashboard';

export const JOIN_EARLY_WINDOW_MS = 15 * 60 * 1000; // 15 minutes before start
export const LATE_ARRIVAL_THRESHOLD_MS = 10 * 60 * 1000; // 10 minutes past scheduled start
export const LATE_GRACE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes past scheduled end
export const DEFAULT_CONSULTATION_DURATION_MS = 30 * 60 * 1000; // 30 minutes
export const IMMEDIATE_WINDOW_DURATION_MS = 45 * 60 * 1000; // 45 minutes

export interface ConsultationScheduleWindow {
  startMs: number;
  endMs: number;
  windowOpenMs: number;
  lateAfterMs: number;
  windowCloseMs: number;
}

export type ConsultationJoinBlockReason =
  | 'ready'
  | 'late_arrival'
  | 'too_early'
  | 'missed'
  | 'cancelled'
  | 'completed'
  | 'unconfirmed'
  | 'demo_doctor_unavailable'
  | 'account_deactivated';

export interface ConsultationEvaluation {
  phase: ConsultationPhase;
  meetingStatus: MeetingStatus;
  canJoin: boolean;
  reason: ConsultationJoinBlockReason;
  isLateArrival: boolean;
  shouldMarkMissed: boolean;
  window: ConsultationScheduleWindow;
  opensInMs: number;
  closesInMs: number;
}

export interface ConsultationTimeOption {
  value: string;
  labelEn: string;
  labelUr: string;
}

export function buildConsultationRoomId(appointmentId: string): string {
  const safe = sanitizeId(appointmentId, 110) || 'session';
  return `room-${safe}`;
}

export function getConsultationTimeOptions(): ConsultationTimeOption[] {
  return [
    {
      value: 'immediate',
      labelEn: 'Start Now (45-min Live Window)',
      labelUr: 'ابھی شروع کریں (45 منٹ کا لائیو وقت)',
    },
    { value: '10:00', labelEn: '10:00 AM – 10:30 AM PKT', labelUr: 'صبح 10:00 تا 10:30' },
    { value: '11:00', labelEn: '11:00 AM – 11:30 AM PKT', labelUr: 'صبح 11:00 تا 11:30' },
    { value: '12:00', labelEn: '12:00 PM – 12:30 PM PKT', labelUr: 'دوپہر 12:00 تا 12:30' },
    { value: '14:00', labelEn: '02:00 PM – 02:30 PM PKT', labelUr: 'دوپہر 02:00 تا 02:30' },
    { value: '15:30', labelEn: '03:30 PM – 04:00 PM PKT', labelUr: 'سہ پہر 03:30 تا 04:00' },
    { value: '18:00', labelEn: '06:00 PM – 06:30 PM PKT', labelUr: 'شام 06:00 تا 06:30' },
    { value: '19:30', labelEn: '07:30 PM – 08:00 PM PKT', labelUr: 'رات 07:30 تا 08:00' },
  ];
}

export function getTodayPktDateString(nowMs: number = Date.now()): string {
  const pktMs = nowMs + 5 * 60 * 60 * 1000;
  const d = new Date(pktMs);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeSlotUtcBounds(
  preferredDate: string,
  preferredSlot: string,
  preferredTime?: string,
  nowMs: number = Date.now()
): { scheduledStartIso: string; scheduledEndIso: string } {
  if (preferredTime === 'immediate') {
    return {
      scheduledStartIso: new Date(nowMs).toISOString(),
      scheduledEndIso: new Date(nowMs + IMMEDIATE_WINDOW_DURATION_MS).toISOString(),
    };
  }

  const dateMatch = /^\d{4}-\d{2}-\d{2}$/.test(preferredDate.trim())
    ? preferredDate.trim()
    : getTodayPktDateString(nowMs);

  if (preferredTime && /^\d{2}:\d{2}$/.test(preferredTime.trim())) {
    const parsedStart = Date.parse(`${dateMatch}T${preferredTime.trim()}:00+05:00`);
    if (Number.isFinite(parsedStart)) {
      return {
        scheduledStartIso: new Date(parsedStart).toISOString(),
        scheduledEndIso: new Date(parsedStart + DEFAULT_CONSULTATION_DURATION_MS).toISOString(),
      };
    }
  }

  const slotLower = preferredSlot.toLowerCase();
  let startHHmm = '10:00';
  let endHHmm = '13:00';

  if (slotLower.includes('afternoon') || preferredSlot.includes('دوپہر')) {
    startHHmm = '14:00';
    endHHmm = '17:00';
  } else if (slotLower.includes('evening') || preferredSlot.includes('شام')) {
    startHHmm = '18:00';
    endHHmm = '21:00';
  }

  const startMs = Date.parse(`${dateMatch}T${startHHmm}:00+05:00`);
  const endMs = Date.parse(`${dateMatch}T${endHHmm}:00+05:00`);
  const safeStart = Number.isFinite(startMs) ? startMs : nowMs;
  const safeEnd = Number.isFinite(endMs) ? endMs : safeStart + 3 * 60 * 60 * 1000;

  return {
    scheduledStartIso: new Date(safeStart).toISOString(),
    scheduledEndIso: new Date(safeEnd).toISOString(),
  };
}

export function getAppointmentScheduleWindow(
  appointment: Pick<
    AppointmentRecord,
    'preferredDate' | 'preferredSlot' | 'scheduledStartIso' | 'scheduledEndIso'
  >,
  fallbackNowMs: number = Date.now()
): ConsultationScheduleWindow {
  let startMs = appointment.scheduledStartIso ? Date.parse(appointment.scheduledStartIso) : NaN;
  let endMs = appointment.scheduledEndIso ? Date.parse(appointment.scheduledEndIso) : NaN;

  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    const inferred = computeSlotUtcBounds(
      appointment.preferredDate,
      appointment.preferredSlot,
      undefined,
      fallbackNowMs
    );
    startMs = Date.parse(inferred.scheduledStartIso);
    endMs = Date.parse(inferred.scheduledEndIso);
  }

  return {
    startMs,
    endMs,
    windowOpenMs: startMs - JOIN_EARLY_WINDOW_MS,
    lateAfterMs: startMs + LATE_ARRIVAL_THRESHOLD_MS,
    windowCloseMs: endMs + LATE_GRACE_WINDOW_MS,
  };
}

export function canUserAccessAppointment(
  appointment: Pick<AppointmentRecord, 'patientId' | 'doctorUid'>,
  uid: string | null | undefined
): boolean {
  if (!uid) return false;
  if (appointment.patientId === uid) return true;
  if (appointment.doctorUid && appointment.doctorUid === uid) return true;
  return false;
}

export function evaluateConsultationState(
  appointment: Pick<
    AppointmentRecord,
    | 'status'
    | 'confirmationStatus'
    | 'doctorUid'
    | 'isDemoProfile'
    | 'preferredDate'
    | 'preferredSlot'
    | 'scheduledStartIso'
    | 'scheduledEndIso'
  >,
  session: ConsultationSessionRecord | null | undefined,
  nowMs: number = Date.now(),
  options: { isAccountDeactivated?: boolean } = {}
): ConsultationEvaluation {
  const window = getAppointmentScheduleWindow(appointment, nowMs);
  const opensInMs = Math.max(0, window.windowOpenMs - nowMs);
  const closesInMs = Math.max(0, window.windowCloseMs - nowMs);

  if (appointment.status === 'cancelled') {
    return {
      phase: 'cancelled',
      meetingStatus: 'ended',
      canJoin: false,
      reason: 'cancelled',
      isLateArrival: false,
      shouldMarkMissed: false,
      window,
      opensInMs: 0,
      closesInMs: 0,
    };
  }

  if (appointment.status === 'completed' || session?.meetingStatus === 'ended') {
    return {
      phase: 'completed',
      meetingStatus: 'ended',
      canJoin: false,
      reason: 'completed',
      isLateArrival: false,
      shouldMarkMissed: false,
      window,
      opensInMs: 0,
      closesInMs: 0,
    };
  }

  if (appointment.status === 'missed') {
    return {
      phase: 'missed',
      meetingStatus: 'ended',
      canJoin: false,
      reason: 'missed',
      isLateArrival: false,
      shouldMarkMissed: false,
      window,
      opensInMs: 0,
      closesInMs: 0,
    };
  }

  if (options.isAccountDeactivated) {
    return {
      phase: 'confirmed',
      meetingStatus: session?.meetingStatus ?? 'not_started',
      canJoin: false,
      reason: 'account_deactivated',
      isLateArrival: false,
      shouldMarkMissed: false,
      window,
      opensInMs,
      closesInMs,
    };
  }

  if (appointment.confirmationStatus === 'pending') {
    return {
      phase: 'too_early',
      meetingStatus: 'not_started',
      canJoin: false,
      reason: 'unconfirmed',
      isLateArrival: false,
      shouldMarkMissed: false,
      window,
      opensInMs,
      closesInMs,
    };
  }

  const bothJoined = Boolean(session?.patientJoined && session?.doctorJoined);
  const isLiveSession = session?.meetingStatus === 'in_progress' || bothJoined;

  if (!appointment.doctorUid || appointment.isDemoProfile) {
    return {
      phase: nowMs > window.windowCloseMs ? 'missed' : nowMs < window.windowOpenMs ? 'too_early' : 'confirmed',
      meetingStatus: 'not_started',
      canJoin: false,
      reason: 'demo_doctor_unavailable',
      isLateArrival: false,
      shouldMarkMissed: false,
      window,
      opensInMs,
      closesInMs,
    };
  }

  if (isLiveSession) {
    return {
      phase: 'in_progress',
      meetingStatus: 'in_progress',
      canJoin: true,
      reason: 'ready',
      isLateArrival: false,
      shouldMarkMissed: false,
      window,
      opensInMs: 0,
      closesInMs,
    };
  }

  if (nowMs < window.windowOpenMs) {
    return {
      phase: 'too_early',
      meetingStatus: 'not_started',
      canJoin: false,
      reason: 'too_early',
      isLateArrival: false,
      shouldMarkMissed: false,
      window,
      opensInMs,
      closesInMs,
    };
  }

  if (nowMs > window.windowCloseMs) {
    return {
      phase: 'missed',
      meetingStatus: 'ended',
      canJoin: false,
      reason: 'missed',
      isLateArrival: false,
      shouldMarkMissed: true,
      window,
      opensInMs: 0,
      closesInMs: 0,
    };
  }

  const isLateArrival = nowMs >= window.lateAfterMs;
  let meetingStatus: MeetingStatus = session?.meetingStatus ?? 'not_started';
  if (session?.patientJoined && !session?.doctorJoined) {
    meetingStatus = 'waiting_for_doctor';
  } else if (session?.doctorJoined && !session?.patientJoined) {
    meetingStatus = 'waiting_for_patient';
  }

  return {
    phase: isLateArrival ? 'late_arrival' : 'confirmed',
    meetingStatus,
    canJoin: true,
    reason: isLateArrival ? 'late_arrival' : 'ready',
    isLateArrival,
    shouldMarkMissed: false,
    window,
    opensInMs: 0,
    closesInMs,
  };
}

export function buildConsultationSessionPayload(input: {
  appointmentId: string;
  patientId: string;
  doctorUid: string;
  consultationRoomId?: string;
  meetingStatus: MeetingStatus;
  patientJoined: boolean;
  doctorJoined: boolean;
  endedByUid?: string;
}) {
  const safeApptId = sanitizeId(input.appointmentId, 128);
  const safePatientId = sanitizeId(input.patientId, 128);
  const safeDoctorUid = sanitizeId(input.doctorUid, 128);
  const safeRoomId = sanitizeId(
    input.consultationRoomId || buildConsultationRoomId(safeApptId),
    128
  );

  return {
    appointmentId: safeApptId,
    patientId: safePatientId,
    doctorUid: safeDoctorUid,
    consultationRoomId: safeRoomId,
    meetingStatus: input.meetingStatus,
    patientJoined: Boolean(input.patientJoined),
    doctorJoined: Boolean(input.doctorJoined),
    endedByUid: input.endedByUid ? sanitizeId(input.endedByUid, 128) : '',
    recordingEnabled: false as const,
  };
}

export const SAFE_JITSI_TOOLBAR_BUTTONS = [
  'microphone',
  'camera',
  'desktop',
  'fullscreen',
  'fodeviceselection',
  'hangup',
  'chat',
  'raisehand',
  'tileview',
  'settings',
  'shortcuts',
] as const;

export function buildJitsiMeetingOptions(input: {
  roomName: string;
  jwt: string | null;
  displayName: string;
  language: Language;
  parentNode: HTMLElement | null;
}) {
  const safeDisplayName = clampText(input.displayName || 'Participant', 80);

  return {
    roomName: input.roomName,
    ...(input.jwt ? { jwt: input.jwt } : {}),
    width: '100%',
    height: '100%',
    parentNode: input.parentNode,
    userInfo: {
      displayName: safeDisplayName,
    },
    configOverwrite: {
      prejoinPageEnabled: false,
      prejoinConfig: {
        enabled: false,
      },
      startWithAudioMuted: false,
      startWithVideoMuted: false,
      disableDeepLinking: true,
      fileRecordingsEnabled: false,
      liveStreamingEnabled: false,
      localRecording: {
        disable: true,
        notifyAllParticipants: false,
      },
      disableRemoteMute: false,
      defaultLanguage: input.language === 'ur' ? 'en' : 'en',
      subject: 'Sihat Apke Jaib Me — Telemedicine Consultation',
    },
    interfaceConfigOverwrite: {
      DISABLE_JOIN_LEAVE_NOTIFICATIONS: false,
      SHOW_JITSI_WATERMARK: false,
      SHOW_WATERMARK_FOR_GUESTS: false,
      MOBILE_APP_PROMO: false,
      TOOLBAR_BUTTONS: [...SAFE_JITSI_TOOLBAR_BUTTONS],
    },
  };
}

export function formatScheduledTimeRange(
  window: ConsultationScheduleWindow,
  language: Language
): string {
  try {
    const formatter = new Intl.DateTimeFormat(language === 'ur' ? 'ur-PK' : 'en-PK', {
      timeZone: 'Asia/Karachi',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${formatter.format(new Date(window.startMs))} – ${formatter.format(
      new Date(window.endMs)
    )} PKT`;
  } catch {
    return `${new Date(window.startMs).toISOString().slice(11, 16)} – ${new Date(window.endMs)
      .toISOString()
      .slice(11, 16)} UTC`;
  }
}
