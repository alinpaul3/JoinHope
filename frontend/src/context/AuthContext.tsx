import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  auth,
  getFirebaseErrorMessage,
  isFirebaseConfigured,
} from '../firebase/config';
import { extractApiErrorMessage } from '../services/api';
import {
  fetchCurrentUser,
  registerVolunteerOnBackend,
} from '../services/auth.service';
import type { UserSummary } from '../types';

export interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  user: UserSummary | null;
  loading: boolean;
  authError: string | null;
  isConfigured: boolean;
  registerVolunteer: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<UserSummary>;
  login: (email: string, password: string) => Promise<UserSummary>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshUser: () => Promise<UserSummary | null>;
  clearAuthError: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const syncingRef = useRef<boolean>(false);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<UserSummary | null> => {
    if (!auth?.currentUser) {
      setUser(null);
      return null;
    }

    try {
      await auth.currentUser.reload();
      const token = await auth.currentUser.getIdToken(true);
      const summary = await fetchCurrentUser(token);
      setFirebaseUser(auth.currentUser);
      setUser(summary);
      setAuthError(null);
      return summary;
    } catch (error) {
      const message = extractApiErrorMessage(
        error,
        'Unable to verify your account with the JoinHope server.'
      );
      setAuthError(message);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextFirebaseUser) => {
      // Skip automatic /me fetch while explicit register/login flow is syncing with backend
      if (syncingRef.current) {
        return;
      }

      if (!nextFirebaseUser) {
        setFirebaseUser(null);
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const idToken = await nextFirebaseUser.getIdToken();
        const dbUser = await fetchCurrentUser(idToken);
        setFirebaseUser(nextFirebaseUser);
        setUser(dbUser);
        setAuthError(null);
      } catch (error) {
        setFirebaseUser(nextFirebaseUser);
        setUser(null);
        setAuthError(
          extractApiErrorMessage(
            error,
            'Could not verify your session with the backend server.'
          )
        );
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const registerVolunteer = useCallback(
    async (
      fullName: string,
      email: string,
      password: string
    ): Promise<UserSummary> => {
      if (!auth) {
        throw new Error(
          'Firebase Authentication is not configured. Add VITE_FIREBASE_* variables to frontend/.env.'
        );
      }

      syncingRef.current = true;
      setAuthError(null);

      try {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        const trimmedName = fullName.trim();
        if (trimmedName) {
          await updateProfile(credential.user, { displayName: trimmedName });
        }

        // Send verification email (non-blocking if email service rate-limits briefly)
        try {
          await sendEmailVerification(credential.user);
        } catch {
          // User can resend verification from their dashboard/profile banner
        }

        const idToken = await credential.user.getIdToken(true);
        const dbUser = await registerVolunteerOnBackend(idToken);

        setFirebaseUser(credential.user);
        setUser(dbUser);
        return dbUser;
      } catch (error) {
        // If Firebase succeeded but backend DB registration failed, sign out to avoid inconsistent UI state
        if (auth.currentUser && typeof error === 'object' && error !== null && 'isAxiosError' in error) {
          const message = extractApiErrorMessage(
            error,
            'Your account was created in Firebase, but could not be saved to PostgreSQL. Please try signing in again once the backend is available.'
          );
          await signOut(auth).catch(() => undefined);
          setFirebaseUser(null);
          setUser(null);
          setAuthError(message);
          throw new Error(message);
        }

        const message =
          typeof error === 'object' && error !== null && 'code' in error
            ? getFirebaseErrorMessage(error)
            : extractApiErrorMessage(error, 'Registration failed. Please try again.');
        setAuthError(message);
        throw new Error(message);
      } finally {
        syncingRef.current = false;
        setLoading(false);
      }
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string): Promise<UserSummary> => {
      if (!auth) {
        throw new Error(
          'Firebase Authentication is not configured. Add VITE_FIREBASE_* variables to frontend/.env.'
        );
      }

      syncingRef.current = true;
      setAuthError(null);

      try {
        const credential = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        const idToken = await credential.user.getIdToken(true);
        const dbUser = await fetchCurrentUser(idToken);

        setFirebaseUser(credential.user);
        setUser(dbUser);
        return dbUser;
      } catch (error) {
        if (auth.currentUser && typeof error === 'object' && error !== null && 'isAxiosError' in error) {
          const message = extractApiErrorMessage(
            error,
            'Unable to verify your account with the JoinHope server.'
          );
          await signOut(auth).catch(() => undefined);
          setFirebaseUser(null);
          setUser(null);
          setAuthError(message);
          throw new Error(message);
        }

        const message =
          typeof error === 'object' && error !== null && 'code' in error
            ? getFirebaseErrorMessage(error)
            : extractApiErrorMessage(error, 'Sign in failed. Please try again.');
        setAuthError(message);
        throw new Error(message);
      } finally {
        syncingRef.current = false;
        setLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setFirebaseUser(null);
    setUser(null);
    setAuthError(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!auth) {
      throw new Error(
        'Firebase Authentication is not configured. Add VITE_FIREBASE_* variables to frontend/.env.'
      );
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      throw new Error(getFirebaseErrorMessage(error));
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth?.currentUser) {
      throw new Error('You must be signed in to send a verification email.');
    }

    try {
      await sendEmailVerification(auth.currentUser);
    } catch (error) {
      throw new Error(getFirebaseErrorMessage(error));
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      user,
      loading,
      authError,
      isConfigured: isFirebaseConfigured,
      registerVolunteer,
      login,
      logout,
      resetPassword,
      resendVerificationEmail,
      refreshUser,
      clearAuthError,
    }),
    [
      firebaseUser,
      user,
      loading,
      authError,
      registerVolunteer,
      login,
      logout,
      resetPassword,
      resendVerificationEmail,
      refreshUser,
      clearAuthError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
