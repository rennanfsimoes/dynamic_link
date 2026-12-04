import { initializeApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  getAuth,
  setPersistence,
} from 'firebase/auth';

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;

export const isFirebaseConfigured = Boolean(apiKey && projectId);

let auth: Auth | null = null;

if (isFirebaseConfigured) {
  const app = initializeApp({
    apiKey,
    authDomain,
    projectId,
  });
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence);
}

export { auth };
