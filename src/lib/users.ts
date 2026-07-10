import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, isFirebaseConfigured } from './firebase';
import type { UserProfile, UserRole } from '../types/product';

export async function getUserProfile(uid: string) {
  if (!isFirebaseConfigured || !db) return null;
  const snapshot = await getDoc(doc(db, 'users', uid));
  return snapshot.exists() ? ({ uid, ...snapshot.data() } as UserProfile) : null;
}

export async function ensureUserProfile(user: User, role: UserRole = 'user') {
  if (!isFirebaseConfigured || !db) return null;
  const ref = doc(db, 'users', user.uid);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    await setDoc(ref, {
      email: user.email || '',
      displayName: user.displayName || user.email?.split('@')[0] || 'Usuario',
      role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(ref, {
      email: user.email || '',
      displayName: user.displayName || user.email?.split('@')[0] || 'Usuario',
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }

  return getUserProfile(user.uid);
}

export async function getUsers() {
  if (!isFirebaseConfigured || !db) return [];
  const snapshot = await getDocs(collection(db, 'users'));
  return snapshot.docs.map((item) => ({ uid: item.id, ...item.data() }) as UserProfile);
}

export async function updateUserRole(uid: string, role: UserRole) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase no esta configurado.');
  await updateDoc(doc(db, 'users', uid), { role });
}
