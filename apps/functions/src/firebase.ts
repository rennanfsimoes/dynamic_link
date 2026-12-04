import * as admin from 'firebase-admin';

export function getFirebase() {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  return admin.app();
}
