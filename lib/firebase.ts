import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, setPersistence, browserSessionPersistence } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyDo1pwLLdjuxqvK28z7HdiekjpG2qu8tFw",
  authDomain: "speclq.firebaseapp.com",
  databaseURL: "https://speclq-default-rtdb.firebaseio.com",
  projectId: "speclq",
  storageBucket: "speclq.firebasestorage.app",
  messagingSenderId: "498463441244",
  appId: "1:498463441244:web:f419c9e2e6082022780199",
  measurementId: "G-FLEV5CBPEH"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
if (typeof window !== 'undefined') {
  setPersistence(auth, browserSessionPersistence).catch(console.warn);
}
export const database = getDatabase(app);
export const storage = getStorage(app);

// Initialize Analytics only on the client side
let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { analytics };
export default app;
