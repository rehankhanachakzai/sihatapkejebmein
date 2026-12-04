import test from 'node:test';
import assert from 'node:assert/strict';
import { AppointmentRecord, ConsultationSessionRecord } from '../types/healthcare';
import {
  buildConsultationRoomId,
  buildConsultationSessionPayload,
  buildJitsiMeetingOptions,
  canUserAccessAppointment,
  computeSlotUtcBounds,
  evaluateConsultationState,
  JOIN_EARLY_WINDOW_MS,
  LATE_ARRIVAL_THRESHOLD_MS,
  LATE_GRACE_WINDOW_MS,
  SAFE_JITSI_TOOLBAR_BUTTONS,
} from './videoConsultation';

function makeConfirmedAppt(overrides: Partial<AppointmentRecord> = {}): AppointmentRecord {
  const startIso = '2026-12-10T09:00:00.000Z'; // 14:00 PKT
  const endIso = '2026-12-10T09:30:00.000Z'; // 14:30 PKT
  return {
    id: 'appt-real-101',
    patientId: 'patient-uid-1',
    patientName: 'Amina Bibi',
    patientContact: '03180004417',
    doctorId: 'doc-pmdc-9988',
    doctorUid: 'doctor-uid-9',
    doctorNameEn: 'Dr. Tariq Mehmood',
    doctorNameUr: 'ڈاکٹر طارق محمود',
    specialtyId: 'cardiologist',
    city: 'quetta',
    preferredDate: '2026-12-10',
    preferredSlot: 'Afternoon (02:00 PM – 05:00 PM)',
    scheduledStartIso: startIso,
    scheduledEndIso: endIso,
    confirmationStatus: 'confirmed',
    consultationRoomId: 'room-appt-real-101',
    consultationFeePkr: 1500,
    status: 'upcoming',
    isDemoProfile: false,
    notes: '',
    createdAtMs: 1000,
    updatedAtMs: 1000,
    ...overrides,
  };
}

test('buildConsultationRoomId binds deterministically to sanitized appointment ID', () => {
  assert.equal(buildConsultationRoomId('appt_123-xyz!@#'), 'room-appt_123-xyz');
});

test('canUserAccessAppointment strictly isolates patient and assigned doctor', () => {
  const appt = makeConfirmedAppt();
  assert.equal(canUserAccessAppointment(appt, 'patient-uid-1'), true);
  assert.equal(canUserAccessAppointment(appt, 'doctor-uid-9'), true);
  assert.equal(canUserAccessAppointment(appt, 'other-patient-uid-2'), false);
  assert.equal(canUserAccessAppointment(appt, 'other-doctor-uid-8'), false);
  assert.equal(canUserAccessAppointment(appt, null), false);
});

test('evaluateConsultationState enforces time window, late arrivals, missed, cancelled, and completed states', () => {
  const appt = makeConfirmedAppt();
  const startMs = Date.parse(appt.scheduledStartIso!);
  const endMs = Date.parse(appt.scheduledEndIso!);

  // 20 minutes early -> too_early (opens at -15 min)
  const tooEarly = evaluateConsultationState(appt, null, startMs - 20 * 60 * 1000);
  assert.equal(tooEarly.canJoin, false);
  assert.equal(tooEarly.phase, 'too_early');
  assert.equal(tooEarly.reason, 'too_early');
  assert.equal(tooEarly.opensInMs, 5 * 60 * 1000);

  // Exactly 15 minutes early -> confirmed & joinable
  const inWindowEarly = evaluateConsultationState(appt, null, startMs - JOIN_EARLY_WINDOW_MS);
  assert.equal(inWindowEarly.canJoin, true);
  assert.equal(inWindowEarly.phase, 'confirmed');
  assert.equal(inWindowEarly.reason, 'ready');
  assert.equal(inWindowEarly.isLateArrival, false);

  // 12 minutes after scheduled start (past +10m threshold, before end + grace) -> late_arrival still joinable
  const late = evaluateConsultationState(appt, null, startMs + LATE_ARRIVAL_THRESHOLD_MS + 2 * 60 * 1000);
  assert.equal(late.canJoin, true);
  assert.equal(late.phase, 'late_arrival');
  assert.equal(late.isLateArrival, true);
  assert.equal(late.reason, 'late_arrival');

  // After end + grace -> missed
  const pastWindow = evaluateConsultationState(appt, null, endMs + LATE_GRACE_WINDOW_MS + 1000);
  assert.equal(pastWindow.canJoin, false);
  assert.equal(pastWindow.phase, 'missed');
  assert.equal(pastWindow.shouldMarkMissed, true);

  // Cancelled appointment inside window -> cannot join
  const cancelled = evaluateConsultationState(makeConfirmedAppt({ status: 'cancelled' }), null, startMs);
  assert.equal(cancelled.canJoin, false);
  assert.equal(cancelled.phase, 'cancelled');

  // Completed appointment inside window -> cannot join
  const completed = evaluateConsultationState(makeConfirmedAppt({ status: 'completed' }), null, startMs);
  assert.equal(completed.canJoin, false);
  assert.equal(completed.phase, 'completed');

  // Missed appointment inside window -> cannot join
  const missed = evaluateConsultationState(makeConfirmedAppt({ status: 'missed' }), null, startMs);
  assert.equal(missed.canJoin, false);
  assert.equal(missed.phase, 'missed');
});

test('evaluateConsultationState handles waiting screen and live in-progress session state', () => {
  const appt = makeConfirmedAppt();
  const startMs = Date.parse(appt.scheduledStartIso!);

  const waitingDoctorSession: ConsultationSessionRecord = {
    appointmentId: appt.id,
    patientId: appt.patientId,
    doctorUid: appt.doctorUid!,
    consultationRoomId: appt.consultationRoomId!,
    meetingStatus: 'waiting_for_doctor',
    patientJoined: true,
    doctorJoined: false,
    recordingEnabled: false,
    updatedAtMs: startMs,
  };
  const waitingEval = evaluateConsultationState(appt, waitingDoctorSession, startMs);
  assert.equal(waitingEval.canJoin, true);
  assert.equal(waitingEval.meetingStatus, 'waiting_for_doctor');

  const liveSession: ConsultationSessionRecord = {
    ...waitingDoctorSession,
    doctorJoined: true,
    meetingStatus: 'in_progress',
  };
  const liveEval = evaluateConsultationState(appt, liveSession, startMs + 40 * 60 * 1000);
  assert.equal(liveEval.canJoin, true);
  assert.equal(liveEval.phase, 'in_progress');
  assert.equal(liveEval.meetingStatus, 'in_progress');
});

test('evaluateConsultationState blocks demo appointments without a verified doctor account', () => {
  const demoAppt = makeConfirmedAppt({ isDemoProfile: true, doctorUid: '' });
  const startMs = Date.parse(demoAppt.scheduledStartIso!);
  const res = evaluateConsultationState(demoAppt, null, startMs);
  assert.equal(res.canJoin, false);
  assert.equal(res.reason, 'demo_doctor_unavailable');
});

test('computeSlotUtcBounds parses PKT slots and immediate windows deterministically', () => {
  const slotBounds = computeSlotUtcBounds('2026-12-10', 'Evening (06:00 PM – 09:00 PM)');
  assert.equal(slotBounds.scheduledStartIso, '2026-12-10T13:00:00.000Z'); // 18:00 PKT = 13:00 UTC
  assert.equal(slotBounds.scheduledEndIso, '2026-12-10T16:00:00.000Z');

  const fixedNow = Date.parse('2026-12-10T10:00:00.000Z');
  const immediateBounds = computeSlotUtcBounds('2026-12-10', 'Morning', 'immediate', fixedNow);
  assert.equal(immediateBounds.scheduledStartIso, '2026-12-10T10:00:00.000Z');
  assert.equal(immediateBounds.scheduledEndIso, '2026-12-10T10:45:00.000Z');
});

test('buildConsultationSessionPayload and buildJitsiMeetingOptions disable recording by default', () => {
  const docPayload = buildConsultationSessionPayload({
    appointmentId: 'appt-1',
    patientId: 'p-1',
    doctorUid: 'd-1',
    meetingStatus: 'waiting_for_doctor',
    patientJoined: true,
    doctorJoined: false,
  });
  assert.equal(docPayload.recordingEnabled, false);
  assert.equal(docPayload.consultationRoomId, 'room-appt-1');

  const jitsiOpts = buildJitsiMeetingOptions({
    roomName: 'sihat-hmac-abc123',
    jwt: null,
    displayName: 'Dr. Tariq Mehmood',
    language: 'en',
    parentNode: null,
  });
  assert.equal(jitsiOpts.configOverwrite.fileRecordingsEnabled, false);
  assert.equal(jitsiOpts.configOverwrite.liveStreamingEnabled, false);
  assert.equal(jitsiOpts.configOverwrite.localRecording.disable, true);
  assert.equal(jitsiOpts.configOverwrite.prejoinPageEnabled, false);
  assert.equal(SAFE_JITSI_TOOLBAR_BUTTONS.includes('recording' as never), false);
  assert.equal(SAFE_JITSI_TOOLBAR_BUTTONS.includes('livestreaming' as never), false);
});
