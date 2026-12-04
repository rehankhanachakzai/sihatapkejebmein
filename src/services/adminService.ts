import { User } from 'firebase/auth';
import {
  addDoc,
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
  AccountStatus,
  AdminRecord,
  AppointmentRecord,
  AppointmentStatus,
  CityRecord,
  DirectoryDoctorRecord,
  DoctorApplicationRecord,
  DocumentAttachmentMeta,
  PatientProfile,
  SpecialtyItem,
  SpecialtyRecord,
  UserRole,
  WebsiteSettingsRecord,
} from '../types/healthcare';
import {
  ADMIN_BLUEPRINT_LIMITS,
  buildAdminRecordPayload,
  buildApprovedDoctorProfilePayload,
  buildCityPayload,
  buildDoctorApplicationPayload,
  buildPublishedDoctorId,
  buildSpecialtyPayload,
  buildWebsiteSettingsPayload,
  canApproveApplication,
  canRejectApplication,
  DEFAULT_CITIES,
  DEFAULT_WEBSITE_SETTINGS,
  FullDoctorApplicationInput,
  resolveAdminAuthorization,
} from '../utils/adminSystem';
import { clampFee, clampText, sanitizeId } from '../utils/patientDashboard';
import { mapAppointmentDoc, timestampToMs } from './patientService';

export interface AdminSessionVerification {
  isAuthorizedAdmin: boolean;
  serverVerified: boolean;
  serverAllowlisted: boolean;
  adminRecord: AdminRecord | null;
  verifiedEmail: string;
  error?: string;
}

function mapDoctorApplication(
  id: string,
  d: Record<string, unknown>
): DoctorApplicationRecord {
  const docsRaw = Array.isArray(d.submittedDocuments) ? d.submittedDocuments : [];
  const submittedDocuments: DocumentAttachmentMeta[] = docsRaw.map((item) => {
    const rec = (item ?? {}) as Record<string, unknown>;
    return {
      type:
        rec.type === 'cnic' || rec.type === 'degree' || rec.type === 'pmdc'
          ? rec.type
          : 'other',
      fileName: String(rec.fileName ?? ''),
      mimeType: String(rec.mimeType ?? ''),
      sizeBytes: Number(rec.sizeBytes ?? 0),
      referenceNote: String(rec.referenceNote ?? ''),
    };
  });

  return {
    id,
    applicantUid: String(d.applicantUid ?? ''),
    fullName: String(d.fullName ?? ''),
    phone: String(d.phone ?? ''),
    email: String(d.email ?? ''),
    cityId: String(d.cityId ?? 'quetta'),
    specialtyId: String(d.specialtyId ?? ''),
    qualifications: String(d.qualifications ?? ''),
    university: String(d.university ?? ''),
    graduationYear: Number(d.graduationYear ?? 2020),
    experience: String(d.experience ?? ''),
    pmdcNumber: String(d.pmdcNumber ?? ''),
    submittedDocuments,
    status:
      d.status === 'APPROVED' || d.status === 'REJECTED' ? d.status : 'PENDING',
    credentialsReviewed: Boolean(d.credentialsReviewed ?? false),
    rejectionReason: String(d.rejectionReason ?? ''),
    reviewedBy: String(d.reviewedBy ?? ''),
    reviewedAtIso: String(d.reviewedAtIso ?? ''),
    publishedDoctorId: String(d.publishedDoctorId ?? ''),
    createdAtMs: timestampToMs(d.createdAt),
    updatedAtMs: timestampToMs(d.updatedAt),
  };
}

function mapDirectoryDoctor(
  id: string,
  d: Record<string, unknown>
): DirectoryDoctorRecord {
  return {
    id: String(d.id ?? id),
    applicationId: String(d.applicationId ?? ''),
    ownerUid: String(d.ownerUid ?? ''),
    nameEn: String(d.nameEn ?? ''),
    nameUr: String(d.nameUr ?? d.nameEn ?? ''),
    specialtyId: String(d.specialtyId ?? ''),
    cityId: String(d.cityId ?? 'quetta'),
    qualifications: String(d.qualifications ?? ''),
    experience: String(d.experience ?? ''),
    languagesEn: Array.isArray(d.languagesEn)
      ? d.languagesEn.map(String)
      : ['Urdu', 'English'],
    languagesUr: Array.isArray(d.languagesUr)
      ? d.languagesUr.map(String)
      : ['اردو', 'انگریزی'],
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
}

export async function verifyAdminSessionWithServer(
  user: User
): Promise<AdminSessionVerification> {
  try {
    const idToken = await user.getIdToken();
    const response = await fetch('/api/admin/verify-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
    });

    const body = (await response.json()) as {
      verified?: boolean;
      email?: string;
      serverAllowlistedAdmin?: boolean;
      isBootstrappedOwner?: boolean;
      error?: string;
    };

    if (!response.ok || !body.verified) {
      return {
        isAuthorizedAdmin: false,
        serverVerified: false,
        serverAllowlisted: false,
        adminRecord: null,
        verifiedEmail: user.email || '',
        error: body.error || 'Server token verification failed.',
      };
    }

    let adminRecord: AdminRecord | null = null;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      if (adminSnap.exists()) {
        const d = adminSnap.data();
        adminRecord = {
          uid: String(d.uid ?? adminSnap.id),
          email: String(d.email ?? ''),
          displayName: String(d.displayName ?? ''),
          role: 'admin',
          grantedBy: String(d.grantedBy ?? ''),
          isActive: Boolean(d.isActive ?? false),
          createdAtMs: timestampToMs(d.createdAt),
        };
      }
    } catch {
      adminRecord = null;
    }

    const serverAllowlisted = Boolean(body.serverAllowlistedAdmin);
    const isBootstrappedOwner = Boolean(body.isBootstrappedOwner);
    const isAuthorizedAdmin = resolveAdminAuthorization({
      serverVerified: true,
      serverAllowlisted,
      isBootstrappedOwner,
      adminRecord,
    });

    if (serverAllowlisted && isAuthorizedAdmin && !adminRecord) {
      try {
        const seedPayload = buildAdminRecordPayload({
          uid: user.uid,
          email: body.email || user.email || '',
          displayName: user.displayName || 'Primary Administrator',
          grantedBy: user.uid,
          isActive: true,
        });
        await setDoc(doc(db, 'admins', user.uid), {
          ...seedPayload,
          createdAt: serverTimestamp(),
        });
        adminRecord = { ...seedPayload, createdAtMs: Date.now() };
      } catch {
        // Non-fatal if already exists or offline
      }
    }

    return {
      isAuthorizedAdmin,
      serverVerified: true,
      serverAllowlisted,
      adminRecord,
      verifiedEmail: body.email || user.email || '',
      error: isAuthorizedAdmin
        ? undefined
        : 'This Google account is not registered or has been revoked in the administrator registry.',
    };
  } catch (err) {
    return {
      isAuthorizedAdmin: false,
      serverVerified: false,
      serverAllowlisted: false,
      adminRecord: null,
      verifiedEmail: user.email || '',
      error: err instanceof Error ? err.message : 'Unable to verify administrator session.',
    };
  }
}

export async function submitDoctorApplication(
  applicantUid: string,
  input: FullDoctorApplicationInput
): Promise<string> {
  const path = 'doctorApplications';
  const payload = buildDoctorApplicationPayload(applicantUid, input);

  try {
    const userSnap = await getDoc(doc(db, 'users', applicantUid));
    if (userSnap.exists() && userSnap.data().accountStatus === 'deactivated') {
      throw new Error('This account is deactivated and cannot submit doctor applications.');
    }
    const docRef = await addDoc(collection(db, 'doctorApplications'), {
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

export function subscribeMyDoctorApplications(
  applicantUid: string,
  onData: (records: DoctorApplicationRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'doctorApplications';
  const q = query(
    collection(db, 'doctorApplications'),
    where('applicantUid', '==', applicantUid)
  );

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => mapDoctorApplication(d.id, d.data()));
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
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

export function subscribePublicApprovedDoctors(
  onData: (records: DirectoryDoctorRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'doctors';
  const q = query(collection(db, 'doctors'), where('isActive', '==', true));

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => mapDirectoryDoctor(d.id, d.data()));
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      } else {
        console.warn('Public doctors listener error:', path, error);
      }
    }
  );
}

export function subscribeSpecialties(
  onData: (records: SpecialtyRecord[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'specialties'),
    (snap) => {
      const items: SpecialtyRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const cat =
          d.category === 'primary' ||
          d.category === 'medical' ||
          d.category === 'surgical' ||
          d.category === 'mental-sensory'
            ? d.category
            : 'medical';
        return {
          id: String(d.id ?? docSnap.id),
          nameEn: String(d.nameEn ?? ''),
          nameUr: String(d.nameUr ?? ''),
          focusEn: String(d.focusEn ?? ''),
          focusUr: String(d.focusUr ?? ''),
          category: cat,
          isActive: Boolean(d.isActive ?? true),
          updatedAtMs: timestampToMs(d.updatedAt),
        };
      });
      onData(items);
    },
    () => {
      // Fall back silently to built-in specialties if unseeded
    }
  );
}

export function subscribeCities(onData: (records: CityRecord[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'cities'),
    (snap) => {
      const items: CityRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id ?? docSnap.id),
          nameEn: String(d.nameEn ?? ''),
          nameUr: String(d.nameUr ?? ''),
          province: String(d.province ?? 'Balochistan'),
          isActive: Boolean(d.isActive ?? true),
          updatedAtMs: timestampToMs(d.updatedAt),
        };
      });
      onData(items);
    },
    () => {
      // Fall back silently to default cities if unseeded
    }
  );
}

export function subscribeWebsiteSettings(
  onData: (settings: WebsiteSettingsRecord) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'siteSettings', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_WEBSITE_SETTINGS);
        return;
      }
      const d = snap.data();
      onData({
        id: String(d.id ?? 'main'),
        siteNameEn: String(d.siteNameEn ?? DEFAULT_WEBSITE_SETTINGS.siteNameEn),
        siteNameUr: String(d.siteNameUr ?? DEFAULT_WEBSITE_SETTINGS.siteNameUr),
        taglineEn: String(d.taglineEn ?? DEFAULT_WEBSITE_SETTINGS.taglineEn),
        taglineUr: String(d.taglineUr ?? DEFAULT_WEBSITE_SETTINGS.taglineUr),
        maintenanceBannerEnabled: Boolean(d.maintenanceBannerEnabled ?? false),
        maintenanceBannerEn: String(d.maintenanceBannerEn ?? ''),
        maintenanceBannerUr: String(d.maintenanceBannerUr ?? ''),
        supportPhoneRehan: String(
          d.supportPhoneRehan ?? DEFAULT_WEBSITE_SETTINGS.supportPhoneRehan
        ),
        supportPhoneHaider: String(
          d.supportPhoneHaider ?? DEFAULT_WEBSITE_SETTINGS.supportPhoneHaider
        ),
        updatedAtMs: timestampToMs(d.updatedAt),
      });
    },
    () => {
      onData(DEFAULT_WEBSITE_SETTINGS);
    }
  );
}

// ---------- ADMIN-ONLY REALTIME SUBSCRIPTIONS ----------

export function subscribeAllDoctorApplications(
  onData: (records: DoctorApplicationRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'doctorApplications';
  return onSnapshot(
    collection(db, 'doctorApplications'),
    (snap) => {
      const items = snap.docs.map((d) => mapDoctorApplication(d.id, d.data()));
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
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

export function subscribeAllDoctorsAdmin(
  onData: (records: DirectoryDoctorRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'doctors';
  return onSnapshot(
    collection(db, 'doctors'),
    (snap) => {
      const items = snap.docs.map((d) => mapDirectoryDoctor(d.id, d.data()));
      items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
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

export function subscribeAllPatientsAdmin(
  onData: (records: PatientProfile[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'users';
  return onSnapshot(
    collection(db, 'users'),
    (snap) => {
      const items: PatientProfile[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: String(d.uid ?? docSnap.id),
          displayName: String(d.displayName ?? 'Patient'),
          email: d.email ? String(d.email) : undefined,
          phone: d.phone ? String(d.phone) : undefined,
          preferredCity: String(d.preferredCity ?? 'quetta'),
          preferredLanguage: d.preferredLanguage === 'ur' ? 'ur' : 'en',
          role: d.role === 'doctor' ? 'doctor' : 'patient',
          accountStatus: d.accountStatus === 'deactivated' ? 'deactivated' : 'active',
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        };
      });
      items.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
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

export function subscribeAllAppointmentsAdmin(
  onData: (records: AppointmentRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'appointments';
  return onSnapshot(
    collection(db, 'appointments'),
    (snap) => {
      const items = snap.docs.map((d) =>
        mapAppointmentDoc(d.id, d.data(), String(d.data().patientId ?? ''), false)
      );
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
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

export function subscribeAllAdmins(
  onData: (records: AdminRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'admins';
  return onSnapshot(
    collection(db, 'admins'),
    (snap) => {
      const items: AdminRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: String(d.uid ?? docSnap.id),
          email: String(d.email ?? ''),
          displayName: String(d.displayName ?? ''),
          role: 'admin',
          grantedBy: String(d.grantedBy ?? ''),
          isActive: Boolean(d.isActive ?? false),
          createdAtMs: timestampToMs(d.createdAt),
        };
      });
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

// ---------- ADMIN MUTATIONS ----------

export async function approveDoctorApplication(
  application: DoctorApplicationRecord,
  adminUid: string,
  credentialsReviewed: boolean,
  consultationFeePkr: number = 1500
): Promise<string> {
  const check = canApproveApplication(application, credentialsReviewed);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const publishedDoctorId = buildPublishedDoctorId(application.id, application.pmdcNumber);
  const doctorPayload = buildApprovedDoctorProfilePayload(
    application,
    publishedDoctorId,
    consultationFeePkr
  );

  const batch = writeBatch(db);
  const doctorRef = doc(db, 'doctors', publishedDoctorId);
  const appRef = doc(db, 'doctorApplications', application.id);

  batch.set(doctorRef, {
    ...doctorPayload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(appRef, {
    status: 'APPROVED',
    credentialsReviewed: true,
    rejectionReason: '',
    reviewedBy: sanitizeId(adminUid, 128),
    reviewedAtIso: new Date().toISOString().slice(0, 40),
    publishedDoctorId,
    updatedAt: serverTimestamp(),
  });

  try {
    const applicantUserRef = doc(db, 'users', application.applicantUid);
    const applicantUserSnap = await getDoc(applicantUserRef);
    if (applicantUserSnap.exists()) {
      batch.update(applicantUserRef, {
        role: 'doctor',
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return publishedDoctorId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `doctorApplications/${application.id}`);
  }
}

export async function rejectDoctorApplication(
  applicationId: string,
  adminUid: string,
  rejectionReason: string,
  credentialsReviewed: boolean
): Promise<void> {
  const check = canRejectApplication(rejectionReason);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const path = `doctorApplications/${applicationId}`;
  try {
    await updateDoc(doc(db, 'doctorApplications', applicationId), {
      status: 'REJECTED',
      credentialsReviewed: Boolean(credentialsReviewed),
      rejectionReason: clampText(rejectionReason, ADMIN_BLUEPRINT_LIMITS.MAX_REJECTION_REASON),
      reviewedBy: sanitizeId(adminUid, 128),
      reviewedAtIso: new Date().toISOString().slice(0, 40),
      publishedDoctorId: '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateDoctorByAdmin(
  doctorId: string,
  updates: {
    nameEn: string;
    nameUr: string;
    specialtyId: string;
    cityId: string;
    qualifications: string;
    experience: string;
    availabilityEn: string;
    availabilityUr: string;
    bioEn: string;
    bioUr: string;
    consultationFeePkr: number;
    isActive: boolean;
    isVerifiedByAdmin: boolean;
  }
): Promise<void> {
  const path = `doctors/${doctorId}`;
  try {
    await updateDoc(doc(db, 'doctors', doctorId), {
      nameEn: clampText(updates.nameEn, ADMIN_BLUEPRINT_LIMITS.MAX_FULL_NAME),
      nameUr: clampText(updates.nameUr, ADMIN_BLUEPRINT_LIMITS.MAX_FULL_NAME),
      specialtyId: sanitizeId(updates.specialtyId, 64),
      cityId: sanitizeId(updates.cityId, 64),
      qualifications: clampText(updates.qualifications, ADMIN_BLUEPRINT_LIMITS.MAX_QUALIFICATIONS),
      experience: clampText(updates.experience, ADMIN_BLUEPRINT_LIMITS.MAX_EXPERIENCE),
      availabilityEn: clampText(updates.availabilityEn, ADMIN_BLUEPRINT_LIMITS.MAX_AVAILABILITY),
      availabilityUr: clampText(updates.availabilityUr, ADMIN_BLUEPRINT_LIMITS.MAX_AVAILABILITY),
      bioEn: clampText(updates.bioEn, ADMIN_BLUEPRINT_LIMITS.MAX_BIO),
      bioUr: clampText(updates.bioUr, ADMIN_BLUEPRINT_LIMITS.MAX_BIO),
      consultationFeePkr: clampFee(updates.consultationFeePkr),
      isActive: Boolean(updates.isActive),
      isVerifiedByAdmin: Boolean(updates.isVerifiedByAdmin),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updatePatientAccountByAdmin(
  userId: string,
  updates: {
    accountStatus: AccountStatus;
    role: UserRole;
  }
): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      accountStatus: updates.accountStatus,
      role: updates.role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAppointmentByAdmin(
  appointmentId: string,
  updates: {
    status: AppointmentStatus;
    preferredDate: string;
    preferredSlot: string;
    notes: string;
    adminResolutionNote: string;
  }
): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await updateDoc(doc(db, 'appointments', appointmentId), {
      status: updates.status,
      preferredDate: clampText(updates.preferredDate, 20),
      preferredSlot: clampText(updates.preferredSlot, 80),
      notes: clampText(updates.notes, 240),
      adminResolutionNote: clampText(
        updates.adminResolutionNote,
        ADMIN_BLUEPRINT_LIMITS.MAX_RESOLUTION_NOTE
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertSpecialty(input: {
  id: string;
  nameEn: string;
  nameUr: string;
  focusEn: string;
  focusUr: string;
  category: 'primary' | 'medical' | 'surgical' | 'mental-sensory';
  isActive: boolean;
}): Promise<void> {
  const payload = buildSpecialtyPayload(input);
  const path = `specialties/${payload.id}`;
  try {
    await setDoc(doc(db, 'specialties', payload.id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedDefaultSpecialties(specialties: SpecialtyItem[]): Promise<void> {
  const batch = writeBatch(db);
  for (const spec of specialties) {
    const payload = buildSpecialtyPayload({ ...spec, isActive: true });
    batch.set(doc(db, 'specialties', payload.id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'specialties');
  }
}

export async function upsertCity(input: {
  id: string;
  nameEn: string;
  nameUr: string;
  province: string;
  isActive: boolean;
}): Promise<void> {
  const payload = buildCityPayload(input);
  const path = `cities/${payload.id}`;
  try {
    await setDoc(doc(db, 'cities', payload.id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedDefaultCities(): Promise<void> {
  const batch = writeBatch(db);
  for (const city of DEFAULT_CITIES) {
    const payload = buildCityPayload(city);
    batch.set(doc(db, 'cities', payload.id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cities');
  }
}

export async function saveWebsiteSettings(settings: WebsiteSettingsRecord): Promise<void> {
  const payload = buildWebsiteSettingsPayload(settings);
  const path = `siteSettings/${payload.id}`;
  try {
    await setDoc(doc(db, 'siteSettings', payload.id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function grantAdminAccess(input: {
  uid: string;
  email: string;
  displayName: string;
  grantedBy: string;
}): Promise<void> {
  const payload = buildAdminRecordPayload({ ...input, isActive: true });
  if (!payload.uid || !payload.email) {
    throw new Error('Valid User UID and verified email are required.');
  }
  const path = `admins/${payload.uid}`;
  try {
    await setDoc(doc(db, 'admins', payload.uid), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminStatus(
  adminUid: string,
  displayName: string,
  isActive: boolean
): Promise<void> {
  const path = `admins/${adminUid}`;
  try {
    await updateDoc(doc(db, 'admins', adminUid), {
      displayName: clampText(displayName || 'Administrator', 100),
      isActive: Boolean(isActive),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
