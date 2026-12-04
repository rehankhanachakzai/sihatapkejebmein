import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { DEMO_DOCTORS } from '../data/doctors';
import { SPECIALTIES } from '../data/specialties';
import { auth, googleProvider } from '../firebase';
import {
  AdminSessionVerification,
  subscribeCities,
  subscribePublicApprovedDoctors,
  subscribeSpecialties,
  subscribeWebsiteSettings,
  verifyAdminSessionWithServer,
} from '../services/adminService';
import {
  endConsultationAndMarkCompleted,
  subscribeConsultationsForUser,
  subscribeDoctorAppointments,
  subscribeDoctorProfilesByOwner,
} from '../services/consultationService';
import {
  createAppointment,
  ensurePatientProfile,
  removeSavedDoctorFromDashboard,
  rescheduleAppointmentRecord,
  saveDoctorToDashboard,
  subscribeAppointments,
  subscribePatientProfile,
  subscribeSavedDoctors,
  transitionAppointmentStatus,
  updatePatientProfile,
} from '../services/patientService';
import {
  AdminRecord,
  AppointmentRecord,
  CityId,
  CityRecord,
  ConsultationSessionRecord,
  DirectoryDoctorRecord,
  DoctorProfile,
  Language,
  PatientProfile,
  SavedDoctorRecord,
  SpecialtyItem,
  WebsiteSettingsRecord,
} from '../types/healthcare';
import {
  canPatientPerformAction,
  DEFAULT_CITIES,
  DEFAULT_WEBSITE_SETTINGS,
  mergeCatalogDoctors,
} from '../utils/adminSystem';
import { isValidPakistaniPhone, normalizePakistaniPhone } from '../utils/filtering';

export interface EmailAuthResult {
  user: User | null;
  error?: string;
  operationNotAllowed?: boolean;
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  dataLoading: boolean;
  firestoreError: string | null;
  patientProfile: PatientProfile | null;
  isAccountDeactivated: boolean;
  appointments: AppointmentRecord[];
  ownedDoctorProfiles: DirectoryDoctorRecord[];
  isDoctor: boolean;
  doctorAppointments: AppointmentRecord[];
  consultationSessions: Record<string, ConsultationSessionRecord>;
  savedDoctors: SavedDoctorRecord[];
  isAdmin: boolean;
  serverVerifiedAdmin: boolean;
  adminCheckLoading: boolean;
  adminVerificationError: string | null;
  adminRecord: AdminRecord | null;
  verifyAdminSession: (targetUser?: User | null) => Promise<AdminSessionVerification | null>;
  catalogDoctors: DoctorProfile[];
  activeSpecialties: SpecialtyItem[];
  activeCities: CityRecord[];
  websiteSettings: WebsiteSettingsRecord;
  signInWithGoogle: () => Promise<User | null>;
  signUpWithEmail: (input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<EmailAuthResult>;
  signInWithEmail: (input: { email: string; password: string }) => Promise<EmailAuthResult>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
  updatePreferredCity: (city: CityId, language: Language) => Promise<void>;
  updatePatientPhone: (phone: string, language: Language) => Promise<void>;
  bookSession: (input: {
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
  }) => Promise<string>;
  completeSession: (appointmentId: string) => Promise<void>;
  cancelSession: (appointmentId: string) => Promise<void>;
  markSessionMissed: (appointmentId: string) => Promise<void>;
  endConsultationSession: (appointment: AppointmentRecord) => Promise<void>;
  rescheduleSession: (
    appointmentId: string,
    updates: {
      preferredDate: string;
      preferredSlot: string;
      scheduledStartIso?: string;
      scheduledEndIso?: string;
      notes: string;
    }
  ) => Promise<void>;
  toggleSaveDoctor: (doctor: DoctorProfile) => Promise<boolean>;
  removeSavedDoctor: (doctorId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseAuthError(
  error: unknown,
  language: Language
): { message: string; operationNotAllowed: boolean } {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  if (code === 'auth/operation-not-allowed') {
    return {
      operationNotAllowed: true,
      message:
        language === 'ur'
          ? 'فائربیس کنسول میں ای میل/پاس ورڈ سائن ان فعال نہیں ہے (auth/operation-not-allowed)۔ براہِ کرم Firebase Console → Authentication → Sign-in method → Email/Password کھول کر Enable اور Save کریں۔'
          : 'Email/Password authentication is not enabled in Firebase Console (auth/operation-not-allowed). Enable it under Firebase Console → Authentication → Sign-in method → Email/Password → Enable → Save.',
    };
  }
  if (code === 'auth/email-already-in-use') {
    return {
      operationNotAllowed: false,
      message:
        language === 'ur'
          ? 'یہ ای میل ایڈریس پہلے سے رجسٹرڈ ہے۔ براہِ کرم سائن ان کریں۔'
          : 'An account with this email address already exists. Please sign in instead.',
    };
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return {
      operationNotAllowed: false,
      message:
        language === 'ur'
          ? 'ای میل یا پاس ورڈ درست نہیں ہے۔ براہِ کرم دوبارہ کوشش کریں۔'
          : 'Invalid email address or password. Please check your credentials and try again.',
    };
  }
  if (code === 'auth/invalid-email') {
    return {
      operationNotAllowed: false,
      message:
        language === 'ur'
          ? 'براہِ کرم درست ای میل ایڈریس درج کریں۔'
          : 'Please enter a valid email address.',
    };
  }
  if (code === 'auth/weak-password') {
    return {
      operationNotAllowed: false,
      message:
        language === 'ur'
          ? 'پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا ضروری ہے۔'
          : 'Password is too weak. Please choose at least 6 characters.',
    };
  }
  if (code === 'auth/user-disabled') {
    return {
      operationNotAllowed: false,
      message:
        language === 'ur'
          ? 'یہ صارف اکاؤنٹ غیر فعال کر دیا گیا ہے۔'
          : 'This Firebase user account has been disabled.',
    };
  }
  if (code === 'auth/too-many-requests') {
    return {
      operationNotAllowed: false,
      message:
        language === 'ur'
          ? 'بہت زیادہ ناکام کوششیں ہو چکی ہیں۔ براہِ کرم کچھ دیر بعد دوبارہ کوشش کریں۔'
          : 'Too many failed sign-in attempts. Please wait a moment and try again.',
    };
  }
  if (code === 'auth/network-request-failed') {
    return {
      operationNotAllowed: false,
      message:
        language === 'ur'
          ? 'انٹرنیٹ کنکشن میں خرابی ہے۔ براہِ کرم نیٹ ورک چیک کر کے دوبارہ کوشش کریں۔'
          : 'Network error while contacting Firebase Authentication. Please check your connection.',
    };
  }
  if (code === 'auth/popup-closed-by-user') {
    return {
      operationNotAllowed: false,
      message:
        language === 'ur'
          ? 'گوگل سائن ان ونڈو مکمل ہونے سے پہلے بند کر دی گئی۔'
          : 'Google Sign-In window was closed before signing in.',
    };
  }

  return {
    operationNotAllowed: false,
    message: error instanceof Error ? error.message : 'Authentication failed. Please try again.',
  };
}

export const FirebaseProvider: React.FC<{
  language: Language;
  children: React.ReactNode;
}> = ({ language, children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [ownedDoctorProfiles, setOwnedDoctorProfiles] = useState<DirectoryDoctorRecord[]>([]);
  const [doctorAppointments, setDoctorAppointments] = useState<AppointmentRecord[]>([]);
  const [consultationSessions, setConsultationSessions] = useState<
    Record<string, ConsultationSessionRecord>
  >({});
  const [savedDoctors, setSavedDoctors] = useState<SavedDoctorRecord[]>([]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [serverVerifiedAdmin, setServerVerifiedAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);
  const [adminVerificationError, setAdminVerificationError] = useState<string | null>(null);
  const [adminRecord, setAdminRecord] = useState<AdminRecord | null>(null);

  const [publicApprovedDoctors, setPublicApprovedDoctors] = useState<DirectoryDoctorRecord[]>([]);
  const [firestoreSpecialties, setFirestoreSpecialties] = useState<SpecialtyItem[] | null>(null);
  const [firestoreCities, setFirestoreCities] = useState<CityRecord[] | null>(null);
  const [websiteSettings, setWebsiteSettings] =
    useState<WebsiteSettingsRecord>(DEFAULT_WEBSITE_SETTINGS);

  const pendingSignupRef = useRef<{
    displayName: string;
    email: string;
    phone: string;
  } | null>(null);

  useEffect(() => {
    const unsubDoctors = subscribePublicApprovedDoctors(setPublicApprovedDoctors);
    const unsubSpecs = subscribeSpecialties((records) => {
      if (records.length > 0) {
        setFirestoreSpecialties(records.filter((s) => s.isActive));
      } else {
        setFirestoreSpecialties(null);
      }
    });
    const unsubCities = subscribeCities((records) => {
      if (records.length > 0) {
        setFirestoreCities(records.filter((c) => c.isActive));
      } else {
        setFirestoreCities(null);
      }
    });
    const unsubSettings = subscribeWebsiteSettings(setWebsiteSettings);

    return () => {
      unsubDoctors();
      unsubSpecs();
      unsubCities();
      unsubSettings();
    };
  }, []);

  const verifyAdminSession = useCallback(
    async (targetUser?: User | null): Promise<AdminSessionVerification | null> => {
      const current = targetUser ?? auth.currentUser;
      if (!current) {
        setIsAdmin(false);
        setServerVerifiedAdmin(false);
        setAdminRecord(null);
        setAdminVerificationError(null);
        return null;
      }

      setAdminCheckLoading(true);
      setAdminVerificationError(null);
      try {
        const result = await verifyAdminSessionWithServer(current);
        setIsAdmin(result.isAuthorizedAdmin);
        setServerVerifiedAdmin(result.serverVerified);
        setAdminRecord(result.adminRecord);
        setAdminVerificationError(result.error ?? null);
        return result;
      } finally {
        setAdminCheckLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setPatientProfile(null);
        setAppointments([]);
        setOwnedDoctorProfiles([]);
        setDoctorAppointments([]);
        setConsultationSessions({});
        setSavedDoctors([]);
        setDataLoading(false);
        setFirestoreError(null);
        setIsAdmin(false);
        setServerVerifiedAdmin(false);
        setAdminRecord(null);
        setAdminVerificationError(null);
        setAdminCheckLoading(false);
      } else {
        void verifyAdminSession(firebaseUser);
      }
    });
    return () => unsub();
  }, [verifyAdminSession]);

  useEffect(() => {
    if (!authReady || !user) return;

    let active = true;
    let unsubProfile: (() => void) | undefined;
    let unsubAppointments: (() => void) | undefined;
    let unsubSaved: (() => void) | undefined;
    let unsubOwnedDoctors: (() => void) | undefined;
    let unsubDoctorAppts: (() => void) | undefined;
    let unsubConsultations: (() => void) | undefined;

    setDataLoading(true);
    setFirestoreError(null);

    const pending =
      pendingSignupRef.current &&
      pendingSignupRef.current.email.toLowerCase() === (user.email || '').toLowerCase()
        ? pendingSignupRef.current
        : null;

    ensurePatientProfile({
      uid: user.uid,
      displayName: pending?.displayName || user.displayName || user.email?.split('@')[0] || 'Patient',
      email: user.email || pending?.email || '',
      phone: pending?.phone || '',
      preferredCity: 'quetta',
      preferredLanguage: language,
    })
      .then((profile) => {
        if (!active) return;
        setPatientProfile(profile);

        unsubProfile = subscribePatientProfile(user.uid, (latestProfile) => {
          if (!active) return;
          setPatientProfile(latestProfile);
        });

        unsubAppointments = subscribeAppointments(
          user.uid,
          (records) => {
            if (!active) return;
            setAppointments(records);
            setDataLoading(false);
          },
          (err) => {
            if (!active) return;
            setFirestoreError(err.message);
            setDataLoading(false);
          }
        );

        unsubSaved = subscribeSavedDoctors(
          user.uid,
          (records) => {
            if (!active) return;
            setSavedDoctors(records);
          },
          (err) => {
            if (!active) return;
            setFirestoreError(err.message);
          }
        );

        unsubOwnedDoctors = subscribeDoctorProfilesByOwner(
          user.uid,
          (docs) => {
            if (!active) return;
            setOwnedDoctorProfiles(docs);
          },
          () => {
            // Non-fatal
          }
        );

        unsubDoctorAppts = subscribeDoctorAppointments(
          user.uid,
          (records) => {
            if (!active) return;
            setDoctorAppointments(records);
          },
          () => {
            // Non-fatal
          }
        );

        unsubConsultations = subscribeConsultationsForUser(user.uid, true, (recordsMap) => {
          if (!active) return;
          setConsultationSessions(recordsMap);
        });
      })
      .catch((err) => {
        if (!active) return;
        setFirestoreError(err instanceof Error ? err.message : String(err));
        setDataLoading(false);
      });

    return () => {
      active = false;
      unsubProfile?.();
      unsubAppointments?.();
      unsubSaved?.();
      unsubOwnedDoctors?.();
      unsubDoctorAppts?.();
      unsubConsultations?.();
    };
  }, [authReady, user]);

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (error) {
      const mapped = mapFirebaseAuthError(error, language);
      setAuthError(mapped.message);
      return null;
    } finally {
      setAuthBusy(false);
    }
  };

  const signUpWithEmail: AuthContextValue['signUpWithEmail'] = async ({
    fullName,
    email,
    phone,
    password,
  }) => {
    setAuthBusy(true);
    setAuthError(null);
    const cleanedName = fullName.trim();
    const cleanedEmail = email.trim();
    const cleanedPhone = normalizePakistaniPhone(phone);

    pendingSignupRef.current = {
      displayName: cleanedName,
      email: cleanedEmail,
      phone: cleanedPhone,
    };

    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanedEmail, password);
      if (cleanedName) {
        try {
          await updateProfile(cred.user, { displayName: cleanedName });
        } catch {
          // Non-fatal; Firestore profile keeps displayName
        }
      }
      const createdProfile = await ensurePatientProfile({
        uid: cred.user.uid,
        displayName: cleanedName || cleanedEmail.split('@')[0] || 'Patient',
        email: cred.user.email || cleanedEmail,
        phone: cleanedPhone,
        preferredCity: 'quetta',
        preferredLanguage: language,
      });
      setPatientProfile(createdProfile);
      pendingSignupRef.current = null;
      return { user: cred.user };
    } catch (error) {
      pendingSignupRef.current = null;
      const mapped = mapFirebaseAuthError(error, language);
      setAuthError(mapped.message);
      return {
        user: null,
        error: mapped.message,
        operationNotAllowed: mapped.operationNotAllowed,
      };
    } finally {
      setAuthBusy(false);
    }
  };

  const signInWithEmail: AuthContextValue['signInWithEmail'] = async ({ email, password }) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      return { user: cred.user };
    } catch (error) {
      const mapped = mapFirebaseAuthError(error, language);
      setAuthError(mapped.message);
      return {
        user: null,
        error: mapped.message,
        operationNotAllowed: mapped.operationNotAllowed,
      };
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutUser = async () => {
    setAuthBusy(true);
    setAuthError(null);
    pendingSignupRef.current = null;
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const updatePreferredCity = async (city: CityId, currentLang: Language) => {
    if (!user || !patientProfile) return;
    if (!canPatientPerformAction(patientProfile)) {
      throw new Error('This account is deactivated and cannot update profile details.');
    }
    await updatePatientProfile(user.uid, {
      displayName: patientProfile.displayName,
      phone: patientProfile.phone,
      preferredCity: city,
      preferredLanguage: currentLang,
    });
    setPatientProfile((prev) =>
      prev ? { ...prev, preferredCity: city, preferredLanguage: currentLang } : prev
    );
  };

  const updatePatientPhone = async (phone: string, currentLang: Language) => {
    if (!user || !patientProfile) return;
    if (!canPatientPerformAction(patientProfile)) {
      throw new Error('This account is deactivated and cannot update profile details.');
    }
    if (!isValidPakistaniPhone(phone)) {
      throw new Error('Please enter a valid Pakistani mobile number (e.g. 03180004417).');
    }
    const normalized = normalizePakistaniPhone(phone);
    await updatePatientProfile(user.uid, {
      displayName: patientProfile.displayName,
      phone: normalized,
      preferredCity: patientProfile.preferredCity,
      preferredLanguage: currentLang,
    });
    setPatientProfile((prev) =>
      prev ? { ...prev, phone: normalized, preferredLanguage: currentLang } : prev
    );
  };

  const bookSession: AuthContextValue['bookSession'] = async (input) => {
    if (!user) throw new Error('Authentication required');
    if (!canPatientPerformAction(patientProfile)) {
      throw new Error('This account is deactivated and cannot create new appointments.');
    }
    return createAppointment(user.uid, {
      ...input,
      patientName: input.patientName || patientProfile?.displayName || user.displayName || 'Patient',
      patientContact: input.patientContact || patientProfile?.phone || user.email || '',
    });
  };

  const completeSession = async (appointmentId: string) => {
    if (!user) return;
    const match = appointments.find((a) => a.id === appointmentId);
    await transitionAppointmentStatus(
      user.uid,
      appointmentId,
      'completed',
      Boolean(match?.legacySubcollection)
    );
  };

  const cancelSession = async (appointmentId: string) => {
    if (!user) return;
    const match = appointments.find((a) => a.id === appointmentId);
    await transitionAppointmentStatus(
      user.uid,
      appointmentId,
      'cancelled',
      Boolean(match?.legacySubcollection)
    );
  };

  const markSessionMissed = async (appointmentId: string) => {
    if (!user) return;
    const match = appointments.find((a) => a.id === appointmentId);
    await transitionAppointmentStatus(
      user.uid,
      appointmentId,
      'missed',
      Boolean(match?.legacySubcollection)
    );
  };

  const endConsultationSession = async (appointment: AppointmentRecord) => {
    if (!user) return;
    await endConsultationAndMarkCompleted({
      appointment,
      doctorUid: user.uid,
    });
  };

  const rescheduleSession = async (
    appointmentId: string,
    updates: {
      preferredDate: string;
      preferredSlot: string;
      scheduledStartIso?: string;
      scheduledEndIso?: string;
      notes: string;
    }
  ) => {
    if (!user) return;
    const match = appointments.find((a) => a.id === appointmentId);
    await rescheduleAppointmentRecord(
      user.uid,
      appointmentId,
      updates,
      Boolean(match?.legacySubcollection)
    );
  };

  const toggleSaveDoctor = async (doctor: DoctorProfile): Promise<boolean> => {
    if (!user) return false;
    const isAlreadySaved = savedDoctors.some((d) => d.doctorId === doctor.id);
    if (isAlreadySaved) {
      await removeSavedDoctorFromDashboard(user.uid, doctor.id);
      return false;
    } else {
      await saveDoctorToDashboard(user.uid, doctor);
      return true;
    }
  };

  const removeSavedDoctor = async (doctorId: string) => {
    if (!user) return;
    await removeSavedDoctorFromDashboard(user.uid, doctorId);
  };

  const catalogDoctors = mergeCatalogDoctors(publicApprovedDoctors, DEMO_DOCTORS);
  const activeSpecialties = firestoreSpecialties ?? SPECIALTIES;
  const activeCities = firestoreCities ?? DEFAULT_CITIES;
  const isAccountDeactivated = !canPatientPerformAction(patientProfile);
  const isDoctor =
    ownedDoctorProfiles.length > 0 ||
    doctorAppointments.length > 0 ||
    patientProfile?.role === 'doctor';

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        authBusy,
        authError,
        dataLoading,
        firestoreError,
        patientProfile,
        isAccountDeactivated,
        appointments,
        ownedDoctorProfiles,
        isDoctor,
        doctorAppointments,
        consultationSessions,
        savedDoctors,
        isAdmin,
        serverVerifiedAdmin,
        adminCheckLoading,
        adminVerificationError,
        adminRecord,
        verifyAdminSession,
        catalogDoctors,
        activeSpecialties,
        activeCities,
        websiteSettings,
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        signOutUser,
        clearAuthError: () => setAuthError(null),
        updatePreferredCity,
        updatePatientPhone,
        bookSession,
        completeSession,
        cancelSession,
        markSessionMissed,
        endConsultationSession,
        rescheduleSession,
        toggleSaveDoctor,
        removeSavedDoctor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within FirebaseProvider');
  }
  return ctx;
}
