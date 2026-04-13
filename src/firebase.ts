import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { env } from './environments/env';

const { firestoreDatabaseId, ...firebaseOptions } = env.firebase;

export const app = initializeApp(firebaseOptions);
export const db = getFirestore(app, firestoreDatabaseId);
export const auth = getAuth(app);
