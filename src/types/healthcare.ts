export type Language = 'en' | 'ur';

export type PageId =
  | 'home'
  | 'find-doctor'
  | 'specialties'
  | 'how-it-works'
  | 'join-doctor'
  | 'about'
  | 'contact'
  | 'auth'
  | 'dashboard'
  | 'doctor-dashboard'
  | 'consultation'
  | 'admin-login'
  | 'admin-dashboard';

export type CityId = string;
export type CityFilter = 'all' | CityId;

export type SpecialtyId = string;

export interface SpecialtyItem {
  id: SpecialtyId;
  nameEn: string;
  nameUr: string;
  focusEn: string;
  focusUr: string;
  category: 'primary' | 'medical' | 'surgical' | 'mental-sensory';
}

export interface SpecialtyRecord extends SpecialtyItem {
  isActive: boolean;
  updatedAtMs?: number;
}

export interface CityRecord {
  id: string;
  nameEn: string;
  nameUr: string;
  province: string;
  isActive: boolean;
  updatedAtMs?: number;
}

export interface DoctorProfile {
  id: string;
  isDemo: boolean;
  isVerifiedByAdmin?: boolean;
  isActive?: boolean;
  applicationId?: string;
  ownerUid?: string;
  demoCode: string;
  nameEn: string;
  nameUr: string;
  specialtyId: SpecialtyId;
  city: CityId;
  consultationFeePkr: number;
  experienceYearsPlaceholder: string;
  experienceYearsPlaceholderUr: string;
  qualificationPlaceholder: string;
  languagesEn: string[];
  languagesUr: string[];
  availabilityEn: string;
  availabilityUr: string;
  bioEn: string;
  bioUr: string;
  photoSrc?: string;
  avatarVariant: 'male-a' | 'female-a' | 'male-b' | 'female-b';
  isFeatured: boolean;
}

export interface DirectoryDoctorRecord {
  id: string;
  applicationId: string;
  ownerUid: string;
  nameEn: string;
  nameUr: string;
  specialtyId: string;
  cityId: string;
  qualifications: string;
  experience: string;
  languagesEn: string[];
  languagesUr: string[];
  availabilityEn: string;
  availabilityUr: string;
  bioEn: string;
  bioUr: string;
  consultationFeePkr: number;
  isActive: boolean;
  isVerifiedByAdmin: boolean;
  isDemo: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface DocumentAttachmentMeta {
  type: 'cnic' | 'degree' | 'pmdc' | 'other';
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  referenceNote: string;
}

export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface DoctorApplicationRecord {
  id: string;
  applicantUid: string;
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
  status: ApplicationStatus;
  credentialsReviewed: boolean;
  rejectionReason: string;
  reviewedBy: string;
  reviewedAtIso: string;
  publishedDoctorId: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface DoctorSearchCriteria {
  query: string;
  city: CityFilter;
  specialty: SpecialtyId | 'all';
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled' | 'missed';
export type ConfirmationStatus = 'confirmed' | 'pending';
export type MeetingStatus =
  | 'not_started'
  | 'waiting_for_doctor'
  | 'waiting_for_patient'
  | 'in_progress'
  | 'ended';
export type ConsultationPhase =
  | 'too_early'
  | 'confirmed'
  | 'late_arrival'
  | 'in_progress'
  | 'missed'
  | 'cancelled'
  | 'completed';

export type UserRole = 'patient' | 'doctor';
export type AccountStatus = 'active' | 'deactivated';

export interface PatientProfile {
  uid: string;
  displayName: string;
  email?: string;
  phone?: string;
  preferredCity: CityId;
  preferredLanguage: Language;
  role?: UserRole;
  accountStatus?: AccountStatus;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface AdminRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  grantedBy: string;
  isActive: boolean;
  createdAtMs?: number;
}

export interface AppointmentRecord {
  id: string;
  patientId: string;
  patientName?: string;
  patientContact?: string;
  doctorId: string;
  doctorUid?: string;
  doctorNameEn: string;
  doctorNameUr: string;
  specialtyId: SpecialtyId;
  city: CityId;
  preferredDate: string;
  preferredSlot: string;
  scheduledStartIso?: string;
  scheduledEndIso?: string;
  confirmationStatus?: ConfirmationStatus;
  consultationRoomId?: string;
  consultationFeePkr: number;
  status: AppointmentStatus;
  isDemoProfile: boolean;
  notes: string;
  adminResolutionNote?: string;
  createdAtMs: number;
  updatedAtMs: number;
  legacySubcollection?: boolean;
}

export interface ConsultationSessionRecord {
  appointmentId: string;
  patientId: string;
  doctorUid: string;
  consultationRoomId: string;
  meetingStatus: MeetingStatus;
  patientJoined: boolean;
  doctorJoined: boolean;
  patientJoinedAtMs?: number;
  doctorJoinedAtMs?: number;
  endedAtMs?: number;
  endedByUid?: string;
  recordingEnabled: boolean;
  updatedAtMs: number;
}

export interface ConsultationAuthorizationResponse {
  authorized: boolean;
  domain: string;
  roomName: string;
  jwt: string | null;
  role: 'patient' | 'doctor';
  displayName: string;
  recordingDisabled: boolean;
  securityMode: 'jaas_jwt' | 'server_hmac_room';
  windowStartIso: string;
  windowEndIso: string;
  error?: string;
}

export interface SavedDoctorRecord {
  id: string;
  patientId: string;
  doctorId: string;
  doctorNameEn: string;
  doctorNameUr: string;
  specialtyId: SpecialtyId;
  city: CityId;
  consultationFeePkr: number;
  savedAtMs: number;
}

export interface WebsiteSettingsRecord {
  id: string;
  siteNameEn: string;
  siteNameUr: string;
  taglineEn: string;
  taglineUr: string;
  maintenanceBannerEnabled: boolean;
  maintenanceBannerEn: string;
  maintenanceBannerUr: string;
  supportPhoneRehan: string;
  supportPhoneHaider: string;
  updatedAtMs?: number;
}

export interface AdminOverviewMetrics {
  totalPatients: number;
  activePatients: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  totalApprovedDoctors: number;
  activeApprovedDoctors: number;
  totalAppointments: number;
  upcomingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  missedAppointments: number;
  activeSpecialties: number;
  activeCities: number;
}
