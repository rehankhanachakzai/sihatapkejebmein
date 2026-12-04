import {
  AccountStatus,
  AdminOverviewMetrics,
  AdminRecord,
  ApplicationStatus,
  AppointmentRecord,
  CityRecord,
  DirectoryDoctorRecord,
  DoctorApplicationRecord,
  DoctorProfile,
  DocumentAttachmentMeta,
  PageId,
  PatientProfile,
  SpecialtyRecord,
  ValidationResult,
  WebsiteSettingsRecord,
} from '../types/healthcare';
import { isValidEmailAddress, isValidPakistaniPhone, normalizePakistaniPhone } from './filtering';
import { clampFee, clampText, sanitizeId } from './patientDashboard';

export const ADMIN_BLUEPRINT_LIMITS = {
  MAX_FULL_NAME: 120,
  MAX_PHONE: 32,
  MAX_EMAIL: 120,
  MAX_QUALIFICATIONS: 160,
  MAX_UNIVERSITY: 160,
  MIN_GRAD_YEAR: 1950,
  MAX_GRAD_YEAR: 2035,
  MAX_EXPERIENCE: 80,
  MAX_PMDC: 64,
  MAX_DOCS: 5,
  MAX_REJECTION_REASON: 300,
  MAX_BIO: 400,
  MAX_AVAILABILITY: 120,
  MAX_SPECIALTY_FOCUS: 220,
  MAX_SETTING_NAME: 100,
  MAX_TAGLINE: 140,
  MAX_BANNER: 240,
  MAX_RESOLUTION_NOTE: 300,
} as const;

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettingsRecord = {
  id: 'main',
  siteNameEn: 'Sihat Apke Jaib Me',
  siteNameUr: 'صحت آپ کے جیب میں',
  taglineEn: 'Healthcare Within Your Reach',
  taglineUr: 'صحت کی سہولیات آپ کی دسترس میں',
  maintenanceBannerEnabled: false,
  maintenanceBannerEn: '',
  maintenanceBannerUr: '',
  supportPhoneRehan: '03180004417',
  supportPhoneHaider: '03273802949',
};

export const DEFAULT_CITIES: CityRecord[] = [
  {
    id: 'quetta',
    nameEn: 'Quetta',
    nameUr: 'کوئٹہ',
    province: 'Balochistan',
    isActive: true,
  },
  {
    id: 'chaman',
    nameEn: 'Chaman',
    nameUr: 'چمن',
    province: 'Balochistan',
    isActive: true,
  },
];

const ROUTE_TO_PAGE: Record<string, PageId> = {
  '/': 'home',
  '/find-doctor': 'find-doctor',
  '/specialties': 'specialties',
  '/how-it-works': 'how-it-works',
  '/join-doctor': 'join-doctor',
  '/about': 'about',
  '/contact': 'contact',
  '/auth': 'auth',
  '/dashboard': 'dashboard',
  '/doctor/dashboard': 'doctor-dashboard',
  '/consultation': 'consultation',
  '/admin': 'admin-login',
  '/admin/login': 'admin-login',
  '/admin/dashboard': 'admin-dashboard',
};

const PAGE_TO_ROUTE: Record<PageId, string> = {
  home: '/',
  'find-doctor': '/find-doctor',
  specialties: '/specialties',
  'how-it-works': '/how-it-works',
  'join-doctor': '/join-doctor',
  about: '/about',
  contact: '/contact',
  auth: '/auth',
  dashboard: '/dashboard',
  'doctor-dashboard': '/doctor/dashboard',
  consultation: '/consultation',
  'admin-login': '/admin/login',
  'admin-dashboard': '/admin/dashboard',
};

export function pathToPageId(pathname: string): PageId {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return ROUTE_TO_PAGE[normalized] ?? 'home';
}

export function pageIdToPath(page: PageId): string {
  return PAGE_TO_ROUTE[page] ?? '/';
}

export interface FullDoctorApplicationInput {
  fullName: string;
  phone: string;
  email: string;
  cityId: string;
  specialtyId: string;
  qualifications: string;
  university: string;
  graduationYear: number;
  experience: string;
  pmdcNumber: string;
  submittedDocuments: DocumentAttachmentMeta[];
}

export function validateFullDoctorApplication(input: FullDoctorApplicationInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 3) {
    errors.fullName = 'requiredName';
  }
  if (!isValidPakistaniPhone(input.phone)) {
    errors.phone = 'invalidPakistaniPhone';
  }
  if (!isValidEmailAddress(input.email)) {
    errors.email = 'invalidEmail';
  }
  if (!input.cityId.trim()) {
    errors.cityId = 'requiredCity';
  }
  if (!input.specialtyId.trim()) {
    errors.specialtyId = 'requiredSpecialty';
  }
  if (input.qualifications.trim().length < 2) {
    errors.qualifications = 'requiredQualifications';
  }
  if (input.university.trim().length < 2) {
    errors.university = 'requiredUniversity';
  }
  if (
    !Number.isFinite(input.graduationYear) ||
    input.graduationYear < ADMIN_BLUEPRINT_LIMITS.MIN_GRAD_YEAR ||
    input.graduationYear > ADMIN_BLUEPRINT_LIMITS.MAX_GRAD_YEAR
  ) {
    errors.graduationYear = 'invalidGraduationYear';
  }
  if (input.experience.trim().length < 1) {
    errors.experience = 'requiredExperience';
  }
  if (input.pmdcNumber.trim().length < 4) {
    errors.pmdcNumber = 'requiredLicense';
  }
  if (!Array.isArray(input.submittedDocuments) || input.submittedDocuments.length < 1) {
    errors.submittedDocuments = 'requiredDocuments';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function sanitizeDocumentAttachments(
  docs: DocumentAttachmentMeta[]
): DocumentAttachmentMeta[] {
  return docs.slice(0, ADMIN_BLUEPRINT_LIMITS.MAX_DOCS).map((docItem) => ({
    type:
      docItem.type === 'cnic' ||
      docItem.type === 'degree' ||
      docItem.type === 'pmdc' ||
      docItem.type === 'other'
        ? docItem.type
        : 'other',
    fileName: clampText(docItem.fileName || 'credential-document.pdf', 120),
    mimeType: clampText(docItem.mimeType || 'application/pdf', 80),
    sizeBytes:
      Number.isFinite(docItem.sizeBytes) && docItem.sizeBytes >= 0
        ? Math.round(docItem.sizeBytes)
        : 0,
    referenceNote: clampText(docItem.referenceNote || '', 160),
  }));
}

export function buildDoctorApplicationPayload(
  applicantUid: string,
  input: FullDoctorApplicationInput
) {
  const year = Math.min(
    ADMIN_BLUEPRINT_LIMITS.MAX_GRAD_YEAR,
    Math.max(ADMIN_BLUEPRINT_LIMITS.MIN_GRAD_YEAR, Math.round(input.graduationYear || 2020))
  );

  return {
    applicantUid: sanitizeId(applicantUid, 128),
    fullName: clampText(input.fullName, ADMIN_BLUEPRINT_LIMITS.MAX_FULL_NAME),
    phone: clampText(input.phone, ADMIN_BLUEPRINT_LIMITS.MAX_PHONE),
    email: clampText(input.email, ADMIN_BLUEPRINT_LIMITS.MAX_EMAIL),
    cityId: sanitizeId(input.cityId, 64),
    specialtyId: sanitizeId(input.specialtyId, 64),
    qualifications: clampText(input.qualifications, ADMIN_BLUEPRINT_LIMITS.MAX_QUALIFICATIONS),
    university: clampText(input.university, ADMIN_BLUEPRINT_LIMITS.MAX_UNIVERSITY),
    graduationYear: year,
    experience: clampText(input.experience, ADMIN_BLUEPRINT_LIMITS.MAX_EXPERIENCE),
    pmdcNumber: clampText(input.pmdcNumber, ADMIN_BLUEPRINT_LIMITS.MAX_PMDC),
    submittedDocuments: sanitizeDocumentAttachments(input.submittedDocuments),
    status: 'PENDING' as const,
    credentialsReviewed: false,
    rejectionReason: '',
    reviewedBy: '',
    reviewedAtIso: '',
    publishedDoctorId: '',
  };
}

export function canApproveApplication(
  application: Pick<DoctorApplicationRecord, 'status'>,
  credentialsReviewed: boolean
): { ok: boolean; error?: string } {
  if (!credentialsReviewed) {
    return {
      ok: false,
      error: 'Administrator must confirm PMDC, degree, and CNIC credential review before approving.',
    };
  }
  if (application.status === 'APPROVED') {
    return {
      ok: false,
      error: 'This application has already been approved and published.',
    };
  }
  return { ok: true };
}

export function canRejectApplication(rejectionReason: string): { ok: boolean; error?: string } {
  if (rejectionReason.trim().length < 3) {
    return {
      ok: false,
      error: 'Please enter a rejection reason (at least 3 characters).',
    };
  }
  return { ok: true };
}

export function buildPublishedDoctorId(applicationId: string, pmdcNumber: string): string {
  const cleanApp = sanitizeId(applicationId, 24) || 'app';
  const cleanPmdc = sanitizeId(pmdcNumber.toLowerCase(), 24) || 'pmdc';
  return sanitizeId(`doc-${cleanPmdc}-${cleanApp}`, 64);
}

export function buildApprovedDoctorProfilePayload(
  application: DoctorApplicationRecord,
  publishedDoctorId: string,
  consultationFeePkr: number = 1500
) {
  const safeId = sanitizeId(publishedDoctorId, 64);
  const fullName = clampText(application.fullName, ADMIN_BLUEPRINT_LIMITS.MAX_FULL_NAME);

  return {
    id: safeId,
    applicationId: sanitizeId(application.id, 128),
    ownerUid: sanitizeId(application.applicantUid, 128),
    nameEn: fullName,
    nameUr: fullName,
    specialtyId: sanitizeId(application.specialtyId, 64),
    cityId: sanitizeId(application.cityId, 64),
    qualifications: clampText(
      application.qualifications,
      ADMIN_BLUEPRINT_LIMITS.MAX_QUALIFICATIONS
    ),
    experience: clampText(application.experience, ADMIN_BLUEPRINT_LIMITS.MAX_EXPERIENCE),
    languagesEn: ['Urdu', 'English'],
    languagesUr: ['اردو', 'انگریزی'],
    availabilityEn: 'Mon – Sat · By Appointment',
    availabilityUr: 'پیر تا ہفتہ · بذریعہ اپائنٹمنٹ',
    bioEn: clampText(
      `${application.qualifications} (${application.university}, ${application.graduationYear}). Registered specialist serving patients via Sihat Apke Jaib Me.`,
      ADMIN_BLUEPRINT_LIMITS.MAX_BIO
    ),
    bioUr: clampText(
      `${application.qualifications} (${application.university}، ${application.graduationYear})۔ صحت آپ کے جیب میں پر مستند ماہر معالج۔`,
      ADMIN_BLUEPRINT_LIMITS.MAX_BIO
    ),
    consultationFeePkr: clampFee(consultationFeePkr),
    isActive: true,
    isVerifiedByAdmin: true,
    isDemo: false,
  };
}

export function directoryDocToDoctorProfile(doc: DirectoryDoctorRecord): DoctorProfile {
  return {
    id: doc.id,
    isDemo: doc.isDemo,
    isVerifiedByAdmin: doc.isVerifiedByAdmin,
    isActive: doc.isActive,
    applicationId: doc.applicationId,
    ownerUid: doc.ownerUid,
    demoCode: doc.isDemo ? doc.id.toUpperCase() : 'VERIFIED-PMDC',
    nameEn: doc.nameEn,
    nameUr: doc.nameUr,
    specialtyId: doc.specialtyId,
    city: doc.cityId,
    consultationFeePkr: doc.consultationFeePkr,
    experienceYearsPlaceholder: doc.experience,
    experienceYearsPlaceholderUr: doc.experience,
    qualificationPlaceholder: doc.qualifications,
    languagesEn: doc.languagesEn,
    languagesUr: doc.languagesUr,
    availabilityEn: doc.availabilityEn,
    availabilityUr: doc.availabilityUr,
    bioEn: doc.bioEn,
    bioUr: doc.bioUr,
    avatarVariant: 'male-a',
    isFeatured: true,
  };
}

export function mergeCatalogDoctors(
  firestoreDoctors: DirectoryDoctorRecord[],
  demoDoctors: DoctorProfile[]
): DoctorProfile[] {
  const activeApproved = firestoreDoctors
    .filter((d) => d.isActive)
    .map(directoryDocToDoctorProfile);
  const approvedIds = new Set(activeApproved.map((d) => d.id));
  const remainingDemo = demoDoctors.filter((d) => !approvedIds.has(d.id));
  return [...activeApproved, ...remainingDemo];
}

export function filterAdminApplications(
  applications: DoctorApplicationRecord[],
  statusFilter: ApplicationStatus | 'ALL',
  searchQuery: string
): DoctorApplicationRecord[] {
  const q = searchQuery.trim().toLowerCase();
  return applications.filter((app) => {
    if (statusFilter !== 'ALL' && app.status !== statusFilter) return false;
    if (!q) return true;
    return [app.fullName, app.email, app.phone, app.pmdcNumber, app.specialtyId, app.cityId]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

export function filterAdminDoctors(
  doctors: DirectoryDoctorRecord[],
  searchQuery: string,
  cityFilter: string,
  specialtyFilter: string
): DirectoryDoctorRecord[] {
  const q = searchQuery.trim().toLowerCase();
  return doctors.filter((doc) => {
    if (cityFilter !== 'all' && doc.cityId !== cityFilter) return false;
    if (specialtyFilter !== 'all' && doc.specialtyId !== specialtyFilter) return false;
    if (!q) return true;
    return [doc.nameEn, doc.nameUr, doc.qualifications, doc.specialtyId, doc.cityId]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

function phoneSearchDigits(value: string): string {
  const digits = normalizePakistaniPhone(value).replace(/\D+/g, '');
  if (digits.startsWith('0092') && digits.length >= 13) {
    return `0${digits.slice(4)}`;
  }
  if (digits.startsWith('92') && digits.length >= 12) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function filterAdminPatients(
  patients: PatientProfile[],
  searchQuery: string,
  statusFilter: AccountStatus | 'all'
): PatientProfile[] {
  const q = searchQuery.trim().toLowerCase();
  const qDigits = phoneSearchDigits(searchQuery);
  return patients.filter((p) => {
    const status: AccountStatus = p.accountStatus ?? 'active';
    if (statusFilter !== 'all' && status !== statusFilter) return false;
    if (!q) return true;
    const textMatch = [p.displayName, p.phone ?? '', p.email ?? '', p.uid]
      .join(' ')
      .toLowerCase()
      .includes(q);
    if (textMatch) return true;
    if (qDigits.length >= 3 && p.phone) {
      return phoneSearchDigits(p.phone).includes(qDigits);
    }
    return false;
  });
}

export function canPatientPerformAction(
  profile: Pick<PatientProfile, 'accountStatus'> | null | undefined
): boolean {
  return (profile?.accountStatus ?? 'active') !== 'deactivated';
}

export function resolveAdminAuthorization(input: {
  serverVerified: boolean;
  serverAllowlisted: boolean;
  isBootstrappedOwner: boolean;
  adminRecord: Pick<AdminRecord, 'isActive'> | null;
}): boolean {
  if (!input.serverVerified) return false;
  if (input.isBootstrappedOwner) return true;
  if (input.adminRecord && !input.adminRecord.isActive) return false;
  return Boolean(input.serverAllowlisted || input.adminRecord?.isActive);
}

export function filterAdminAppointments(
  appointments: AppointmentRecord[],
  searchQuery: string,
  statusFilter: 'all' | 'upcoming' | 'completed' | 'cancelled' | 'missed'
): AppointmentRecord[] {
  const q = searchQuery.trim().toLowerCase();
  return appointments.filter((appt) => {
    if (statusFilter !== 'all' && appt.status !== statusFilter) return false;
    if (!q) return true;
    return [
      appt.id,
      appt.consultationRoomId ?? '',
      appt.patientName ?? '',
      appt.patientContact ?? '',
      appt.patientId,
      appt.doctorNameEn,
      appt.doctorNameUr,
      appt.city,
    ]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

export function computeAdminMetrics(input: {
  patients: PatientProfile[];
  applications: DoctorApplicationRecord[];
  doctors: DirectoryDoctorRecord[];
  appointments: AppointmentRecord[];
  specialties: SpecialtyRecord[];
  cities: CityRecord[];
}): AdminOverviewMetrics {
  const activePatients = input.patients.filter(
    (p) => (p.accountStatus ?? 'active') === 'active'
  ).length;
  const pendingApplications = input.applications.filter((a) => a.status === 'PENDING').length;
  const approvedApplications = input.applications.filter((a) => a.status === 'APPROVED').length;
  const rejectedApplications = input.applications.filter((a) => a.status === 'REJECTED').length;
  const activeApprovedDoctors = input.doctors.filter((d) => d.isActive).length;
  const upcomingAppointments = input.appointments.filter((a) => a.status === 'upcoming').length;
  const completedAppointments = input.appointments.filter((a) => a.status === 'completed').length;
  const cancelledAppointments = input.appointments.filter((a) => a.status === 'cancelled').length;
  const missedAppointments = input.appointments.filter((a) => a.status === 'missed').length;

  return {
    totalPatients: input.patients.length,
    activePatients,
    totalApplications: input.applications.length,
    pendingApplications,
    approvedApplications,
    rejectedApplications,
    totalApprovedDoctors: input.doctors.length,
    activeApprovedDoctors,
    totalAppointments: input.appointments.length,
    upcomingAppointments,
    completedAppointments,
    cancelledAppointments,
    missedAppointments,
    activeSpecialties: input.specialties.filter((s) => s.isActive).length,
    activeCities: input.cities.filter((c) => c.isActive).length,
  };
}

export function buildSpecialtyPayload(input: {
  id: string;
  nameEn: string;
  nameUr: string;
  focusEn: string;
  focusUr: string;
  category: 'primary' | 'medical' | 'surgical' | 'mental-sensory';
  isActive: boolean;
}) {
  const id = sanitizeId(input.id.toLowerCase().replace(/\s+/g, '-'), 64);
  return {
    id,
    nameEn: clampText(input.nameEn, 80),
    nameUr: clampText(input.nameUr, 80),
    focusEn: clampText(input.focusEn, ADMIN_BLUEPRINT_LIMITS.MAX_SPECIALTY_FOCUS),
    focusUr: clampText(input.focusUr, ADMIN_BLUEPRINT_LIMITS.MAX_SPECIALTY_FOCUS),
    category: input.category,
    isActive: Boolean(input.isActive),
  };
}

export function buildCityPayload(input: {
  id: string;
  nameEn: string;
  nameUr: string;
  province: string;
  isActive: boolean;
}) {
  const id = sanitizeId(input.id.toLowerCase().replace(/\s+/g, '-'), 64);
  return {
    id,
    nameEn: clampText(input.nameEn, 80),
    nameUr: clampText(input.nameUr, 80),
    province: clampText(input.province || 'Balochistan', 80),
    isActive: Boolean(input.isActive),
  };
}

export function buildWebsiteSettingsPayload(input: WebsiteSettingsRecord) {
  return {
    id: sanitizeId(input.id || 'main', 32) || 'main',
    siteNameEn: clampText(input.siteNameEn, ADMIN_BLUEPRINT_LIMITS.MAX_SETTING_NAME),
    siteNameUr: clampText(input.siteNameUr, ADMIN_BLUEPRINT_LIMITS.MAX_SETTING_NAME),
    taglineEn: clampText(input.taglineEn, ADMIN_BLUEPRINT_LIMITS.MAX_TAGLINE),
    taglineUr: clampText(input.taglineUr, ADMIN_BLUEPRINT_LIMITS.MAX_TAGLINE),
    maintenanceBannerEnabled: Boolean(input.maintenanceBannerEnabled),
    maintenanceBannerEn: clampText(
      input.maintenanceBannerEn ?? '',
      ADMIN_BLUEPRINT_LIMITS.MAX_BANNER
    ),
    maintenanceBannerUr: clampText(
      input.maintenanceBannerUr ?? '',
      ADMIN_BLUEPRINT_LIMITS.MAX_BANNER
    ),
    supportPhoneRehan: clampText(input.supportPhoneRehan || '03180004417', 32),
    supportPhoneHaider: clampText(input.supportPhoneHaider || '03273802949', 32),
  };
}

export function buildAdminRecordPayload(input: {
  uid: string;
  email: string;
  displayName: string;
  grantedBy: string;
  isActive?: boolean;
}): Omit<AdminRecord, 'createdAtMs'> {
  return {
    uid: sanitizeId(input.uid, 128),
    email: clampText(input.email.toLowerCase(), 120),
    displayName: clampText(input.displayName || 'Administrator', 100),
    role: 'admin',
    grantedBy: sanitizeId(input.grantedBy, 128),
    isActive: input.isActive ?? true,
  };
}
