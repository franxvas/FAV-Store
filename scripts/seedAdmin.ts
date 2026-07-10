import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json';

if (!existsSync(serviceAccountPath)) {
  console.error(`No existe el service account: ${serviceAccountPath}`);
  console.error('Crea una llave en Firebase Console > Project settings > Service accounts y guardala fuera de git.');
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));

if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL || process.env.VITE_FIREBASE_DATABASE_URL,
  });
}

const auth = getAuth();
const db = getFirestore();

const email = process.env.ADMIN_EMAIL || `admin-${Date.now()}@favtech.local`;
const password = process.env.ADMIN_PASSWORD || randomBytes(14).toString('base64url');
const displayName = process.env.ADMIN_DISPLAY_NAME || 'FAV Tech Admin';

async function main() {
  let userRecord;

  try {
    userRecord = await auth.getUserByEmail(email);
    await auth.updateUser(userRecord.uid, { password, displayName });
  } catch {
    userRecord = await auth.createUser({ email, password, displayName, emailVerified: true });
  }

  await auth.setCustomUserClaims(userRecord.uid, { admin: true, role: 'admin' });
  await db.collection('users').doc(userRecord.uid).set({
    email,
    displayName,
    role: 'admin',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  console.log('Administrador creado/actualizado. Guarda estas credenciales ahora:');
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
  console.log('La contrasena no se guarda en Firestore.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
