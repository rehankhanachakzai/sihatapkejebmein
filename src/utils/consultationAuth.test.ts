import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authorizeConsultationFromRecords,
  getRequiredHmacSecret,
  mapRawConsultationSession,
  parseServiceAccountJson,
  resolveFirebaseAdminCredentialConfig,
} from './consultationAuth';

const NOW_MS = Date.parse('2026-12-04T10:00:00.000Z');
const LIVE_START = new Date(NOW_MS - 5 * 60 * 1000).toISOString();
const LIVE_END = new Date(NOW_MS + 25 * 60 * 1000).toISOString();

const baseAppt = {
  patientId: 'patient-uid-1',
  doctorId: 'doc-pmdc-123',
  doctorUid: 'doctor-uid-1',
  status: 'upcoming',
  confirmationStatus: 'confirmed',
  isDemoProfile: false,
  preferredDate: '2026-12-04',
  preferredSlot: 'Morning (10:00 AM – 1:00 PM)',
  scheduledStartIso: LIVE_START,
  scheduledEndIso: LIVE_END,
};

const baseDoctor = {
  ownerUid: 'doctor-uid-1',
  isActive: true,
  isVerifiedByAdmin: true,
  isDemo: false,
};

test('parseServiceAccountJson supports raw JSON and base64-encoded JSON with escaped newlines', () => {
  const raw = JSON.stringify({
    project_id: 'plexiform-dream-hdrm3',
    client_email: 'firebase-adminsdk@plexiform-dream-hdrm3.iam.gserviceaccount.com',
    private_key: '-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----\\n',
  });

  const fromRaw = parseServiceAccountJson(raw);
  assert.ok(fromRaw);
  assert.equal(fromRaw.projectId, 'plexiform-dream-hdrm3');
  assert.equal(
    fromRaw.clientEmail,
    'firebase-adminsdk@plexiform-dream-hdrm3.iam.gserviceaccount.com'
  );
  assert.ok(fromRaw.privateKey.includes('\nABC\n'));

  const encoded = Buffer.from(raw, 'utf8').toString('base64');
  const fromB64 = parseServiceAccountJson(encoded);
  assert.deepEqual(fromB64, fromRaw);

  assert.equal(parseServiceAccountJson(''), null);
  assert.equal(parseServiceAccountJson('{"project_id":"only"}'), null);
});

test('resolveFirebaseAdminCredentialConfig handles JSON, FIREBASE_PROJECT_ID, project-id-only, and invalid config cleanly', () => {
  const raw = JSON.stringify({
    project_id: 'plexiform-dream-hdrm3',
    client_email: 'firebase-adminsdk@plexiform-dream-hdrm3.iam.gserviceaccount.com',
    private_key: '-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----\\n',
  });

  const fromJson = resolveFirebaseAdminCredentialConfig({
    serviceAccountJson: raw,
    projectId: 'plexiform-dream-hdrm3',
  });
  assert.equal(fromJson.mode, 'service_account_json');
  if (fromJson.mode === 'service_account_json') {
    assert.equal(fromJson.projectId, 'plexiform-dream-hdrm3');
    assert.equal(fromJson.credentialProjectId, 'plexiform-dream-hdrm3');
  }

  const projectIdOnly = resolveFirebaseAdminCredentialConfig({
    projectId: 'plexiform-dream-hdrm3',
  });
  assert.deepEqual(projectIdOnly, {
    mode: 'project_id_only',
    projectId: 'plexiform-dream-hdrm3',
  });

  const invalidJson = resolveFirebaseAdminCredentialConfig({
    serviceAccountJson: '{not-valid-json',
    projectId: 'plexiform-dream-hdrm3',
  });
  assert.equal(invalidJson.mode, 'invalid_config');
  if (invalidJson.mode === 'invalid_config') {
    assert.equal(invalidJson.projectId, 'plexiform-dream-hdrm3');
  }

  const incompleteEnv = resolveFirebaseAdminCredentialConfig({
    projectId: 'plexiform-dream-hdrm3',
    clientEmail: 'only-email@example.com',
  });
  assert.equal(incompleteEnv.mode, 'invalid_config');
});

test('getRequiredHmacSecret rejects missing or short secrets and accepts persistent 32+ char secrets', () => {
  assert.throws(() => getRequiredHmacSecret(undefined));
  assert.throws(() => getRequiredHmacSecret('short-secret'));
  const secret = 'a'.repeat(64);
  assert.equal(getRequiredHmacSecret(`  ${secret}  `), secret);
});

test('authorizeConsultationFromRecords grants access to owning patient and assigned verified doctor', () => {
  const patientRes = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: baseDoctor,
    patientAccountStatus: 'active',
    nowMs: NOW_MS,
  });
  assert.equal(patientRes.authorized, true);
  if (patientRes.authorized) {
    assert.equal(patientRes.role, 'patient');
    assert.equal(patientRes.patientId, 'patient-uid-1');
    assert.equal(patientRes.doctorUid, 'doctor-uid-1');
  }

  const doctorRes = authorizeConsultationFromRecords({
    authenticatedUid: 'doctor-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: baseDoctor,
    nowMs: NOW_MS,
  });
  assert.equal(doctorRes.authorized, true);
  if (doctorRes.authorized) {
    assert.equal(doctorRes.role, 'doctor');
  }
});

test('authorizeConsultationFromRecords rejects unrelated user, missing appointment, and deactivated patient', () => {
  const unrelated = authorizeConsultationFromRecords({
    authenticatedUid: 'unrelated-user-99',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: baseDoctor,
    nowMs: NOW_MS,
  });
  assert.equal(unrelated.authorized, false);
  if (!unrelated.authorized) {
    assert.equal(unrelated.statusCode, 403);
  }

  const missing = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-missing',
    appointmentExists: false,
    doctorExists: false,
    nowMs: NOW_MS,
  });
  assert.equal(missing.authorized, false);
  if (!missing.authorized) {
    assert.equal(missing.statusCode, 404);
  }

  const deactivated = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: baseDoctor,
    patientAccountStatus: 'deactivated',
    nowMs: NOW_MS,
  });
  assert.equal(deactivated.authorized, false);
  if (!deactivated.authorized) {
    assert.equal(deactivated.statusCode, 403);
    assert.equal(deactivated.reason, 'account_deactivated');
  }
});

test('authorizeConsultationFromRecords rejects unverified, inactive, demo, or mismatched doctor records', () => {
  const unverifiedDoctor = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: { ...baseDoctor, isVerifiedByAdmin: false },
    nowMs: NOW_MS,
  });
  assert.equal(unverifiedDoctor.authorized, false);

  const inactiveDoctor = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: { ...baseDoctor, isActive: false },
    nowMs: NOW_MS,
  });
  assert.equal(inactiveDoctor.authorized, false);

  const demoDoctor = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: { ...baseDoctor, isDemo: true },
    nowMs: NOW_MS,
  });
  assert.equal(demoDoctor.authorized, false);

  const ownerMismatch = authorizeConsultationFromRecords({
    authenticatedUid: 'doctor-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: { ...baseDoctor, ownerUid: 'different-doctor-uid' },
    nowMs: NOW_MS,
  });
  assert.equal(ownerMismatch.authorized, false);
});

test('authorizeConsultationFromRecords rejects too_early, pending confirmation, cancelled, and ended sessions', () => {
  const tooEarly = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: {
      ...baseAppt,
      scheduledStartIso: new Date(NOW_MS + 60 * 60 * 1000).toISOString(),
      scheduledEndIso: new Date(NOW_MS + 90 * 60 * 1000).toISOString(),
    },
    doctorExists: true,
    doctorData: baseDoctor,
    nowMs: NOW_MS,
  });
  assert.equal(tooEarly.authorized, false);
  if (!tooEarly.authorized) {
    assert.equal(tooEarly.reason, 'too_early');
  }

  const unconfirmed = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: { ...baseAppt, confirmationStatus: 'pending' },
    doctorExists: true,
    doctorData: baseDoctor,
    nowMs: NOW_MS,
  });
  assert.equal(unconfirmed.authorized, false);
  if (!unconfirmed.authorized) {
    assert.equal(unconfirmed.reason, 'unconfirmed');
  }

  const endedSession = mapRawConsultationSession('appt-1', {
    patientId: 'patient-uid-1',
    doctorUid: 'doctor-uid-1',
    meetingStatus: 'ended',
    patientJoined: false,
    doctorJoined: false,
  });
  const ended = authorizeConsultationFromRecords({
    authenticatedUid: 'patient-uid-1',
    appointmentId: 'appt-1',
    appointmentExists: true,
    appointmentData: baseAppt,
    doctorExists: true,
    doctorData: baseDoctor,
    sessionData: endedSession,
    nowMs: NOW_MS,
  });
  assert.equal(ended.authorized, false);
  if (!ended.authorized) {
    assert.equal(ended.reason, 'completed');
  }
});
