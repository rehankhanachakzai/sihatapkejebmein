import {
  AppointmentStatus,
  ConfirmationStatus,
  ConsultationSessionRecord,
  MeetingStatus,
} from '../types/healthcare';
import {
  ConsultationEvaluation,
  evaluateConsultationState,
} from './videoConsultation';

export const SERVER_SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export interface ServiceAccountCredentials {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

export type FirebaseAdminCredentialConfig =
  | {
      mode: 'service_account_json' | 'service_account_env';
      projectId: string;
      credentialProjectId: string;
      clientEmail: string;
      privateKey: string;
    }
  | {
      mode: 'project_id_only';
      projectId: string;
    }
  | {
      mode: 'invalid_config';
      projectId: string;
      error: string;
    };

export interface ServerAppointmentDoc {
  patientId?: unknown;
  doctorId?: unknown;
  doctorUid?: unknown;
  status?: unknown;
  confirmationStatus?: unknown;
  isDemoProfile?: unknown;
  preferredDate?: unknown;
  preferredSlot?: unknown;
  scheduledStartIso?: unknown;
  scheduledEndIso?: unknown;
}

export interface ServerDoctorDoc {
  ownerUid?: unknown;
  isActive?: unknown;
  isVerifiedByAdmin?: unknown;
  isDemo?: unknown;
}

export type ServerConsultationAuthOutcome =
  | {
      authorized: true;
      role: 'patient' | 'doctor';
      patientId: string;
      doctorId: string;
      doctorUid: string;
      evaluation: ConsultationEvaluation;
    }
  | {
      authorized: false;
      statusCode: 400 | 403 | 404;
      reason?: string;
      error: string;
    };

export function normalizePrivateKey(rawKey: string): string {
  return rawKey.replace(/\\n/g, '\n').trim();
}

export function parseServiceAccountJson(
  rawInput: string | undefined
): ServiceAccountCredentials | null {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return null;

  let jsonText = trimmed;
  if (!trimmed.startsWith('{')) {
    try {
      const decoded = Buffer.from(trimmed, 'base64').toString('utf8').trim();
      if (decoded.startsWith('{')) {
        jsonText = decoded;
      }
    } catch {
      return null;
    }
  }

  try {
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const projectId = String(parsed.project_id ?? parsed.projectId ?? '').trim();
    const clientEmail = String(parsed.client_email ?? parsed.clientEmail ?? '').trim();
    const privateKey = normalizePrivateKey(
      String(parsed.private_key ?? parsed.privateKey ?? '')
    );

    if (!projectId || !clientEmail || !privateKey) {
      return null;
    }

    return {
      projectId,
      clientEmail,
      privateKey,
    };
  } catch {
    return null;
  }
}

export function resolveFirebaseAdminCredentialConfig(input: {
  serviceAccountJson?: string;
  projectId?: string;
  clientEmail?: string;
  privateKey?: string;
  fallbackProjectId?: string;
}): FirebaseAdminCredentialConfig {
  const rawServiceAccountJson = (input.serviceAccountJson || '').trim();
  const envProjectId = (input.projectId || '').trim();
  const fallbackProjectId = (input.fallbackProjectId || '').trim();
  const resolvedBaseProjectId = envProjectId || fallbackProjectId;

  if (rawServiceAccountJson.length > 0) {
    const parsed = parseServiceAccountJson(rawServiceAccountJson);
    if (!parsed) {
      return {
        mode: 'invalid_config',
        projectId: resolvedBaseProjectId,
        error:
          'FIREBASE_SERVICE_ACCOUNT_JSON is set but invalid. Provide a valid Firebase service account JSON (or base64-encoded JSON) containing project_id, client_email, and private_key.',
      };
    }

    return {
      mode: 'service_account_json',
      projectId: envProjectId || parsed.projectId,
      credentialProjectId: parsed.projectId,
      clientEmail: parsed.clientEmail,
      privateKey: parsed.privateKey,
    };
  }

  const envClientEmail = (input.clientEmail || '').trim();
  const envPrivateKey = normalizePrivateKey(input.privateKey || '');

  if (envClientEmail || envPrivateKey) {
    if (!resolvedBaseProjectId || !envClientEmail || !envPrivateKey) {
      return {
        mode: 'invalid_config',
        projectId: resolvedBaseProjectId,
        error:
          'Incomplete Firebase Admin credentials: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY are all required when FIREBASE_SERVICE_ACCOUNT_JSON is not set.',
      };
    }

    return {
      mode: 'service_account_env',
      projectId: resolvedBaseProjectId,
      credentialProjectId: resolvedBaseProjectId,
      clientEmail: envClientEmail,
      privateKey: envPrivateKey,
    };
  }

  if (!resolvedBaseProjectId) {
    return {
      mode: 'invalid_config',
      projectId: '',
      error: 'Missing FIREBASE_PROJECT_ID in server configuration.',
    };
  }

  return {
    mode: 'project_id_only',
    projectId: resolvedBaseProjectId,
  };
}

export function getRequiredHmacSecret(rawSecret: string | undefined): string {
  const secret = (rawSecret || '').trim();
  if (secret.length < 32) {
    throw new Error(
      'JITSI_ROOM_HMAC_SECRET must be configured as a persistent secret of at least 32 characters.'
    );
  }
  return secret;
}

export function mapRawConsultationSession(
  appointmentId: string,
  raw: Record<string, unknown> | null | undefined
): ConsultationSessionRecord | null {
  if (!raw) return null;

  const status: MeetingStatus =
    raw.meetingStatus === 'waiting_for_doctor' ||
    raw.meetingStatus === 'waiting_for_patient' ||
    raw.meetingStatus === 'in_progress' ||
    raw.meetingStatus === 'ended'
      ? raw.meetingStatus
      : 'not_started';

  return {
    appointmentId,
    patientId: String(raw.patientId ?? ''),
    doctorUid: String(raw.doctorUid ?? ''),
    consultationRoomId: String(raw.consultationRoomId ?? ''),
    meetingStatus: status,
    patientJoined: Boolean(raw.patientJoined ?? false),
    doctorJoined: Boolean(raw.doctorJoined ?? false),
    recordingEnabled: false,
    updatedAtMs: 0,
  };
}

export function authorizeConsultationFromRecords(input: {
  authenticatedUid: string;
  appointmentId: string;
  appointmentExists: boolean;
  appointmentData?: ServerAppointmentDoc | null;
  doctorExists: boolean;
  doctorData?: ServerDoctorDoc | null;
  patientAccountStatus?: string | null;
  sessionData?: ConsultationSessionRecord | null;
  nowMs?: number;
}): ServerConsultationAuthOutcome {
  if (!SERVER_SAFE_ID_REGEX.test(input.authenticatedUid)) {
    return {
      authorized: false,
      statusCode: 403,
      error: 'Invalid authenticated user identifier.',
    };
  }

  if (!SERVER_SAFE_ID_REGEX.test(input.appointmentId)) {
    return {
      authorized: false,
      statusCode: 400,
      error: 'A valid appointmentId is required.',
    };
  }

  if (!input.appointmentExists || !input.appointmentData) {
    return {
      authorized: false,
      statusCode: 404,
      error: 'Appointment not found.',
    };
  }

  const appt = input.appointmentData;
  const patientId = String(appt.patientId ?? '').trim();
  const doctorId = String(appt.doctorId ?? '').trim();
  const apptDoctorUid = String(appt.doctorUid ?? '').trim();

  if (!SERVER_SAFE_ID_REGEX.test(patientId)) {
    return {
      authorized: false,
      statusCode: 403,
      error: 'Appointment does not have a valid patient owner.',
    };
  }

  if (appt.isDemoProfile !== false || !SERVER_SAFE_ID_REGEX.test(doctorId)) {
    return {
      authorized: false,
      statusCode: 403,
      reason: 'demo_doctor_unavailable',
      error:
        'Live video consultations are restricted to confirmed appointments with an admin-verified doctor account.',
    };
  }

  if (!input.doctorExists || !input.doctorData) {
    return {
      authorized: false,
      statusCode: 403,
      reason: 'demo_doctor_unavailable',
      error: 'Assigned doctor profile could not be found in the verified directory.',
    };
  }

  const docData = input.doctorData;
  const doctorOwnerUid = String(docData.ownerUid ?? '').trim();
  const isDoctorApprovedAndActive =
    docData.isDemo === false &&
    docData.isActive === true &&
    docData.isVerifiedByAdmin === true &&
    SERVER_SAFE_ID_REGEX.test(doctorOwnerUid) &&
    doctorOwnerUid === apptDoctorUid;

  if (!isDoctorApprovedAndActive) {
    return {
      authorized: false,
      statusCode: 403,
      reason: 'demo_doctor_unavailable',
      error:
        'Live video consultations require an active, admin-verified doctor profile.',
    };
  }

  const callerIsPatient = input.authenticatedUid === patientId;
  const callerIsDoctor = input.authenticatedUid === doctorOwnerUid;

  if (!callerIsPatient && !callerIsDoctor) {
    return {
      authorized: false,
      statusCode: 403,
      error:
        'Forbidden: Only the scheduled patient or assigned doctor may enter this room.',
    };
  }

  const isPatientAccountDeactivated =
    callerIsPatient && input.patientAccountStatus === 'deactivated';

  const statusRaw = String(appt.status ?? 'upcoming');
  const status: AppointmentStatus =
    statusRaw === 'completed' ||
    statusRaw === 'cancelled' ||
    statusRaw === 'missed'
      ? statusRaw
      : 'upcoming';

  const confirmationStatus: ConfirmationStatus =
    appt.confirmationStatus === 'pending' ? 'pending' : 'confirmed';

  const evaluation = evaluateConsultationState(
    {
      status,
      confirmationStatus,
      doctorUid: doctorOwnerUid,
      isDemoProfile: false,
      preferredDate: String(appt.preferredDate ?? ''),
      preferredSlot: String(appt.preferredSlot ?? ''),
      scheduledStartIso:
        typeof appt.scheduledStartIso === 'string'
          ? appt.scheduledStartIso
          : undefined,
      scheduledEndIso:
        typeof appt.scheduledEndIso === 'string' ? appt.scheduledEndIso : undefined,
    },
    input.sessionData ?? null,
    input.nowMs ?? Date.now(),
    { isAccountDeactivated: isPatientAccountDeactivated }
  );

  if (!evaluation.canJoin) {
    const errorMessage =
      evaluation.reason === 'account_deactivated'
        ? 'This patient account has been deactivated and cannot join video consultations.'
        : evaluation.reason === 'unconfirmed'
        ? 'This appointment has not been confirmed yet.'
        : evaluation.reason === 'too_early'
        ? 'Consultation room is not open yet. Access opens 15 minutes before the scheduled start time.'
        : evaluation.reason === 'cancelled'
        ? 'This appointment has been cancelled.'
        : evaluation.reason === 'completed'
        ? 'This consultation has already been completed.'
        : evaluation.reason === 'missed'
        ? 'The scheduled consultation window has ended.'
        : 'Consultation access is currently unavailable.';

    return {
      authorized: false,
      statusCode: 403,
      reason: evaluation.reason,
      error: errorMessage,
    };
  }

  return {
    authorized: true,
    role: callerIsDoctor ? 'doctor' : 'patient',
    patientId,
    doctorId,
    doctorUid: doctorOwnerUid,
    evaluation,
  };
}
