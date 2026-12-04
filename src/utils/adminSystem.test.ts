import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_DOCTORS } from '../data/doctors';
import {
  buildAdminRecordPayload,
  buildApprovedDoctorProfilePayload,
  buildCityPayload,
  buildDoctorApplicationPayload,
  buildPublishedDoctorId,
  buildSpecialtyPayload,
  canApproveApplication,
  canPatientPerformAction,
  canRejectApplication,
  computeAdminMetrics,
  filterAdminApplications,
  filterAdminPatients,
  mergeCatalogDoctors,
  pageIdToPath,
  pathToPageId,
  resolveAdminAuthorization,
  validateFullDoctorApplication,
} from './adminSystem';
import { DirectoryDoctorRecord, DoctorApplicationRecord } from '../types/healthcare';

test('pathToPageId and pageIdToPath map admin, doctor, consultation, and public routes cleanly', () => {
  assert.equal(pathToPageId('/admin/login'), 'admin-login');
  assert.equal(pathToPageId('/admin/dashboard/'), 'admin-dashboard');
  assert.equal(pathToPageId('/doctor/dashboard'), 'doctor-dashboard');
  assert.equal(pathToPageId('/consultation'), 'consultation');
  assert.equal(pathToPageId('/find-doctor'), 'find-doctor');
  assert.equal(pageIdToPath('admin-login'), '/admin/login');
  assert.equal(pageIdToPath('admin-dashboard'), '/admin/dashboard');
  assert.equal(pageIdToPath('doctor-dashboard'), '/doctor/dashboard');
  assert.equal(pageIdToPath('consultation'), '/consultation');
  assert.equal(pageIdToPath('home'), '/');
});

test('validateFullDoctorApplication enforces all required medical credentials and documents', () => {
  const invalid = validateFullDoctorApplication({
    fullName: 'Dr',
    phone: '123',
    email: 'not-an-email',
    cityId: '',
    specialtyId: '',
    qualifications: '',
    university: '',
    graduationYear: 1900,
    experience: '',
    pmdcNumber: '12',
    submittedDocuments: [],
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.cityId);
  assert.ok(invalid.errors.specialtyId);
  assert.ok(invalid.errors.qualifications);
  assert.ok(invalid.errors.university);
  assert.ok(invalid.errors.graduationYear);
  assert.ok(invalid.errors.experience);
  assert.ok(invalid.errors.pmdcNumber);
  assert.ok(invalid.errors.submittedDocuments);

  const valid = validateFullDoctorApplication({
    fullName: 'Dr. Ayesha Siddiqui',
    phone: '03180004417',
    email: 'ayesha.demo@example.com',
    cityId: 'quetta',
    specialtyId: 'cardiologist',
    qualifications: 'MBBS, FCPS Cardiology',
    university: 'Bolan Medical College Quetta',
    graduationYear: 2016,
    experience: '8 years',
    pmdcNumber: 'PMDC-88412-B',
    submittedDocuments: [
      {
        type: 'pmdc',
        fileName: 'pmdc-certificate.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 245000,
        referenceNote: 'Uploaded PMDC scan',
      },
    ],
  });
  assert.equal(valid.valid, true);
});

test('buildDoctorApplicationPayload enforces PENDING status and clean audit fields', () => {
  const payload = buildDoctorApplicationPayload('uid_doc_1', {
    fullName: 'Dr. Tariq Mehmood',
    phone: '03273802949',
    email: 'tariq@example.com',
    cityId: 'chaman',
    specialtyId: 'pediatrician',
    qualifications: 'MBBS, DCH',
    university: 'Bolan University of Medical & Health Sciences',
    graduationYear: 2018,
    experience: '6 years',
    pmdcNumber: 'PMC-44910-B',
    submittedDocuments: [
      {
        type: 'cnic',
        fileName: 'cnic.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 120000,
        referenceNote: 'CNIC metadata',
      },
    ],
  });
  assert.equal(payload.status, 'PENDING');
  assert.equal(payload.credentialsReviewed, false);
  assert.equal(payload.publishedDoctorId, '');
  assert.equal(payload.rejectionReason, '');
});

test('canApproveApplication blocks approval without manual credential verification', () => {
  const blocked = canApproveApplication({ status: 'PENDING' }, false);
  assert.equal(blocked.ok, false);

  const allowed = canApproveApplication({ status: 'PENDING' }, true);
  assert.equal(allowed.ok, true);

  const alreadyApproved = canApproveApplication({ status: 'APPROVED' }, true);
  assert.equal(alreadyApproved.ok, false);
});

test('canRejectApplication requires non-trivial rejection reason', () => {
  assert.equal(canRejectApplication('no').ok, false);
  assert.equal(canRejectApplication('Incomplete PMDC certificate scan').ok, true);
});

test('buildApprovedDoctorProfilePayload strips private CNIC/email/phone and creates public profile', () => {
  const app: DoctorApplicationRecord = {
    id: 'app-901',
    applicantUid: 'user-doc-901',
    fullName: 'Dr. Kamran Bazai',
    phone: '03181234567',
    email: 'private-doc@example.com',
    cityId: 'quetta',
    specialtyId: 'neurologist',
    qualifications: 'MBBS, FCPS Neurology',
    university: 'Bolan Medical College',
    graduationYear: 2014,
    experience: '10 years',
    pmdcNumber: 'PMDC-55112-B',
    submittedDocuments: [
      {
        type: 'cnic',
        fileName: 'secret-cnic.png',
        mimeType: 'image/png',
        sizeBytes: 1000,
        referenceNote: '',
      },
    ],
    status: 'PENDING',
    credentialsReviewed: false,
    rejectionReason: '',
    reviewedBy: '',
    reviewedAtIso: '',
    publishedDoctorId: '',
    createdAtMs: 1000,
    updatedAtMs: 1000,
  };

  const docId = buildPublishedDoctorId(app.id, app.pmdcNumber);
  const publicDoc = buildApprovedDoctorProfilePayload(app, docId, 2000);
  assert.equal(publicDoc.id, docId);
  assert.equal(publicDoc.isVerifiedByAdmin, true);
  assert.equal(publicDoc.isDemo, false);
  assert.equal(publicDoc.isActive, true);
  assert.equal(publicDoc.consultationFeePkr, 2000);
  assert.equal('phone' in publicDoc, false);
  assert.equal('email' in publicDoc, false);
  assert.equal('submittedDocuments' in publicDoc, false);
});

test('mergeCatalogDoctors includes active approved doctors and hides inactive ones', () => {
  const approved: DirectoryDoctorRecord[] = [
    {
      id: 'doc-approved-1',
      applicationId: 'app-1',
      ownerUid: 'u1',
      nameEn: 'Dr. Verified Active',
      nameUr: 'ڈاکٹر تصدیق شدہ',
      specialtyId: 'cardiologist',
      cityId: 'quetta',
      qualifications: 'MBBS, FCPS',
      experience: '9 years',
      languagesEn: ['Urdu', 'English'],
      languagesUr: ['اردو', 'انگریزی'],
      availabilityEn: 'Mon - Fri',
      availabilityUr: 'پیر تا جمعہ',
      bioEn: 'Verified doctor',
      bioUr: 'تصدیق شدہ ڈاکٹر',
      consultationFeePkr: 1500,
      isActive: true,
      isVerifiedByAdmin: true,
      isDemo: false,
      createdAtMs: 100,
      updatedAtMs: 100,
    },
    {
      id: 'doc-inactive-2',
      applicationId: 'app-2',
      ownerUid: 'u2',
      nameEn: 'Dr. Inactive',
      nameUr: 'غیر فعال',
      specialtyId: 'urologist',
      cityId: 'chaman',
      qualifications: 'MBBS',
      experience: '4 years',
      languagesEn: ['Pashto'],
      languagesUr: ['پشتو'],
      availabilityEn: 'Mon',
      availabilityUr: 'پیر',
      bioEn: 'Deactivated',
      bioUr: 'غیر فعال',
      consultationFeePkr: 1000,
      isActive: false,
      isVerifiedByAdmin: true,
      isDemo: false,
      createdAtMs: 100,
      updatedAtMs: 100,
    },
  ];

  const merged = mergeCatalogDoctors(approved, DEMO_DOCTORS);
  assert.equal(merged.length, DEMO_DOCTORS.length + 1);
  assert.equal(merged[0].id, 'doc-approved-1');
  assert.equal(merged[0].isDemo, false);
  assert.equal(merged.some((d) => d.id === 'doc-inactive-2'), false);
});

test('filterAdminApplications, filterAdminPatients, computeAdminMetrics, and builders work accurately', () => {
  const apps: DoctorApplicationRecord[] = [
    {
      id: 'a1',
      applicantUid: 'u1',
      fullName: 'Dr. Zeeshan Khan',
      phone: '03181111111',
      email: 'z@example.com',
      cityId: 'quetta',
      specialtyId: 'cardiologist',
      qualifications: 'MBBS',
      university: 'BMC',
      graduationYear: 2019,
      experience: '5 yrs',
      pmdcNumber: 'PMDC-1111',
      submittedDocuments: [],
      status: 'PENDING',
      credentialsReviewed: false,
      rejectionReason: '',
      reviewedBy: '',
      reviewedAtIso: '',
      publishedDoctorId: '',
      createdAtMs: 1,
      updatedAtMs: 1,
    },
    {
      id: 'a2',
      applicantUid: 'u2',
      fullName: 'Dr. Nadia Achakzai',
      phone: '03272222222',
      email: 'n@example.com',
      cityId: 'chaman',
      specialtyId: 'gynecologist',
      qualifications: 'MBBS',
      university: 'BMC',
      graduationYear: 2017,
      experience: '7 yrs',
      pmdcNumber: 'PMDC-2222',
      submittedDocuments: [],
      status: 'REJECTED',
      credentialsReviewed: true,
      rejectionReason: 'Expired certificate',
      reviewedBy: 'admin-1',
      reviewedAtIso: '2026-01-01T00:00:00.000Z',
      publishedDoctorId: '',
      createdAtMs: 2,
      updatedAtMs: 2,
    },
  ];

  assert.equal(filterAdminApplications(apps, 'PENDING', 'zeeshan').length, 1);
  assert.equal(filterAdminApplications(apps, 'REJECTED', '').length, 1);

  const patients = [
    {
      uid: 'p1',
      displayName: 'Asif Ali',
      phone: '03180004417',
      preferredCity: 'quetta',
      preferredLanguage: 'en' as const,
      accountStatus: 'active' as const,
    },
    {
      uid: 'p2',
      displayName: 'Bibi Fatima',
      phone: '03273802949',
      preferredCity: 'chaman',
      preferredLanguage: 'ur' as const,
      accountStatus: 'deactivated' as const,
    },
  ];
  assert.equal(filterAdminPatients(patients, '0318', 'all').length, 1);
  assert.equal(filterAdminPatients(patients, '+92 318 0004417', 'all').length, 1);
  assert.equal(filterAdminPatients(patients, '0327-3802949', 'all').length, 1);
  assert.equal(filterAdminPatients(patients, '', 'deactivated').length, 1);
  assert.equal(canPatientPerformAction(patients[0]), true);
  assert.equal(canPatientPerformAction(patients[1]), false);

  const metrics = computeAdminMetrics({
    patients,
    applications: apps,
    doctors: [],
    appointments: [],
    specialties: [
      {
        id: 'cardiologist',
        nameEn: 'Cardiologist',
        nameUr: 'قلب',
        focusEn: 'Heart',
        focusUr: 'دل',
        category: 'medical',
        isActive: true,
      },
    ],
    cities: [
      {
        id: 'quetta',
        nameEn: 'Quetta',
        nameUr: 'کوئٹہ',
        province: 'Balochistan',
        isActive: true,
      },
    ],
  });
  assert.equal(metrics.totalPatients, 2);
  assert.equal(metrics.activePatients, 1);
  assert.equal(metrics.pendingApplications, 1);
  assert.equal(metrics.rejectedApplications, 1);
  assert.equal(metrics.activeSpecialties, 1);
  assert.equal(metrics.activeCities, 1);

  const spec = buildSpecialtyPayload({
    id: 'Dental Care!',
    nameEn: 'Dental Care',
    nameUr: 'دانتوں کا علاج',
    focusEn: 'Oral care',
    focusUr: 'دانتوں کی صحت',
    category: 'surgical',
    isActive: true,
  });
  assert.equal(spec.id, 'dental-care');

  const city = buildCityPayload({
    id: 'Pishin Hub',
    nameEn: 'Pishin',
    nameUr: 'پشین',
    province: 'Balochistan',
    isActive: true,
  });
  assert.equal(city.id, 'pishin-hub');

  const adminRec = buildAdminRecordPayload({
    uid: 'admin_2',
    email: 'Admin2@Example.com',
    displayName: 'Second Admin',
    grantedBy: 'admin_1',
  });
  assert.equal(adminRec.role, 'admin');
  assert.equal(adminRec.email, 'admin2@example.com');
});

test('resolveAdminAuthorization enforces bootstrapped owner and rejects revoked secondary admins', () => {
  assert.equal(
    resolveAdminAuthorization({
      serverVerified: false,
      serverAllowlisted: true,
      isBootstrappedOwner: true,
      adminRecord: null,
    }),
    false
  );
  assert.equal(
    resolveAdminAuthorization({
      serverVerified: true,
      serverAllowlisted: true,
      isBootstrappedOwner: true,
      adminRecord: { isActive: false },
    }),
    true
  );
  assert.equal(
    resolveAdminAuthorization({
      serverVerified: true,
      serverAllowlisted: true,
      isBootstrappedOwner: false,
      adminRecord: { isActive: false },
    }),
    false
  );
  assert.equal(
    resolveAdminAuthorization({
      serverVerified: true,
      serverAllowlisted: false,
      isBootstrappedOwner: false,
      adminRecord: { isActive: true },
    }),
    true
  );
});
