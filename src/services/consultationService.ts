import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AppointmentRecord,
  ConsultationAuthorizationResponse,
  ConsultationSessionRecord,
  DirectoryDoctorRecord,
  MeetingStatus,
} from '../types/healthcare';
import {
  buildConsultationRoomId,
  buildConsultationSessionPayload,
} from '../utils/videoConsultation';
import { mapAppointmentDoc, timestampToMs } from './patientService';

export function mapConsultationDoc(
  id: string,
  d: Record<string, unknown>
): ConsultationSessionRecord {
  const status: MeetingStatus =
    d.meetingStatus === 'waiting_for_doctor' ||
    d.meetingStatus === 'waiting_for_patient' ||
    d.meetingStatus === 'in_progress' ||
    d.meetingStatus === 'ended'
      ? d.meetingStatus
      : 'not_started';

  return {
    appointmentId: String(d.appointmentId ?? id),
    patientId: String(d.patientId ?? ''),
    doctorUid: String(d.doctorUid ?? ''),
    consultationRoomId: String(d.consultationRoomId ?? buildConsultationRoomId(id)),
    meetingStatus: status,
    patientJoined: Boolean(d.patientJoined ?? false),
    doctorJoined: Boolean(d.doctorJoined ?? false),
    patientJoinedAtMs: typeof d.patientJoinedAtMs === 'number' ? d.patientJoinedAtMs : undefined,
    doctorJoinedAtMs: typeof d.doctorJoinedAtMs === 'number' ? d.doctorJoinedAtMs : undefined,
    endedAtMs: typeof d.endedAtMs === 'number' ? d.endedAtMs : undefined,
    endedByUid: d.endedByUid ? String(d.endedByUid) : undefined,
    recordingEnabled: false,
    updatedAtMs: timestampToMs(d.updatedAt),
  };
}

export function subscribeDoctorProfilesByOwner(
  ownerUid: string,
  onData: (records: DirectoryDoctorRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'doctors';
  const q = query(collection(db, 'doctors'), where('ownerUid', '==', ownerUid));

  return onSnapshot(
    q,
    (snap) => {
      const items: DirectoryDoctorRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id ?? docSnap.id),
          applicationId: String(d.applicationId ?? ''),
          ownerUid: String(d.ownerUid ?? ownerUid),
          nameEn: String(d.nameEn ?? ''),
          nameUr: String(d.nameUr ?? d.nameEn ?? ''),
          specialtyId: String(d.specialtyId ?? ''),
          cityId: String(d.cityId ?? 'quetta'),
          qualifications: String(d.qualifications ?? ''),
          experience: String(d.experience ?? ''),
          languagesEn: Array.isArray(d.languagesEn) ? d.languagesEn.map(String) : ['Urdu', 'English'],
          languagesUr: Array.isArray(d.languagesUr) ? d.languagesUr.map(String) : ['اردو', 'انگریزی'],
          availabilityEn: String(d.availabilityEn ?? ''),
          availabilityUr: String(d.availabilityUr ?? ''),
          bioEn: String(d.bioEn ?? ''),
          bioUr: String(d.bioUr ?? ''),
          consultationFeePkr: Number(d.consultationFeePkr ?? 1500),
          isActive: Boolean(d.isActive ?? true),
          isVerifiedByAdmin: Boolean(d.isVerifiedByAdmin ?? true),
          isDemo: Boolean(d.isDemo ?? false),
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    }
  );
}

export function subscribeDoctorAppointments(
  doctorUid: string,
  onData: (records: AppointmentRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'appointments';
  const q = query(collection(db, 'appointments'), where('doctorUid', '==', doctorUid));

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((docSnap) =>
        mapAppointmentDoc(docSnap.id, docSnap.data(), String(docSnap.data().patientId ?? ''), false)
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeConsultationsForUser(
  uid: string,
  includeDoctorRole: boolean,
  onData: (records: Record<string, ConsultationSessionRecord>) => void
): Unsubscribe {
  let asPatient: ConsultationSessionRecord[] = [];
  let asDoctor: ConsultationSessionRecord[] = [];

  const emitMerged = () => {
    const map: Record<string, ConsultationSessionRecord> = {};
    for (const s of asPatient) map[s.appointmentId] = s;
    for (const s of asDoctor) map[s.appointmentId] = s;
    onData(map);
  };

  const patientQ = query(collection(db, 'consultations'), where('patientId', '==', uid));
  const unsubPatient = onSnapshot(
    patientQ,
    (snap) => {
      asPatient = snap.docs.map((d) => mapConsultationDoc(d.id, d.data()));
      emitMerged();
    },
    () => {
      // Non-fatal
    }
  );

  let unsubDoctor: Unsubscribe | undefined;
  if (includeDoctorRole) {
    const doctorQ = query(collection(db, 'consultations'), where('doctorUid', '==', uid));
    unsubDoctor = onSnapshot(
      doctorQ,
      (snap) => {
        asDoctor = snap.docs.map((d) => mapConsultationDoc(d.id, d.data()));
        emitMerged();
      },
      () => {
        // Non-fatal
      }
    );
  }

  return () => {
    unsubPatient();
    unsubDoctor?.();
  };
}

export function subscribeConsultationSession(
  appointmentId: string,
  onData: (session: ConsultationSessionRecord | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `consultations/${appointmentId}`;
  return onSnapshot(
    doc(db, 'consultations', appointmentId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapConsultationDoc(snap.id, snap.data()));
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (wrapped) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    }
  );
}

export async function authorizeConsultationJoin(
  user: User,
  appointment: AppointmentRecord,
  displayName: string
): Promise<ConsultationAuthorizationResponse> {
  const idToken = await user.getIdToken();
  const response = await fetch('/api/consultations/authorize', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      appointmentId: appointment.id,
      displayName,
    }),
  });

  const body = (await response.json()) as ConsultationAuthorizationResponse;
  if (!response.ok || !body.authorized) {
    throw new Error(body.error || 'Not authorized to enter this consultation room.');
  }
  return body;
}

export async function enterConsultationPresence(params: {
  appointment: AppointmentRecord;
  role: 'patient' | 'doctor';
}): Promise<void> {
  const { appointment, role } = params;
  if (!appointment.doctorUid) {
    throw new Error('Verified doctor account is required to initialize consultation room.');
  }

  const path = `consultations/${appointment.id}`;
  const ref = doc(db, 'consultations', appointment.id);
  const nowMs = Date.now();

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = buildConsultationSessionPayload({
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorUid: appointment.doctorUid,
        consultationRoomId:
          appointment.consultationRoomId || buildConsultationRoomId(appointment.id),
        meetingStatus: role === 'patient' ? 'waiting_for_doctor' : 'waiting_for_patient',
        patientJoined: role === 'patient',
        doctorJoined: role === 'doctor',
      });
      await setDoc(ref, {
        ...payload,
        ...(role === 'patient' ? { patientJoinedAtMs: nowMs } : { doctorJoinedAtMs: nowMs }),
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const existing = mapConsultationDoc(snap.id, snap.data());
    if (existing.meetingStatus === 'ended') {
      throw new Error('This consultation has already been ended by the doctor.');
    }

    const otherJoined = role === 'patient' ? existing.doctorJoined : existing.patientJoined;
    const nextMeetingStatus: MeetingStatus = otherJoined
      ? 'in_progress'
      : role === 'patient'
      ? 'waiting_for_doctor'
      : 'waiting_for_patient';

    if (role === 'patient') {
      await updateDoc(ref, {
        patientJoined: true,
        patientJoinedAtMs: nowMs,
        meetingStatus: nextMeetingStatus,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        doctorJoined: true,
        doctorJoinedAtMs: nowMs,
        meetingStatus: nextMeetingStatus,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('ended by the doctor')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function leaveConsultationPresence(params: {
  appointmentId: string;
  role: 'patient' | 'doctor';
}): Promise<void> {
  const path = `consultations/${params.appointmentId}`;
  const ref = doc(db, 'consultations', params.appointmentId);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const existing = mapConsultationDoc(snap.id, snap.data());
    if (existing.meetingStatus === 'ended') return;

    const otherJoined = params.role === 'patient' ? existing.doctorJoined : existing.patientJoined;
    const nextStatus: MeetingStatus = otherJoined
      ? params.role === 'patient'
        ? 'waiting_for_patient'
        : 'waiting_for_doctor'
      : 'not_started';

    if (params.role === 'patient') {
      await updateDoc(ref, {
        patientJoined: false,
        meetingStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        doctorJoined: false,
        meetingStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Best-effort cleanup on unmount/leave
    void path;
  }
}

export async function endConsultationAndMarkCompleted(params: {
  appointment: AppointmentRecord;
  doctorUid: string;
}): Promise<void> {
  const { appointment, doctorUid } = params;
  const path = `consultations/${appointment.id}`;
  const consultRef = doc(db, 'consultations', appointment.id);
  const apptRef = doc(db, 'appointments', appointment.id);

  try {
    const snap = await getDoc(consultRef);
    const batch = writeBatch(db);
    const nowMs = Date.now();

    if (!snap.exists()) {
      const payload = buildConsultationSessionPayload({
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorUid,
        consultationRoomId:
          appointment.consultationRoomId || buildConsultationRoomId(appointment.id),
        meetingStatus: 'ended',
        patientJoined: false,
        doctorJoined: false,
        endedByUid: doctorUid,
      });
      batch.set(consultRef, {
        ...payload,
        endedAtMs: nowMs,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(consultRef, {
        meetingStatus: 'ended',
        patientJoined: false,
        doctorJoined: false,
        endedAtMs: nowMs,
        endedByUid: doctorUid,
        updatedAt: serverTimestamp(),
      });
    }

    batch.update(apptRef, {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
