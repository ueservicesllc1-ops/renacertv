import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBmQ2W3b2ikEp_7-en8murmSBT7Vo0Vwu0',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'renacertv-3f5a8.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'renacertv-3f5a8',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'renacertv-3f5a8.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '396201078004',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:396201078004:web:b86d0dc83536657a9cc2a1',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-5P25P0T4J2',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAILS = ['ueservicesllc1@gmail.com'];

export function isAuthorizedAdmin(user) {
  if (!user?.email) return false;
  return ADMIN_EMAILS.includes(user.email.toLowerCase());
}

// Analytics solo en navegador y si el entorno lo soporta
export let analytics = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) analytics = getAnalytics(app);
    })
    .catch(() => {});
}

export const firebaseProjectId = firebaseConfig.projectId;
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
