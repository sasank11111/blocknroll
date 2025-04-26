import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, Auth } from 'firebase/auth';
import { getFirestore, Firestore, enableIndexedDbPersistence } from 'firebase/firestore';

// Lazy load analytics and performance monitoring
const loadAnalytics = () => import('firebase/analytics').then(({ getAnalytics }) => getAnalytics(app));
const loadPerformance = () => import('firebase/performance').then(({ getPerformance }) => getPerformance(app));

// Listen for online/offline events
window.addEventListener('online', () => {
  console.log('App is online');
});

window.addEventListener('offline', () => {
  console.log('App is offline');
});

const firebaseConfig = {
  apiKey: "AIzaSyCWNID2l0av32L9F1RoKLX35ycMU4UHgCw",
  authDomain: "identityverification-93013.firebaseapp.com",
  projectId: "identityverification-93013",
  storageBucket: "identityverification-93013.firebasestorage.app",
  messagingSenderId: "415622820609",
  appId: "1:415622820609:web:00a3c089f7332583e2a100",
  measurementId: "G-YZ30MMW6RM"
};

// Initialize Firebase with performance optimization
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

// Singleton pattern to ensure services are only initialized once
const getFirebaseApp = (): FirebaseApp => {
  if (!app) {
    app = initializeApp(firebaseConfig);
    console.log('Firebase app initialized');
  }
  return app;
};

const getFirebaseAuth = (): Auth => {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
    console.log('Firebase auth initialized');

    // Connect to emulators in development mode
    if (import.meta.env.DEV) {
      // Uncomment to use Firebase emulators during development
      // connectAuthEmulator(auth, 'http://localhost:9099');
    }
  }
  return auth;
};

const getFirebaseFirestore = (): Firestore => {
  if (!db) {
    db = getFirestore(getFirebaseApp());
    console.log('Firebase firestore initialized');

    // Connect to emulators in development mode
    if (import.meta.env.DEV) {
      // Uncomment to use Firebase emulators during development
      // connectFirestoreEmulator(db, 'localhost', 8080);
    }

    // Enable persistence after initialization
    try {
      enableIndexedDbPersistence(db).catch((err) => {
        if (err.code === 'failed-precondition') {
          console.warn('Firestore persistence could not be enabled: multiple tabs open');
        } else if (err.code === 'unimplemented') {
          console.warn('Firestore persistence is not available in this browser');
        } else {
          console.warn('Error enabling Firestore persistence:', err);
        }
      });
    } catch (error) {
      console.warn('Error in persistence setup:', error);
    }
  }
  return db;
};

// Initialize services lazily
app = getFirebaseApp();
auth = getFirebaseAuth();
db = getFirebaseFirestore();

// Initialize analytics and performance monitoring in production only when needed
if (import.meta.env.PROD) {
  // Load analytics and performance after page load
  window.addEventListener('load', () => {
    setTimeout(() => {
      loadAnalytics().then(() => console.log('Analytics initialized'));
      loadPerformance().then(() => console.log('Performance monitoring initialized'));
    }, 3000); // Delay by 3 seconds to prioritize core app loading
  });
}

// Create a cache for authentication operations
const authCache = new Map<string, any>();

// Export authentication functions with performance optimizations and caching
export const signIn = async (auth: Auth, email: string, password: string) => {
  try {
    // Check if we're offline
    if (!navigator.onLine) {
      console.warn('Attempting to sign in while offline');
      // We'll still try, as Firebase auth can work offline if the user was previously signed in
    }

    // Check cache for recent successful logins (cache for 5 minutes)
    const cacheKey = `signin:${email}`;
    const cachedResult = authCache.get(cacheKey);
    const now = Date.now();

    if (cachedResult && (now - cachedResult.timestamp < 300000)) { // 5 minutes
      console.log('Using cached auth result');
      return cachedResult.result;
    }

    const startTime = performance.now();
    const result = await signInWithEmailAndPassword(auth, email, password);
    const endTime = performance.now();

    console.log(`Auth signin took ${endTime - startTime}ms`);

    // Cache successful result
    authCache.set(cacheKey, { result, timestamp: now });

    return result;
  } catch (error: any) {
    console.error('Sign in error:', error);

    // Provide more helpful error messages for offline scenarios
    if (!navigator.onLine) {
      throw new Error('You appear to be offline. Please check your internet connection and try again.');
    }

    // Handle Firebase specific errors with more user-friendly messages
    if (error.code === 'auth/network-request-failed') {
      throw new Error('Network error. Please check your internet connection and try again.');
    }

    throw error;
  }
};

export const signUp = async (auth: Auth, email: string, password: string) => {
  try {
    // Check if we're offline
    if (!navigator.onLine) {
      throw new Error('You appear to be offline. Sign up requires an internet connection.');
    }

    const startTime = performance.now();
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const endTime = performance.now();

    console.log(`Auth signup took ${endTime - startTime}ms`);

    // Cache successful result
    const cacheKey = `signin:${email}`;
    authCache.set(cacheKey, { result, timestamp: Date.now() });

    return result;
  } catch (error: any) {
    console.error('Sign up error:', error);

    // Handle Firebase specific errors with more user-friendly messages
    if (error.code === 'auth/network-request-failed') {
      throw new Error('Network error. Please check your internet connection and try again.');
    }

    throw error;
  }
};

export const logout = signOut;

// Export initialized services
export { auth, db };
export default app;