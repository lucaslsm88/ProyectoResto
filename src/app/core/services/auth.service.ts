import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { auth, db } from '../../../firebase';
import { env } from '../../../environments/env';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: 'admin';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  
  currentUser = signal<AppUser | null>(null);
  isAuthReady = signal<boolean>(false);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      onAuthStateChanged(auth, async (user) => {
        if (user) {
          await this.handleUserAuth(user);
        } else {
          this.currentUser.set(null);
        }
        this.isAuthReady.set(true);
      });
    } else {
      this.isAuthReady.set(true);
    }
  }

  private async handleUserAuth(user: FirebaseUser) {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        this.currentUser.set(userDoc.data() as AppUser);
      } else {
        // If it's the first user (the owner), we can bootstrap them as admin.
        // The firestore rules allow the verified email to act as admin.
        if (user.email === env.adminEmail && user.emailVerified) {
          const newUser: AppUser = {
            uid: user.uid,
            email: user.email,
            name: user.displayName || 'Admin',
            role: 'admin'
          };
          await setDoc(userDocRef, newUser);
          this.currentUser.set(newUser);
        } else {
          // Not authorized
          this.currentUser.set(null);
          await signOut(auth);
          throw new Error('No tienes permisos de administrador.');
        }
      }
    } catch (error) {
      console.error('Error handling user auth:', error);
      this.currentUser.set(null);
      await signOut(auth);
    }
  }

  async loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }

  async logout() {
    try {
      await signOut(auth);
      this.currentUser.set(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }
}
