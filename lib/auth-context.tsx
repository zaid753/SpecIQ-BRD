'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
  type User as FirebaseUser,
} from 'firebase/auth';
import { ref, set, get, onValue } from 'firebase/database';
import { auth, database } from '@/lib/firebase';
import type { User } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (displayName: string, photoURL: string) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getAuthErrorMessage(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/user-not-found':
      return 'No account found with this email. Please sign up first.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled. Please contact support.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed. Please try again.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups for this site.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    default:
      return `An unexpected error occurred (${code}). Please try again.`;
  }
}

async function fetchUserProfile(uid: string): Promise<User | null> {
  try {
    const snapshot = await get(ref(database, `users/${uid}`));
    if (snapshot.exists()) {
      const profile = snapshot.val() as User;
      if (typeof window !== 'undefined') {
        localStorage.setItem(`speclq_user_${uid}`, JSON.stringify(profile));
      }
      return profile;
    }
  } catch (error) {
    console.warn('Firebase fetchUserProfile failed, trying localStorage fallback:', error);
  }

  if (typeof window !== 'undefined') {
    const localUser = localStorage.getItem(`speclq_user_${uid}`);
    if (localUser) {
      return JSON.parse(localUser) as User;
    }
  }
  return null;
}

async function writeUserProfile(profile: User): Promise<void> {
  try {
    await set(ref(database, `users/${profile.uid}`), profile);
  } catch (error) {
    console.warn('Firebase writeUserProfile failed, saving to localStorage:', error);
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(`speclq_user_${profile.uid}`, JSON.stringify(profile));
    window.dispatchEvent(new Event('speclq-db-update'));
  }
}

let localDeviceId = '';
if (typeof window !== 'undefined') {
  localDeviceId = localStorage.getItem('speclq_device_id') || '';
  if (!localDeviceId) {
    localDeviceId = crypto.randomUUID();
    localStorage.setItem('speclq_device_id', localDeviceId);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let activeFbUser: FirebaseUser | null = null;
    let unsubscribeDeviceListener = () => {};
    let unsubscribeProfileListener = () => {};

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      activeFbUser = fbUser;
      
      // Clean up previous listeners if any
      unsubscribeDeviceListener();
      unsubscribeProfileListener();

      if (fbUser) {
        setFirebaseUser(fbUser);

        // 1. Optimistic/fast load from local cache
        let localProfile: User | null = null;
        if (typeof window !== 'undefined') {
          const cached = localStorage.getItem(`speclq_user_${fbUser.uid}`);
          if (cached) {
            try {
              localProfile = JSON.parse(cached) as User;
              setUser(localProfile);
              setIsAdmin(localProfile.role === 'admin');
              setIsLoading(false); // finish loading immediately!
            } catch (e) {
              console.warn('Error parsing cached user profile:', e);
            }
          }
        }

        // 2. Fetch fresh profile and set up session tracking in the background
        const setupSessionAndProfile = async () => {
          try {
            // Write our device ID as the active session
            const deviceRef = ref(database, `users/${fbUser.uid}/currentDeviceId`);
            await set(deviceRef, localDeviceId);

            // Subscribe to device changes
            unsubscribeDeviceListener = onValue(deviceRef, (snapshot) => {
              if (snapshot.exists()) {
                const activeDeviceId = snapshot.val() as string;
                if (activeDeviceId && activeDeviceId !== localDeviceId) {
                  // Device ID changed! Log out!
                  console.warn("Logged out: signed in from another device.");
                  firebaseSignOut(auth).then(() => {
                    setUser(null);
                    setFirebaseUser(null);
                    setIsAdmin(false);
                    if (typeof window !== 'undefined') {
                      localStorage.removeItem(`speclq_user_${fbUser.uid}`);
                    }
                    alert("You have been signed out because your account was logged in from another device.");
                  });
                }
              }
            });

            // Subscribe to real-time profile changes
            const profileRef = ref(database, `users/${fbUser.uid}`);
            unsubscribeProfileListener = onValue(profileRef, async (snapshot) => {
              if (snapshot.exists()) {
                const profile = snapshot.val() as User;
                
                let needsUpdate = false;
                if (!profile.displayName && fbUser.displayName) {
                  profile.displayName = fbUser.displayName;
                  needsUpdate = true;
                }
                if (!profile.photoURL && fbUser.photoURL) {
                  profile.photoURL = fbUser.photoURL;
                  needsUpdate = true;
                }
                if (!profile.email && fbUser.email) {
                  profile.email = fbUser.email;
                  needsUpdate = true;
                }
                if (!profile.createdAt) {
                  profile.createdAt = fbUser.metadata.creationTime || new Date().toISOString();
                  needsUpdate = true;
                }
                if (needsUpdate) {
                  writeUserProfile(profile).catch(console.warn);
                }

                if (typeof window !== 'undefined') {
                  localStorage.setItem(`speclq_user_${fbUser.uid}`, JSON.stringify(profile));
                }
                setUser(profile);
                setIsAdmin(profile.role === 'admin');
              } else {
                const newProfile: User = {
                  uid: fbUser.uid,
                  email: fbUser.email || '',
                  displayName: fbUser.displayName || '',
                  photoURL: fbUser.photoURL || '',
                  role: 'user',
                  createdAt: new Date().toISOString(),
                  brdCount: 0,
                  lastActive: new Date().toISOString(),
                };
                await writeUserProfile(newProfile);
              }
              setIsLoading(false);
            });

            // Fire-and-forget last active update
            set(ref(database, `users/${fbUser.uid}/lastActive`), new Date().toISOString()).catch(console.warn);

          } catch (error) {
            console.error('Error in session/profile background fetch:', error);
            if (!localProfile) {
              setUser(null);
              setIsAdmin(false);
            }
            setIsLoading(false);
          }
        };

        setupSessionAndProfile();

      } else {
        setFirebaseUser(null);
        setUser(null);
        setIsAdmin(false);
        setIsLoading(false);
      }
    });

    const handleDbUpdate = async () => {
      if (activeFbUser) {
        let localProfile: User | null = null;
        if (typeof window !== 'undefined') {
          const cached = localStorage.getItem(`speclq_user_${activeFbUser.uid}`);
          if (cached) {
            try {
              localProfile = JSON.parse(cached) as User;
              setUser(localProfile);
              setIsAdmin(localProfile.role === 'admin');
              return;
            } catch (e) {
              console.warn('Error parsing cached user profile:', e);
            }
          }
        }
        const profile = await fetchUserProfile(activeFbUser.uid);
        if (profile) {
          setUser(profile);
          setIsAdmin(profile.role === 'admin');
        }
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('speclq-db-update', handleDbUpdate);
      window.addEventListener('storage', handleDbUpdate);
    }

    return () => {
      unsubscribe();
      unsubscribeDeviceListener();
      unsubscribeProfileListener();
      if (typeof window !== 'undefined') {
        window.removeEventListener('speclq-db-update', handleDbUpdate);
        window.removeEventListener('storage', handleDbUpdate);
      }
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setShowLoginModal(false);
      router.push('/dashboard');
    } catch (error: any) {
      console.error('SignIn Error:', error);
      const code = error.code || '';
      throw new Error(getAuthErrorMessage(code) + (error.message ? ` - ${error.message}` : ''));
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName });

      const newProfile: User = {
        uid: cred.user.uid,
        email: cred.user.email || email,
        displayName,
        photoURL: '',
        role: 'user',
        createdAt: new Date().toISOString(),
        brdCount: 0,
        lastActive: new Date().toISOString(),
      };

      await writeUserProfile(newProfile);
      setUser(newProfile);
      setShowLoginModal(false);
      router.push('/dashboard');
    } catch (error: any) {
      console.error('SignUp Error:', error);
      const code = error.code || '';
      throw new Error(getAuthErrorMessage(code) + (error.message ? ` - ${error.message}` : ''));
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      
      let result;
      try {
        result = await signInWithPopup(auth, provider);
      } catch (popupError: any) {
        if (popupError.code === 'auth/popup-blocked') {
          await signInWithRedirect(auth, provider);
          return;
        }
        throw popupError;
      }

      const existing = await fetchUserProfile(result.user.uid);
      if (!existing) {
        const newProfile: User = {
          uid: result.user.uid,
          email: result.user.email || '',
          displayName: result.user.displayName || '',
          photoURL: result.user.photoURL || '',
          role: 'user',
          createdAt: new Date().toISOString(),
          brdCount: 0,
          lastActive: new Date().toISOString(),
        };
        await writeUserProfile(newProfile);
      }

      setShowLoginModal(false);
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Google SignIn Error:', error);
      const code = error.code || '';
      throw new Error(getAuthErrorMessage(code) + (error.message ? ` - ${error.message}` : ''));
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setFirebaseUser(null);
      setIsAdmin(false);
    } catch {
      throw new Error('Failed to sign out. Please try again.');
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: unknown) {
      const code = (error as { code?: string }).code || '';
      throw new Error(getAuthErrorMessage(code));
    }
  }, []);

  const updateUserProfile = useCallback(async (displayName: string, photoURL: string) => {
    if (!firebaseUser || !user) throw new Error('Not authenticated');
    try {
      await updateProfile(firebaseUser, { displayName, photoURL });
      const updatedUser = { ...user, displayName, photoURL };
      await writeUserProfile(updatedUser);
      setUser(updatedUser);
    } catch (error: unknown) {
      const code = (error as { code?: string }).code || '';
      throw new Error(getAuthErrorMessage(code));
    }
  }, [firebaseUser, user]);

  const changePassword = useCallback(async (newPassword: string) => {
    if (!firebaseUser) throw new Error('Not authenticated');
    try {
      await updatePassword(firebaseUser, newPassword);
    } catch (error: unknown) {
      const code = (error as { code?: string }).code || '';
      if (code === 'auth/requires-recent-login') {
        throw new Error('Please sign out and sign in again before changing your password.');
      }
      throw new Error(getAuthErrorMessage(code));
    }
  }, [firebaseUser]);

  const value: AuthContextType = {
    user,
    firebaseUser,
    isLoading,
    isAdmin,
    showLoginModal,
    setShowLoginModal,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resetPassword,
    updateUserProfile,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
