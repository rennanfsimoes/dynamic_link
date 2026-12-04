import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  setPersistence,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDYZPNl0TicHqEIm_FeHKOyds-40jfxg7g',
  authDomain: 'dynamic-link-fe.firebaseapp.com',
  projectId: 'dynamic-link-fe',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

setPersistence(auth, browserLocalPersistence);
