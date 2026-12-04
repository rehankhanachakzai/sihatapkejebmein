import 'dotenv/config';
import express, { Express, Router } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { App, cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { Firestore, getFirestore } from 'firebase-admin/firestore';
import firebaseAppletConfig from './firebase-applet-config.json';
import {
  authorizeConsultationFromRecords,
  getRequiredHmacSecret,
  mapRawConsultationSession,
  normalizePrivateKey,
  resolveFirebaseAdminCredentialConfig,
  SERVER_SAFE_ID_REGEX,
  ServerAppointmentDoc,
  ServerDoctorDoc,
} from './src/utils/consultationAuth';

const BOOTSTRAPPED_ADMIN_EMAIL = 'rr08312008@gmail.com';

function getAllowlistedAdminEmails(): Set<string> {
  const set = new Set<string>([BOOTSTRAPPED_ADMIN_EMAIL]);
  const raw = process.env.ADMIN_EMAILS || '';
  for (const part of raw.split(',')) {
    const cleaned = part.trim().toLowerCase();
    if (cleaned) {
      set.add(cleaned);
    }
  }
  return set;
}

const isServerlessRuntime =
  process.env.NETLIFY === 'true' ||
  Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
  Boolean(process.env.LAMBDA_TASK_ROOT);

interface FirebaseAdminRuntime {
  app: App;
  projectId: string;
  hasServiceAccountCredentials: boolean;
  firestoreCredentialError: string | null;
}

function getFirebaseAdminRuntime(): FirebaseAdminRuntime {
  const config = resolveFirebaseAdminCredentialConfig({
    serviceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY,
    fallbackProjectId: firebaseAppletConfig.projectId,
  });

  if (getApps().length > 0) {
    return {
      app: getApp(),
      projectId: config.projectId,
      hasServiceAccountCredentials:
        config.mode === 'service_account_json' || config.mode === 'service_account_env',
      firestoreCredentialError: config.mode === 'invalid_config' ? config.error : null,
    };
  }

  if (config.mode === 'service_account_json' || config.mode === 'service_account_env') {
    try {
      const app = initializeApp({
        projectId: config.projectId,
        credential: cert({
          projectId: config.credentialProjectId,
          clientEmail: config.clientEmail,
          privateKey: config.privateKey,
        }),
      });
      return {
        app,
        projectId: config.projectId,
        hasServiceAccountCredentials: true,
        firestoreCredentialError: null,
      };
    } catch {
      const fallbackApp = initializeApp(
        config.projectId ? { projectId: config.projectId } : undefined
      );
      return {
        app: fallbackApp,
        projectId: config.projectId,
        hasServiceAccountCredentials: false,
        firestoreCredentialError:
          'Firebase service-account credentials could not be initialized. Verify FIREBASE_SERVICE_ACCOUNT_JSON private_key formatting.',
      };
    }
  }

  const app = initializeApp(config.projectId ? { projectId: config.projectId } : undefined);
  return {
    app,
    projectId: config.projectId,
    hasServiceAccountCredentials: false,
    firestoreCredentialError: config.mode === 'invalid_config' ? config.error : null,
  };
}

function getFirebaseFirestore(app: App): Firestore {
  const databaseId = (
    process.env.FIREBASE_DATABASE_ID ||
    firebaseAppletConfig.firestoreDatabaseId ||
    ''
  ).trim();

  if (databaseId && databaseId !== '(default)') {
    return getFirestore(app, databaseId);
  }
  return getFirestore(app);
}

function deriveConsultationRoomSlug(
  appointmentId: string,
  patientId: string,
  doctorUid: string
): string {
  const secretKey = getRequiredHmacSecret(process.env.JITSI_ROOM_HMAC_SECRET);
  const digest = crypto
    .createHmac('sha256', secretKey)
    .update(`${appointmentId}:${patientId}:${doctorUid}`)
    .digest('hex')
    .slice(0, 24);
  return `sihat-consult-${digest}`;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function signJaasJwtIfConfigured(params: {
  roomSlug: string;
  userId: string;
  displayName: string;
  email: string;
  isModerator: boolean;
}): {
  domain: string;
  roomName: string;
  jwt: string | null;
  securityMode: 'jaas_jwt' | 'server_hmac_room';
} {
  const appId = (process.env.JAAS_APP_ID || '').trim();
  const keyId = (process.env.JAAS_KEY_ID || '').trim();
  const rawPrivateKey = (process.env.JAAS_PRIVATE_KEY || '').trim();

  if (appId && keyId && rawPrivateKey) {
    try {
      const normalizedKey = normalizePrivateKey(rawPrivateKey);
      const nowSec = Math.floor(Date.now() / 1000);
      const header = { alg: 'RS256', kid: keyId, typ: 'JWT' };
      const payload = {
        aud: 'jitsi',
        iss: 'chat',
        sub: appId,
        room: params.roomSlug,
        iat: nowSec,
        nbf: nowSec - 10,
        exp: nowSec + 2 * 60 * 60,
        context: {
          user: {
            id: params.userId,
            name: params.displayName,
            email: params.email,
            moderator: params.isModerator ? 'true' : 'false',
          },
          features: {
            recording: 'false',
            livestreaming: 'false',
            transcription: 'false',
            'outbound-call': 'false',
          },
        },
      };
      const encodedHeader = base64UrlEncode(JSON.stringify(header));
      const encodedPayload = base64UrlEncode(JSON.stringify(payload));
      const signingInput = `${encodedHeader}.${encodedPayload}`;
      const signer = crypto.createSign('RSA-SHA256');
      signer.update(signingInput);
      const signature = signer.sign(normalizedKey);
      const jwt = `${signingInput}.${base64UrlEncode(signature)}`;
      return {
        domain: '8x8.vc',
        roomName: `${appId}/${params.roomSlug}`,
        jwt,
        securityMode: 'jaas_jwt',
      };
    } catch {
      // Fall back to HMAC room mode if private key format is invalid
    }
  }

  return {
    domain: (process.env.JITSI_DOMAIN || 'meet.jit.si').trim() || 'meet.jit.si',
    roomName: params.roomSlug,
    jwt: null,
    securityMode: 'server_hmac_room',
  };
}

export function createApiRouter(): Router {
  const router = Router();
  const firebaseRuntime = getFirebaseAdminRuntime();
  const adminAuth = getAuth(firebaseRuntime.app);
  const adminDb = getFirebaseFirestore(firebaseRuntime.app);
  const allowlistedAdminEmails = getAllowlistedAdminEmails();

  router.get('/health', (_req, res) => {
    let jitsiSecretConfigured = false;
    try {
      getRequiredHmacSecret(process.env.JITSI_ROOM_HMAC_SECRET);
      jitsiSecretConfigured = true;
    } catch {
      jitsiSecretConfigured = false;
    }

    res.json({
      ok: true,
      service: 'sihat-apke-jaib-me',
      firebaseProjectId: firebaseRuntime.projectId || null,
      firestoreCredentialsConfigured: firebaseRuntime.hasServiceAccountCredentials,
      jitsiSecretConfigured,
    });
  });

  router.post('/admin/verify-session', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        verified: false,
        error: 'Authorization Bearer token is required.',
      });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({
        verified: false,
        error: 'Empty Bearer token.',
      });
      return;
    }

    try {
      const decoded = await adminAuth.verifyIdToken(token);
      if (decoded.email_verified !== true || !decoded.email) {
        res.status(403).json({
          verified: false,
          error: 'A Google-verified email address is required for administrator access.',
        });
        return;
      }

      const email = decoded.email.toLowerCase();
      const serverAllowlistedAdmin = allowlistedAdminEmails.has(email);
      const isBootstrappedOwner = email === BOOTSTRAPPED_ADMIN_EMAIL;

      res.json({
        verified: true,
        uid: decoded.uid,
        email,
        emailVerified: true,
        serverAllowlistedAdmin,
        isBootstrappedOwner,
      });
    } catch {
      res.status(401).json({
        verified: false,
        error: 'Invalid or expired Firebase authentication token.',
      });
    }
  });

  router.post('/consultations/authorize', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        authorized: false,
        error: 'Authentication Bearer token is required to join a consultation.',
      });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({
        authorized: false,
        error: 'Empty authentication token.',
      });
      return;
    }

    let decoded;
    try {
      decoded = await adminAuth.verifyIdToken(token);
    } catch {
      res.status(401).json({
        authorized: false,
        error: 'Invalid or expired Firebase authentication token.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const appointmentId = String(body.appointmentId ?? '').trim();

    if (!SERVER_SAFE_ID_REGEX.test(appointmentId)) {
      res.status(400).json({
        authorized: false,
        error: 'A valid appointmentId is required.',
      });
      return;
    }

    let roomSecretReady = true;
    try {
      getRequiredHmacSecret(process.env.JITSI_ROOM_HMAC_SECRET);
    } catch {
      roomSecretReady = false;
    }
    if (!roomSecretReady) {
      res.status(500).json({
        authorized: false,
        error:
          'Consultation room secret (JITSI_ROOM_HMAC_SECRET) is not configured on the server.',
      });
      return;
    }

    if (firebaseRuntime.firestoreCredentialError) {
      res.status(503).json({
        authorized: false,
        error: firebaseRuntime.firestoreCredentialError,
      });
      return;
    }

    if (
      isServerlessRuntime &&
      !firebaseRuntime.hasServiceAccountCredentials &&
      !(process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim()
    ) {
      res.status(503).json({
        authorized: false,
        error:
          'Firebase Admin service-account credentials (FIREBASE_SERVICE_ACCOUNT_JSON) are not configured on the server. Firestore appointment and doctor verification cannot run until credentials are provided.',
      });
      return;
    }

    try {
      const apptSnap = await adminDb.collection('appointments').doc(appointmentId).get();
      if (!apptSnap.exists) {
        res.status(404).json({
          authorized: false,
          error: 'Appointment not found.',
        });
        return;
      }

      const apptData = apptSnap.data() as ServerAppointmentDoc;
      const doctorId = String(apptData.doctorId ?? '').trim();
      const patientId = String(apptData.patientId ?? '').trim();

      const [doctorSnap, sessionSnap, patientSnap] = await Promise.all([
        SERVER_SAFE_ID_REGEX.test(doctorId)
          ? adminDb.collection('doctors').doc(doctorId).get()
          : Promise.resolve(null),
        adminDb.collection('consultations').doc(appointmentId).get(),
        decoded.uid === patientId && SERVER_SAFE_ID_REGEX.test(patientId)
          ? adminDb.collection('users').doc(patientId).get()
          : Promise.resolve(null),
      ]);

      const patientAccountStatus =
        patientSnap && patientSnap.exists
          ? String(patientSnap.data()?.accountStatus ?? 'active')
          : 'active';

      const sessionRecord =
        sessionSnap && sessionSnap.exists
          ? mapRawConsultationSession(appointmentId, sessionSnap.data())
          : null;

      const authOutcome = authorizeConsultationFromRecords({
        authenticatedUid: decoded.uid,
        appointmentId,
        appointmentExists: apptSnap.exists,
        appointmentData: apptData,
        doctorExists: Boolean(doctorSnap && doctorSnap.exists),
        doctorData: doctorSnap && doctorSnap.exists ? (doctorSnap.data() as ServerDoctorDoc) : null,
        patientAccountStatus,
        sessionData: sessionRecord,
        nowMs: Date.now(),
      });

      if (!authOutcome.authorized) {
        res.status(authOutcome.statusCode).json({
          authorized: false,
          ...(authOutcome.reason ? { reason: authOutcome.reason } : {}),
          error: authOutcome.error,
        });
        return;
      }

      const displayName = String(
        body.displayName ?? decoded.name ?? decoded.email?.split('@')[0] ?? 'Participant'
      )
        .trim()
        .slice(0, 80);

      const roomSlug = deriveConsultationRoomSlug(
        appointmentId,
        authOutcome.patientId,
        authOutcome.doctorUid
      );
      const jitsiConfig = signJaasJwtIfConfigured({
        roomSlug,
        userId: decoded.uid,
        displayName,
        email: decoded.email || '',
        isModerator: authOutcome.role === 'doctor',
      });

      res.json({
        authorized: true,
        domain: jitsiConfig.domain,
        roomName: jitsiConfig.roomName,
        jwt: jitsiConfig.jwt,
        role: authOutcome.role,
        displayName,
        recordingDisabled: true,
        securityMode: jitsiConfig.securityMode,
        windowStartIso: new Date(authOutcome.evaluation.window.windowOpenMs).toISOString(),
        windowEndIso: new Date(authOutcome.evaluation.window.windowCloseMs).toISOString(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const isPermissionOrCredentialError =
        message.includes('PERMISSION_DENIED') ||
        message.includes('Could not load the default credentials') ||
        message.includes('Unable to detect a Project Id') ||
        message.includes('Error getting access token') ||
        message.includes('metadata.google.internal') ||
        message.includes('UNAUTHENTICATED');

      res.status(isPermissionOrCredentialError ? 503 : 500).json({
        authorized: false,
        error: isPermissionOrCredentialError
          ? 'Server-side Firestore authorization failed due to missing credentials or IAM permissions. Configure FIREBASE_SERVICE_ACCOUNT_JSON on the server.'
          : 'Unable to verify consultation authorization with Firestore.',
      });
    }
  });

  return router;
}

export function createApiApp(options: { mountRootPaths?: boolean } = {}): Express {
  const app = express();
  app.use(express.json());

  const apiRouter = createApiRouter();
  app.use('/api', apiRouter);

  if (options.mountRootPaths) {
    app.use('/.netlify/functions/api', apiRouter);
    app.use('/', apiRouter);
  }

  return app;
}

export async function startLocalServer(): Promise<void> {
  const app = createApiApp({ mountRootPaths: false });
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const viteModuleName = 'vite';
    const viteModule = (await import(viteModuleName)) as typeof import('vite');
    const vite = await viteModule.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Sihat Apke Jaib Me server running on http://0.0.0.0:${port}`);
  });
}

function isDirectEntry(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  const resolved = path.resolve(entry);
  return resolved.endsWith(`${path.sep}server.ts`) || resolved.endsWith(`${path.sep}server.js`);
}

if (!isServerlessRuntime && isDirectEntry()) {
  void startLocalServer();
}
