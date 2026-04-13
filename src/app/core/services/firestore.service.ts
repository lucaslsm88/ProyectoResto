import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { db } from '../../../firebase';
import { 
  doc, 
  collection, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc,
  serverTimestamp
} from 'firebase/firestore';

export interface RestaurantSettings {
  name: string;
  mapsUrl?: string;
  menuUrl?: string;
  menuPdfUrl?: string;
  allergensText?: string;
}

export interface DailyInfo {
  id?: string;
  text: string;
  active: boolean;
  createdAt: string;
}

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: 'admin';
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

@Injectable({
  providedIn: 'root'
})
export class FirestoreService {
  private platformId = inject(PLATFORM_ID);
  
  settings = signal<RestaurantSettings | null>(null);
  dailyInfoList = signal<DailyInfo[]>([]);
  usersList = signal<AppUser[]>([]);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.listenToSettings();
      this.listenToDailyInfo();
    }
  }

  // --- Settings ---
  private listenToSettings() {
    const settingsRef = doc(db, 'settings', 'global');
    onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        this.settings.set(docSnap.data() as RestaurantSettings);
      } else {
        this.settings.set({ name: 'Restaurante' }); // Default
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/global'));
  }

  async updateSettings(settings: RestaurantSettings) {
    try {
      const settingsRef = doc(db, 'settings', 'global');
      await setDoc(settingsRef, settings, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/global');
    }
  }

  // --- Daily Info ---
  private listenToDailyInfo() {
    const infoRef = collection(db, 'daily_info');
    onSnapshot(infoRef, (snapshot) => {
      const infos: DailyInfo[] = [];
      snapshot.forEach((docSnap) => {
        infos.push({ id: docSnap.id, ...docSnap.data() } as DailyInfo);
      });
      // Sort by createdAt descending
      infos.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      this.dailyInfoList.set(infos);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'daily_info'));
  }

  async addDailyInfo(text: string) {
    try {
      const infoRef = collection(db, 'daily_info');
      await addDoc(infoRef, {
        text,
        active: true,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'daily_info');
    }
  }

  async toggleDailyInfo(id: string, active: boolean) {
    try {
      const docRef = doc(db, 'daily_info', id);
      await updateDoc(docRef, { active });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `daily_info/${id}`);
    }
  }

  async deleteDailyInfo(id: string) {
    try {
      const docRef = doc(db, 'daily_info', id);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `daily_info/${id}`);
    }
  }

  // --- Users (Admin Only) ---
  listenToUsers() {
    const usersRef = collection(db, 'users');
    onSnapshot(usersRef, (snapshot) => {
      const users: AppUser[] = [];
      snapshot.forEach((docSnap) => {
        users.push(docSnap.data() as AppUser);
      });
      this.usersList.set(users);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'users'));
  }

  async deleteUser(uid: string) {
    try {
      const docRef = doc(db, 'users', uid);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
    }
  }
}
