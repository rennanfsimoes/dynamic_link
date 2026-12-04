import {
  doc,
  type FieldValue,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export async function syncUserAccountToFirestore(params: {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  preferredLocale?: string;
}) {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== params.id || !currentUser.emailVerified) {
    return;
  }

  const path = `users/${params.id}`;
  const ref = doc(db, 'users', params.id);
  const email = clampString(params.email || currentUser.email || '', 254);
  if (email.length < 3) return;

  let exists = false;
  try {
    const existingSnap = await getDoc(ref);
    exists = existingSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!exists) {
    const payload: {
      id: string;
      email: string;
      createdAt: FieldValue;
      updatedAt: FieldValue;
      firstName?: string;
      lastName?: string;
      preferredLocale?: string;
    } = {
      id: currentUser.uid,
      email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.firstName) payload.firstName = clampString(params.firstName, 100);
    if (params.lastName) payload.lastName = clampString(params.lastName, 100);
    if (params.preferredLocale) {
      payload.preferredLocale = clampString(params.preferredLocale, 16);
    }
    try {
      await setDoc(ref, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const updates: {
      email: string;
      updatedAt: FieldValue;
      firstName?: string;
      lastName?: string;
      preferredLocale?: string;
    } = {
      email,
      updatedAt: serverTimestamp(),
    };
    if (params.firstName) updates.firstName = clampString(params.firstName, 100);
    if (params.lastName) updates.lastName = clampString(params.lastName, 100);
    if (params.preferredLocale) {
      updates.preferredLocale = clampString(params.preferredLocale, 16);
    }
    try {
      await updateDoc(ref, updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function syncUserProfileToFirestore(params: {
  userId: string;
  name: string;
  dateOfBirth: string;
  picture?: string | null;
}) {
  const currentUser = auth.currentUser;
  if (
    !currentUser ||
    currentUser.uid !== params.userId ||
    !currentUser.emailVerified
  ) {
    return;
  }

  const path = `users/${params.userId}/profiles/default`;
  const ref = doc(db, 'users', params.userId, 'profiles', 'default');
  const name = clampString(params.name, 120);
  const dateOfBirth = clampString(params.dateOfBirth, 40);
  const picture = params.picture ? clampString(params.picture, 512) : null;
  if (!name || dateOfBirth.length < 4) return;

  let exists = false;
  try {
    const existingSnap = await getDoc(ref);
    exists = existingSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!exists) {
    try {
      await setDoc(ref, {
        userId: currentUser.uid,
        name,
        dateOfBirth,
        picture,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        name,
        dateOfBirth,
        picture,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}
