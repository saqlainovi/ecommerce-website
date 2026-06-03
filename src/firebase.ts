import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';
import { Product, Category, Review, Order } from './types';

let app;
let db: any = null;
let auth: any = null;
let googleProvider: any = null;
let isFirebaseActive = false;

// Check if project has configured credentials
if (firebaseConfig && firebaseConfig.projectId && firebaseConfig.apiKey) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    isFirebaseActive = true;
    console.log("Firebase is connected and active! 🔥 Database instance connected:", firebaseConfig.firestoreDatabaseId);
  } catch (error) {
    console.error("Failed to initialize Firebase config, falling back to localState", error);
  }
} else {
  console.log("Firebase is in placeholder fallback mode. Store data will persist on local browser storage until cloud setup is finalized in settings.");
}

export { db, auth, googleProvider, isFirebaseActive };

// --- Error Handler Helper ---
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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified || null,
      isAnonymous: auth?.currentUser?.isAnonymous || null,
      tenantId: auth?.currentUser?.tenantId || null,
      providerInfo: auth?.currentUser?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Google Authentication API Helpers
export const authAPI = {
  async loginWithGoogle(): Promise<any> {
    if (!isFirebaseActive || !auth || !googleProvider) {
      console.warn("Firebase Auth is inactive.");
      return null;
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (e) {
      console.error("Google Auth popup sign-in error:", e);
      throw e;
    }
  },

  async logout(): Promise<void> {
    if (!isFirebaseActive || !auth) return;
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Auth sign-out error:", e);
      throw e;
    }
  },

  onAuthChanged(callback: (user: any) => void): () => void {
    if (!isFirebaseActive || !auth) {
      return () => {};
    }
    return onAuthStateChanged(auth, callback);
  }
};

// Generic Firestore Sync helper wrappers
export const dbAPI = {
  // Products Management
  async getProducts(): Promise<Product[] | null> {
    if (!isFirebaseActive) return null;
    const path = 'products';
    try {
      const col = collection(db, path);
      const snap = await getDocs(col);
      const items: Product[] = [];
      snap.forEach(docSnap => {
        items.push({ id: docSnap.id, ...docSnap.data() } as Product);
      });
      return items.length > 0 ? items : null;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
      return null;
    }
  },

  async setProduct(p: Product): Promise<void> {
    if (!isFirebaseActive) return;
    const path = `products/${p.id}`;
    try {
      const docRef = doc(db, 'products', p.id);
      await setDoc(docRef, p);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  async removeProduct(id: string): Promise<void> {
    if (!isFirebaseActive) return;
    const path = `products/${id}`;
    try {
      const docRef = doc(db, 'products', id);
      await deleteDoc(docRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  },

  // Categories Selection Management
  async getCategories(): Promise<Category[] | null> {
    if (!isFirebaseActive) return null;
    const path = 'categories';
    try {
      const col = collection(db, path);
      const snap = await getDocs(col);
      const items: Category[] = [];
      snap.forEach(docSnap => {
        items.push({ id: docSnap.id, ...docSnap.data() } as Category);
      });
      return items.length > 0 ? items : null;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
      return null;
    }
  },

  async setCategory(c: Category): Promise<void> {
    if (!isFirebaseActive) return;
    const path = `categories/${c.id}`;
    try {
      const docRef = doc(db, 'categories', c.id);
      await setDoc(docRef, c);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  async removeCategory(id: string): Promise<void> {
    if (!isFirebaseActive) return;
    const path = `categories/${id}`;
    try {
      const docRef = doc(db, 'categories', id);
      await deleteDoc(docRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  },

  // Customer Reviews Management
  async getReviews(): Promise<Review[] | null> {
    if (!isFirebaseActive) return null;
    const path = 'reviews';
    try {
      const col = collection(db, path);
      const snap = await getDocs(col);
      const items: Review[] = [];
      snap.forEach(docSnap => {
        items.push({ id: docSnap.id, ...docSnap.data() } as Review);
      });
      return items;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
      return null;
    }
  },

  async setReview(r: Review): Promise<void> {
    if (!isFirebaseActive) return;
    const path = `reviews/${r.id}`;
    try {
      const docRef = doc(db, 'reviews', r.id);
      await setDoc(docRef, r);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  // Customer Checkout Orders Management
  async getOrders(): Promise<Order[] | null> {
    if (!isFirebaseActive) return null;
    const path = 'orders';
    try {
      const col = collection(db, path);
      const snap = await getDocs(col);
      const items: Order[] = [];
      snap.forEach(docSnap => {
        items.push({ id: docSnap.id, ...docSnap.data() } as Order);
      });
      return items;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
      return null;
    }
  },

  async setOrder(o: Order): Promise<void> {
    if (!isFirebaseActive) return;
    const path = `orders/${o.id}`;
    try {
      const docRef = doc(db, 'orders', o.id);
      await setDoc(docRef, o);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  // Dynamic Banner Slides Carousel Deals Catalog
  async getCarouselDeals(): Promise<{ id: string; en: string; bn: string; code: string; }[] | null> {
    if (!isFirebaseActive) return null;
    const path = 'carouselDeals';
    try {
      const col = collection(db, path);
      const snap = await getDocs(col);
      const items: any[] = [];
      snap.forEach(docSnap => {
        items.push({ id: docSnap.id, ...docSnap.data() });
      });
      return items.length > 0 ? items : null;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
      return null;
    }
  },

  async setCarouselDeal(d: { id: string; en: string; bn: string; code: string; }): Promise<void> {
    if (!isFirebaseActive) return;
    const path = `carouselDeals/${d.id}`;
    try {
      const docRef = doc(db, 'carouselDeals', d.id);
      await setDoc(docRef, d);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  async removeCarouselDeal(id: string): Promise<void> {
    if (!isFirebaseActive) return;
    const path = `carouselDeals/${id}`;
    try {
      const docRef = doc(db, 'carouselDeals', id);
      await deleteDoc(docRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  }
};
