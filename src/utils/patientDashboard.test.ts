import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_DOCTORS } from '../data/doctors';
import { AppointmentRecord, SavedDoctorRecord } from '../types/healthcare';
import {
  BLUEPRINT_LIMITS,
  buildAppointmentPayload,
  buildSavedDoctorPayload,
  buildUserProfilePayload,
  getDashboardSummary,
  getDefaultUpcomingDate,
  partitionAppointments,
} from './patientDashboard';

test('buildUserProfilePayload enforces blueprint length and enum constraints', () => {
  const payload = buildUserProfilePayload({
    uid: 'user_123-abc!@#',
    displayName: 'A'.repeat(150),
    preferredCity: 'quetta',
    preferredLanguage: 'ur',
  });
  assert.equal(payload.uid, 'user_123-abc');
  assert.equal(payload.displayName.length, BLUEPRINT_LIMITS.MAX_DISPLAY_NAME_LEN);
  assert.equal(payload.preferredCity, 'quetta');
  assert.equal(payload.preferredLanguage, 'ur');
});

test('buildAppointmentPayload clamps notes, enforces upcoming status, and preserves demo flag', () => {
  const doc = DEMO_DOCTORS[0];
  const payload = buildAppointmentPayload({
    patientId: 'patient_01',
    doctor: doc,
    city: 'chaman',
    preferredDate: '2026-12-05',
    preferredSlot: 'Morning (10:00 AM - 01:00 PM)',
    notes: 'N'.repeat(400),
  });
  assert.equal(payload.status, 'upcoming');
  assert.equal(payload.isDemoProfile, true);
  assert.equal(payload.notes.length, BLUEPRINT_LIMITS.MAX_NOTES_LEN);
  assert.equal(payload.city, 'chaman');
  assert.equal(payload.consultationFeePkr, doc.consultationFeePkr);
});

test('buildSavedDoctorPayload matches doctor ID and patient ID constraints', () => {
  const doc = DEMO_DOCTORS[2];
  const payload = buildSavedDoctorPayload('patient_99', doc);
  assert.equal(payload.patientId, 'patient_99');
  assert.equal(payload.doctorId, doc.id);
  assert.equal(payload.city, doc.city);
});

test('partitionAppointments and getDashboardSummary separate upcoming and history accurately', () => {
  const records: AppointmentRecord[] = [
    {
      id: 'a1',
      patientId: 'u1',
      doctorId: 'demo-doc-01',
      doctorNameEn: 'Dr. Arsalan Tariq (Demo Profile)',
      doctorNameUr: 'ڈاکٹر ارسلان طارق (نمائشی پروفائل)',
      specialtyId: 'cardiologist',
      city: 'quetta',
      preferredDate: '2026-12-10',
      preferredSlot: 'Morning',
      consultationFeePkr: 1800,
      status: 'upcoming',
      isDemoProfile: true,
      notes: '',
      createdAtMs: 1000,
      updatedAtMs: 1000,
    },
    {
      id: 'a2',
      patientId: 'u1',
      doctorId: 'demo-doc-02',
      doctorNameEn: 'Dr. Mahnoor Baloch (Demo Profile)',
      doctorNameUr: 'ڈاکٹر ماہ نور بلوچ (نمائشی پروفائل)',
      specialtyId: 'gynecologist',
      city: 'quetta',
      preferredDate: '2026-12-03',
      preferredSlot: 'Evening',
      consultationFeePkr: 1500,
      status: 'upcoming',
      isDemoProfile: true,
      notes: '',
      createdAtMs: 1100,
      updatedAtMs: 1100,
    },
    {
      id: 'a3',
      patientId: 'u1',
      doctorId: 'demo-doc-03',
      doctorNameEn: 'Dr. Bilal Achakzai (Demo Profile)',
      doctorNameUr: 'ڈاکٹر بلال اچکزئی (نمائشی پروفائل)',
      specialtyId: 'general-physician',
      city: 'chaman',
      preferredDate: '2026-11-20',
      preferredSlot: 'Morning',
      consultationFeePkr: 800,
      status: 'completed',
      isDemoProfile: true,
      notes: '',
      createdAtMs: 500,
      updatedAtMs: 900,
    },
    {
      id: 'a4',
      patientId: 'u1',
      doctorId: 'demo-doc-04',
      doctorNameEn: 'Dr. Sana Durrani (Demo Profile)',
      doctorNameUr: 'ڈاکٹر ثناء درانی (نمائشی پروفائل)',
      specialtyId: 'pediatrician',
      city: 'quetta',
      preferredDate: '2026-11-18',
      preferredSlot: 'Afternoon',
      consultationFeePkr: 1200,
      status: 'cancelled',
      isDemoProfile: true,
      notes: '',
      createdAtMs: 400,
      updatedAtMs: 1200,
    },
  ];

  const saved: SavedDoctorRecord[] = [
    {
      id: 'demo-doc-01',
      patientId: 'u1',
      doctorId: 'demo-doc-01',
      doctorNameEn: 'Dr. Arsalan Tariq (Demo Profile)',
      doctorNameUr: 'ڈاکٹر ارسلان طارق (نمائشی پروفائل)',
      specialtyId: 'cardiologist',
      city: 'quetta',
      consultationFeePkr: 1800,
      savedAtMs: 1000,
    },
  ];

  const { upcoming, history } = partitionAppointments(records);
  assert.equal(upcoming.length, 2);
  assert.equal(upcoming[0].id, 'a2'); // earlier date first
  assert.equal(history.length, 2);
  assert.equal(history[0].id, 'a4'); // most recently updated first

  const summary = getDashboardSummary(records, saved);
  assert.equal(summary.upcomingCount, 2);
  assert.equal(summary.historyCount, 2);
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.cancelledCount, 1);
  assert.equal(summary.savedDoctorsCount, 1);
});

test('getDefaultUpcomingDate returns YYYY-MM-DD format', () => {
  assert.match(getDefaultUpcomingDate(), /^\d{4}-\d{2}-\d{2}$/);
});

test('buildAppointmentPayload associates consultationRoomId with appointmentId and summary tracks missedCount', () => {
  const doc = DEMO_DOCTORS[0];
  const payload = buildAppointmentPayload({
    appointmentId: 'appt_xyz_123',
    patientId: 'patient_01',
    doctor: { ...doc, isDemo: false, ownerUid: 'doc_uid_1' },
    city: 'quetta',
    preferredDate: '2026-12-06',
    preferredSlot: 'Morning',
  });
  assert.equal(payload.consultationRoomId, 'room-appt_xyz_123');
  assert.equal(payload.doctorUid, 'doc_uid_1');
  assert.equal(payload.confirmationStatus, 'confirmed');

  const summary = getDashboardSummary(
    [
      {
        id: 'm1',
        patientId: 'u1',
        doctorId: 'd1',
        doctorNameEn: 'Dr. A',
        doctorNameUr: 'ڈاکٹر',
        specialtyId: 'cardiologist',
        city: 'quetta',
        preferredDate: '2026-12-01',
        preferredSlot: 'Morning',
        consultationFeePkr: 1500,
        status: 'missed',
        isDemoProfile: false,
        notes: '',
        createdAtMs: 100,
        updatedAtMs: 200,
      },
    ],
    []
  );
  assert.equal(summary.missedCount, 1);
  assert.equal(summary.historyCount, 1);
  assert.equal(summary.upcomingCount, 0);
});
