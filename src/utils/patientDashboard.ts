import {
  AppointmentRecord,
  CityId,
  DoctorProfile,
  Language,
  SavedDoctorRecord,
  SpecialtyId,
} from '../types/healthcare';

export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  MAX_ID_LEN: 128,
  MAX_SHORT_ID_LEN: 64,
  MAX_DISPLAY_NAME_LEN: 100,
  MAX_EMAIL_LEN: 120,
  MAX_PHONE_LEN: 32,
  MAX_DOCTOR_NAME_LEN: 120,
  MAX_DATE_LEN: 20,
  MAX_SLOT_LEN: 80,
  MAX_NOTES_LEN: 240,
  MAX_FEE_PKR: 50000,
} as const;

export function sanitizeId(id: string, maxLen: number = BLUEPRINT_LIMITS.MAX_ID_LEN): string {
  const cleaned = id.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned.slice(0, maxLen);
}

export function clampText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampFee(fee: number): number {
  if (!Number.isFinite(fee) || fee < 0) return 0;
  return Math.min(Math.round(fee), BLUEPRINT_LIMITS.MAX_FEE_PKR);
}

export function isValidCity(city: string): city is CityId {
  return city.trim().length >= 1 && BLUEPRINT_LIMITS.ID_PATTERN.test(city.trim());
}

export function isValidLanguage(lang: string): lang is Language {
  return lang === 'en' || lang === 'ur';
}

export function buildUserProfilePayload(input: {
  uid: string;
  displayName: string;
  email?: string;
  phone?: string;
  preferredCity: CityId;
  preferredLanguage: Language;
}) {
  const safeUid = sanitizeId(input.uid, BLUEPRINT_LIMITS.MAX_ID_LEN);
  const safeName = clampText(input.displayName || 'Patient', BLUEPRINT_LIMITS.MAX_DISPLAY_NAME_LEN);
  const safeCity = sanitizeId(input.preferredCity || 'quetta', BLUEPRINT_LIMITS.MAX_SHORT_ID_LEN);
  return {
    uid: safeUid,
    displayName: safeName.length >= 1 ? safeName : 'Patient',
    email: clampText(input.email ?? '', BLUEPRINT_LIMITS.MAX_EMAIL_LEN),
    phone: clampText(input.phone ?? '', BLUEPRINT_LIMITS.MAX_PHONE_LEN),
    preferredCity: safeCity || 'quetta',
    preferredLanguage: isValidLanguage(input.preferredLanguage) ? input.preferredLanguage : 'en',
    role: 'patient' as const,
    accountStatus: 'active' as const,
  };
}

export function buildAppointmentPayload(input: {
  appointmentId?: string;
  patientId: string;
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
}) {
  const safeCity = sanitizeId(input.city || input.doctor.city, BLUEPRINT_LIMITS.MAX_SHORT_ID_LEN);
  const safeRoomId = input.appointmentId
    ? `room-${sanitizeId(input.appointmentId, 110)}`
    : '';
  return {
    patientId: sanitizeId(input.patientId, BLUEPRINT_LIMITS.MAX_ID_LEN),
    patientName: clampText(input.patientName ?? '', BLUEPRINT_LIMITS.MAX_DISPLAY_NAME_LEN),
    patientContact: clampText(input.patientContact ?? '', BLUEPRINT_LIMITS.MAX_EMAIL_LEN),
    doctorId: sanitizeId(input.doctor.id, BLUEPRINT_LIMITS.MAX_SHORT_ID_LEN),
    doctorUid: input.doctor.ownerUid
      ? sanitizeId(input.doctor.ownerUid, BLUEPRINT_LIMITS.MAX_ID_LEN)
      : '',
    doctorNameEn: clampText(input.doctor.nameEn, BLUEPRINT_LIMITS.MAX_DOCTOR_NAME_LEN),
    doctorNameUr: clampText(input.doctor.nameUr, BLUEPRINT_LIMITS.MAX_DOCTOR_NAME_LEN),
    specialtyId: sanitizeId(
      input.doctor.specialtyId,
      BLUEPRINT_LIMITS.MAX_SHORT_ID_LEN
    ) as SpecialtyId,
    city: safeCity || 'quetta',
    preferredDate: clampText(input.preferredDate, BLUEPRINT_LIMITS.MAX_DATE_LEN),
    preferredSlot: clampText(input.preferredSlot, BLUEPRINT_LIMITS.MAX_SLOT_LEN),
    ...(input.scheduledStartIso
      ? { scheduledStartIso: clampText(input.scheduledStartIso, 40) }
      : {}),
    ...(input.scheduledEndIso ? { scheduledEndIso: clampText(input.scheduledEndIso, 40) } : {}),
    confirmationStatus: 'confirmed' as const,
    ...(safeRoomId ? { consultationRoomId: safeRoomId } : {}),
    consultationFeePkr: clampFee(input.doctor.consultationFeePkr),
    status: 'upcoming' as const,
    isDemoProfile: input.doctor.isDemo !== undefined ? Boolean(input.doctor.isDemo) : true,
    notes: clampText(input.notes ?? '', BLUEPRINT_LIMITS.MAX_NOTES_LEN),
    adminResolutionNote: '',
  };
}

export function buildSavedDoctorPayload(patientId: string, doctor: DoctorProfile) {
  const safeCity = sanitizeId(doctor.city, BLUEPRINT_LIMITS.MAX_SHORT_ID_LEN);
  return {
    patientId: sanitizeId(patientId, BLUEPRINT_LIMITS.MAX_ID_LEN),
    doctorId: sanitizeId(doctor.id, BLUEPRINT_LIMITS.MAX_SHORT_ID_LEN),
    doctorNameEn: clampText(doctor.nameEn, BLUEPRINT_LIMITS.MAX_DOCTOR_NAME_LEN),
    doctorNameUr: clampText(doctor.nameUr, BLUEPRINT_LIMITS.MAX_DOCTOR_NAME_LEN),
    specialtyId: sanitizeId(doctor.specialtyId, BLUEPRINT_LIMITS.MAX_SHORT_ID_LEN) as SpecialtyId,
    city: safeCity || 'quetta',
    consultationFeePkr: clampFee(doctor.consultationFeePkr),
  };
}

export function partitionAppointments(appointments: AppointmentRecord[]): {
  upcoming: AppointmentRecord[];
  history: AppointmentRecord[];
} {
  const upcoming: AppointmentRecord[] = [];
  const history: AppointmentRecord[] = [];

  for (const appt of appointments) {
    if (appt.status === 'upcoming') {
      upcoming.push(appt);
    } else {
      history.push(appt);
    }
  }

  upcoming.sort((a, b) => a.preferredDate.localeCompare(b.preferredDate));
  history.sort((a, b) => b.updatedAtMs - a.updatedAtMs);

  return { upcoming, history };
}

export function getDashboardSummary(
  appointments: AppointmentRecord[],
  savedDoctors: SavedDoctorRecord[]
) {
  const { upcoming, history } = partitionAppointments(appointments);
  const completedCount = history.filter((a) => a.status === 'completed').length;
  const cancelledCount = history.filter((a) => a.status === 'cancelled').length;
  const missedCount = history.filter((a) => a.status === 'missed').length;

  return {
    upcomingCount: upcoming.length,
    historyCount: history.length,
    completedCount,
    cancelledCount,
    missedCount,
    savedDoctorsCount: savedDoctors.length,
  };
}

export function getDefaultUpcomingDate(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const year = tomorrow.getUTCFullYear();
  const month = String(tomorrow.getUTCMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
