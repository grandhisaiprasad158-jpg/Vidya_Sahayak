import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  limit,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { ApplicationRecord, StudentProfile } from './types';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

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
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection check (read-only)
export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

// Defensive clamp helpers synced with firebase-blueprint.json & firestore.rules
function clampStr(value: unknown, max: number): string {
  return String(value ?? '').trim().slice(0, max);
}

function clampDigits(value: unknown, max: number): string {
  return String(value ?? '').replace(/\D/g, '').slice(0, max);
}

function clampNum(value: unknown, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export async function loadUserProfile(uid: string): Promise<Partial<StudentProfile> | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as Partial<StudentProfile>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(uid: string, profile: StudentProfile): Promise<void> {
  const path = `users/${uid}`;
  const docRef = doc(db, 'users', uid);
  try {
    const existing = await getDoc(docRef);
    const payload = {
      ownerId: uid,
      fullName: clampStr(profile.fullName, 120) || 'Student',
      state: clampStr(profile.state, 60),
      category: profile.category,
      educationLevel: profile.educationLevel,
      courseName: clampStr(profile.courseName, 120),
      courseYear: clampStr(profile.courseYear, 40),
      percentage: clampNum(profile.percentage, 0, 100),
      annualIncome: clampNum(profile.annualIncome, 0, 10000000),
      gender: profile.gender,
      hostelResident: Boolean(profile.hostelResident),
      disability: Boolean(profile.disability),
      institutionName: clampStr(profile.institutionName, 160),
      aadhaarLast4: clampDigits(profile.aadhaarLast4, 4),
      bankAccountLast4: clampDigits(profile.bankAccountLast4, 4),
      email: clampStr(auth.currentUser?.email || profile.email, 160),
      preferredLanguage: profile.preferredLanguage,
      alertsEnabled: Boolean(profile.alertsEnabled),
      updatedAt: serverTimestamp(),
    };
    if (!existing.exists()) {
      await setDoc(docRef, { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserApplications(uid: string): Promise<ApplicationRecord[]> {
  const path = `users/${uid}/applications`;
  try {
    const q = query(collection(db, 'users', uid, 'applications'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        scholarshipId: String(data.scholarshipId ?? ''),
        scholarshipTitle: String(data.scholarshipTitle ?? ''),
        state: String(data.state ?? ''),
        amount: Number(data.amount ?? 0),
        status: data.status === 'submitted' ? 'submitted' : 'draft',
        referenceNumber: String(data.referenceNumber ?? ''),
        applicantName: String(data.applicantName ?? ''),
        category: data.category,
        annualIncome: Number(data.annualIncome ?? 0),
        percentage: Number(data.percentage ?? 0),
        educationLevel: data.educationLevel,
        courseName: String(data.courseName ?? ''),
        institutionName: String(data.institutionName ?? ''),
        bankAccountLast4: String(data.bankAccountLast4 ?? ''),
        aadhaarLast4: String(data.aadhaarLast4 ?? ''),
        notes: String(data.notes ?? ''),
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        submittedAt: data.submittedAt?.toDate?.()?.toISOString?.(),
      } as ApplicationRecord;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserApplication(
  uid: string,
  appRecord: ApplicationRecord
): Promise<void> {
  const safeId = appRecord.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  const path = `users/${uid}/applications/${safeId}`;
  const docRef = doc(db, 'users', uid, 'applications', safeId);

  try {
    const existing = await getDoc(docRef);
    const basePayload = {
      ownerId: uid,
      scholarshipId: clampStr(appRecord.scholarshipId, 64),
      scholarshipTitle: clampStr(appRecord.scholarshipTitle, 180),
      state: clampStr(appRecord.state, 60),
      amount: clampNum(appRecord.amount, 0, 1000000),
      status: appRecord.status,
      referenceNumber: clampStr(appRecord.referenceNumber, 64),
      applicantName: clampStr(appRecord.applicantName, 120),
      category: appRecord.category,
      annualIncome: clampNum(appRecord.annualIncome, 0, 10000000),
      percentage: clampNum(appRecord.percentage, 0, 100),
      educationLevel: appRecord.educationLevel,
      courseName: clampStr(appRecord.courseName, 120),
      institutionName: clampStr(appRecord.institutionName, 160),
      bankAccountLast4: clampDigits(appRecord.bankAccountLast4, 4),
      aadhaarLast4: clampDigits(appRecord.aadhaarLast4, 4),
      notes: clampStr(appRecord.notes, 600),
      updatedAt: serverTimestamp(),
    };

    if (!existing.exists()) {
      await setDoc(docRef, {
        ...basePayload,
        createdAt: serverTimestamp(),
        ...(appRecord.status === 'submitted' ? { submittedAt: serverTimestamp() } : {}),
      });
    } else if (existing.data().status !== 'submitted') {
      await updateDoc(docRef, {
        ...basePayload,
        ...(appRecord.status === 'submitted' ? { submittedAt: serverTimestamp() } : {}),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserApplication(uid: string, applicationId: string): Promise<void> {
  const safeId = applicationId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  const path = `users/${uid}/applications/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'applications', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
