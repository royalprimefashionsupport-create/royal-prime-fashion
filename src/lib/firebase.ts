/// <reference types="vite/client" />
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';

import appletConfig from '../../firebase-applet-config.json';

// Read config directly from firebase-applet-config.json to ensure royal-prime-fashion-4d474 is always used
const firebaseConfig = {
  apiKey: appletConfig.apiKey,
  authDomain: appletConfig.authDomain,
  projectId: appletConfig.projectId,
  storageBucket: appletConfig.storageBucket,
  messagingSenderId: appletConfig.messagingSenderId,
  appId: appletConfig.appId,
};

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Firestore with long polling to prevent gRPC/WebSocket connection failures in preview containers
const databaseId = appletConfig.firestoreDatabaseId;

let dbInstance;
try {
  dbInstance = databaseId && databaseId !== '(default)' && databaseId !== ''
    ? initializeFirestore(app, { experimentalForceLongPolling: true }, databaseId)
    : initializeFirestore(app, { experimentalForceLongPolling: true });
} catch {
  dbInstance = databaseId && databaseId !== '(default)' && databaseId !== ''
    ? getFirestore(app, databaseId)
    : getFirestore(app);
}

export const db = dbInstance;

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
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Save or update user profile in Firestore safely
export const saveUserProfileToFirestore = async (
  firebaseUser: FirebaseUser,
  extraData: { phone?: string; addresses?: any[] } = {}
) => {
  try {
    const userRef = doc(db, 'users', firebaseUser.uid);
    
    // Timeout wrapper to prevent hanging if Firestore backend is unreachable
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Firestore connection timeout')), 3000)
    );

    const profileData = {
      id: firebaseUser.uid,
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Member',
      email: firebaseUser.email || '',
      phone: firebaseUser.phoneNumber || extraData.phone || '+91 9382861859',
      photoURL: firebaseUser.photoURL || '',
      addresses: extraData.addresses || [],
      lastLoginAt: serverTimestamp(),
    };

    const savePromise = (async () => {
      // Direct setDoc with merge: true avoids an extra read operation per sign-in / profile update
      await setDoc(userRef, profileData, { merge: true });
    })().catch(e => {
      if (e?.message?.includes('Database is closing/hidden')) {
        console.debug('Firestore profile save skipped: database is closing/hidden');
      } else {
        console.warn('Background Firestore profile save failed:', e);
      }
    });

    await Promise.race([savePromise, timeoutPromise]);
    return profileData;
  } catch (error) {
    console.debug('Firestore profile save fallback to local session:', error);
    return null;
  }
};

export {
  firebaseSignOut,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
};

