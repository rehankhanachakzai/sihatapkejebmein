import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AppointmentRecord,
  CityId,
  DoctorProfile,
  Language,
  PatientProfile,
  SavedDoctorRecord,
} from '../types/healthcare';
import { normalizePakistaniPhone } from '../utils/filtering';
import {
  BLUEPRINT_LIMITS,
  buildAppointmentPayload,
  buildSavedDoctorPayload,
  buildUserProfilePayload,
  clampText,
} from '../utils/patientDashboard';

export function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  return Date.now();
}

export function mapAppointmentDoc(
  id: string,
  d: Record<string, unknown>,
  fallbackUid: string,
  legacySubcollection = false
): AppointmentRecord {
  const status =
    d.status === 'completed' || d.status === 'cancelled' || d.status === 'missed'
      ? d.status
      : 'upcoming';
  return {
    id,
    patientId: String(d.patientId ?? fallbackUid),
    patientName: d.patientName ? String(d.patientName) : undefined,
    patientContact: d.patientContact ? String(d.patientContact) : undefined,
    doctorId: String(d.doctorId ?? ''),
    doctorUid: d.doctorUid ? String(d.doctorUid) : undefined,
    doctorNameEn: String(d.doctorNameEn ?? ''),
    doctorNameUr: String(d.doctorNameUr ?? ''),
    specialtyId: String(d.specialtyId ?? ''),
    city: String(d.city ?? 'quetta'),
    preferredDate: String(d.preferredDate ?? ''),
    preferredSlot: String(d.preferredSlot ?? ''),
    scheduledStartIso: d.scheduledStartIso ? String(d.scheduledStartIso) : undefined,
    scheduledEndIso: d.scheduledEndIso ? String(d.scheduledEndIso) : undefined,
    confirmationStatus: d.confirmationStatus === 'pending' ? 'pending' : 'confirmed',
    consultationRoomId: d.consultationRoomId ? String(d.consultationRoomId) : `room-${id}`,
    consultationFeePkr: Number(d.consultationFeePkr ?? 0),
    status,
    isDemoProfile: Boolean(d.isDemoProfile ?? true),
    notes: String(d.notes ?? ''),
    adminResolutionNote: d.adminResolutionNote ? String(d.adminResolutionNote) : undefined,
    createdAtMs: timestampToMs(d.createdAt),
    updatedAtMs: timestampToMs(d.updatedAt),
    legacySubcollection,
  };
}

export async function ensurePatientProfile(input: {
  uid: string;
  displayName: string;
  email?: string;
  phone?: string;
  preferredCity: CityId;
  preferredLanguage: Language;
}): Promise<PatientProfile> {
  const userPath = `users/${input.uid}`;
  const ref = doc(db, 'users', input.uid);
  const normalizedPhone = input.phone ? normalizePakistaniPhone(input.phone) : '';

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const accountStatus = data.accountStatus === 'deactivated' ? 'deactivated' : 'active';
      const existingPhone = data.phone ? String(data.phone) : '';

      if (!existingPhone && normalizedPhone && accountStatus === 'active') {
        try {
          await updateDoc(ref, {
            phone: normalizedPhone,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-fatal fallback if profile update is rejected
        }
      }

      return {
        uid: String(data.uid ?? input.uid),
        displayName: String(data.displayName ?? input.displayName),
        email: data.email ? String(data.email) : input.email,
        phone: existingPhone || normalizedPhone || undefined,
        preferredCity: String(data.preferredCity ?? 'quetta'),
        preferredLanguage: data.preferredLanguage === 'ur' ? 'ur' : 'en',
        role: data.role === 'doctor' ? 'doctor' : 'patient',
        accountStatus,
        createdAtMs: timestampToMs(data.createdAt),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
    }

    const payload = buildUserProfilePayload({
      ...input,
      phone: normalizedPhone,
    });
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      ...payload,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribePatientProfile(
  uid: string,
  onData: (profile: PatientProfile) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const userPath = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      onData({
        uid: String(data.uid ?? uid),
        displayName: String(data.displayName ?? 'Patient'),
        email: data.email ? String(data.email) : undefined,
        phone: data.phone ? String(data.phone) : undefined,
        preferredCity: String(data.preferredCity ?? 'quetta'),
        preferredLanguage: data.preferredLanguage === 'ur' ? 'ur' : 'en',
        role: data.role === 'doctor' ? 'doctor' : 'patient',
        accountStatus: data.accountStatus === 'deactivated' ? 'deactivated' : 'active',
        createdAtMs: timestampToMs(data.createdAt),
        updatedAtMs: timestampToMs(data.updatedAt),
      });
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.GET, userPath);
        } catch (wrapped) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    }
  );
}

export async function updatePatientProfile(
  uid: string,
  updates: {
    displayName: string;
    phone?: string;
    preferredCity: CityId;
    preferredLanguage: Language;
  }
): Promise<void> {
  const userPath = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const normalizedPhone = updates.phone ? normalizePakistaniPhone(updates.phone) : '';
  const sanitized = buildUserProfilePayload({
    uid,
    ...updates,
    phone: normalizedPhone,
  });

  try {
    await updateDoc(ref, {
      displayName: sanitized.displayName,
      phone: sanitized.phone,
      preferredCity: sanitized.preferredCity,
      preferredLanguage: sanitized.preferredLanguage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export function subscribeAppointments(
  uid: string,
  onData: (records: AppointmentRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  let topLevelRecords: AppointmentRecord[] = [];
  let legacyRecords: AppointmentRecord[] = [];

  const emitMerged = () => {
    const byId = new Map<string, AppointmentRecord>();
    for (const item of legacyRecords) byId.set(item.id, item);
    for (const item of topLevelRecords) byId.set(item.id, item);
    onData(Array.from(byId.values()));
  };

  const topPath = `appointments`;
  const topQ = query(collection(db, 'appointments'), where('patientId', '==', uid));
  const unsubTop = onSnapshot(
    topQ,
    (snapshot) => {
      topLevelRecords = snapshot.docs.map((docSnap) =>
        mapAppointmentDoc(docSnap.id, docSnap.data(), uid, false)
      );
      emitMerged();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, topPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  const legacyPath = `users/${uid}/appointments`;
  const legacyQ = query(collection(db, 'users', uid, 'appointments'), where('patientId', '==', uid));
  const unsubLegacy = onSnapshot(
    legacyQ,
    (snapshot) => {
      legacyRecords = snapshot.docs.map((docSnap) =>
        mapAppointmentDoc(docSnap.id, docSnap.data(), uid, true)
      );
      emitMerged();
    },
    () => {
      // Ignore legacy empty subcollection errors if top-level query succeeded
    }
  );

  return () => {
    unsubTop();
    unsubLegacy();
  };
}

export function subscribeSavedDoctors(
  uid: string,
  onData: (records: SavedDoctorRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/savedDoctors`;
  const q = query(collection(db, 'users', uid, 'savedDoctors'), where('patientId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: SavedDoctorRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          patientId: String(d.patientId ?? uid),
          doctorId: String(d.doctorId ?? docSnap.id),
          doctorNameEn: String(d.doctorNameEn ?? ''),
          doctorNameUr: String(d.doctorNameUr ?? ''),
          specialtyId: String(d.specialtyId ?? ''),
          city: String(d.city ?? 'quetta'),
          consultationFeePkr: Number(d.consultationFeePkr ?? 0),
          savedAtMs: timestampToMs(d.savedAt),
        };
      });
      list.sort((a, b) => b.savedAtMs - a.savedAtMs);
      onData(list);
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

export async function createAppointment(
  uid: string,
  input: {
    patientName?: string;
    patientContact?: string;
    doctor: Pick<
      DoctorProfile,
      'id' | 'nameEn' | 'nameUr' | 'specialtyId' | 'city' | 'consultationFeePkr'
    > & { isDemo?: boolean; ownerUid?: string };
    city: CityId;
    preferredDate: string;
    preferredSlot: string;
    scheduledStartIso?: string;
    scheduledEndIso?: string;
    notes?: string;
  }
): Promise<string> {
  const path = 'appointments';
  const docRef = doc(collection(db, 'appointments'));
  const payload = buildAppointmentPayload({
    appointmentId: docRef.id,
    patientId: uid,
    ...input,
  });

  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (userSnap.exists() && userSnap.data().accountStatus === 'deactivated') {
      throw new Error('This account is deactivated and cannot create new appointments.');
    }
    await setDoc(docRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    if (error instanceof Error && error.message.includes('deactivated')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function transitionAppointmentStatus(
  uid: string,
  appointmentId: string,
  nextStatus: 'completed' | 'cancelled' | 'missed',
  legacySubcollection = false
): Promise<void> {
  const path = legacySubcollection
    ? `users/${uid}/appointments/${appointmentId}`
    : `appointments/${appointmentId}`;
  const ref = legacySubcollection
    ? doc(db, 'users', uid, 'appointments', appointmentId)
    : doc(db, 'appointments', appointmentId);

  try {
    await updateDoc(ref, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function rescheduleAppointmentRecord(
  uid: string,
  appointmentId: string,
  updates: {
    preferredDate: string;
    preferredSlot: string;
    scheduledStartIso?: string;
    scheduledEndIso?: string;
    notes: string;
  },
  legacySubcollection = false
): Promise<void> {
  const path = legacySubcollection
    ? `users/${uid}/appointments/${appointmentId}`
    : `appointments/${appointmentId}`;
  const ref = legacySubcollection
    ? doc(db, 'users', uid, 'appointments', appointmentId)
    : doc(db, 'appointments', appointmentId);

  try {
    await updateDoc(ref, {
      preferredDate: clampText(updates.preferredDate, BLUEPRINT_LIMITS.MAX_DATE_LEN),
      preferredSlot: clampText(updates.preferredSlot, BLUEPRINT_LIMITS.MAX_SLOT_LEN),
      ...(updates.scheduledStartIso
        ? { scheduledStartIso: clampText(updates.scheduledStartIso, 40) }
        : {}),
      ...(updates.scheduledEndIso
        ? { scheduledEndIso: clampText(updates.scheduledEndIso, 40) }
        : {}),
      notes: clampText(updates.notes, BLUEPRINT_LIMITS.MAX_NOTES_LEN),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveDoctorToDashboard(uid: string, doctor: DoctorProfile): Promise<void> {
  const path = `users/${uid}/savedDoctors/${doctor.id}`;
  const ref = doc(db, 'users', uid, 'savedDoctors', doctor.id);
  const payload = buildSavedDoctorPayload(uid, doctor);

  try {
    await setDoc(ref, {
      ...payload,
      savedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSavedDoctorFromDashboard(
  uid: string,
  doctorId: string
): Promise<void> {
  const path = `users/${uid}/savedDoctors/${doctorId}`;
  const ref = doc(db, 'users', uid, 'savedDoctors', doctorId);

  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
