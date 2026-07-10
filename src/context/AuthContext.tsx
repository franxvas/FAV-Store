import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { ensureUserProfile, getUserProfile } from '../lib/users';
import type { UserProfile } from '../types/product';
import { useCartStore } from '../store/useCartStore';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  firebaseReady: boolean;
  login: (email: string, password: string) => Promise<UserProfile | null>;
  register: (email: string, password: string, displayName: string) => Promise<UserProfile | null>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (!user) return;
    setProfile(await getUserProfile(user.uid));
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      useCartStore.getState().hydrateGuestCart();
      setLoading(false);
      return;
    }

    return onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);

      try {
        setUser(currentUser);

        if (currentUser) {
          const ensuredProfile = await ensureUserProfile(currentUser, 'user');
          setProfile(ensuredProfile);
          await useCartStore.getState().syncForUser(currentUser.uid, true);
        } else {
          setProfile(null);
          useCartStore.getState().hydrateGuestCart();
        }
      } catch (error) {
        console.error('Error sincronizando autenticacion:', error);
        setProfile(null);
        useCartStore.getState().hydrateGuestCart();
      } finally {
        setLoading(false);
      }
    });
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    profile,
    loading,
    firebaseReady: isFirebaseConfigured,
    login: async (email, password) => {
      if (!auth) throw new Error('Firebase no esta configurado.');
      const credentials = await signInWithEmailAndPassword(auth, email, password);
      const ensuredProfile = await ensureUserProfile(credentials.user, 'user');
      setUser(credentials.user);
      setProfile(ensuredProfile);
      await useCartStore.getState().syncForUser(credentials.user.uid, true);
      return ensuredProfile;
    },
    register: async (email, password, displayName) => {
      if (!auth) throw new Error('Firebase no esta configurado.');
      const credentials = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credentials.user, { displayName });
      const ensuredProfile = await ensureUserProfile(credentials.user, 'user');
      setUser(credentials.user);
      setProfile(ensuredProfile);
      await useCartStore.getState().syncForUser(credentials.user.uid, true);
      return ensuredProfile;
    },
    logout: async () => {
      if (!auth) return;
      useCartStore.getState().resetForLogout();
      await signOut(auth);
      setProfile(null);
    },
    refreshProfile,
  }), [user, profile, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
