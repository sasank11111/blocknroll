import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { auth, signIn, signUp, logout, db } from '../config/firebase';
import { doc, setDoc, getDoc, enableIndexedDbPersistence } from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import toast from 'react-hot-toast';

// Enable Firestore persistence for offline capabilities and caching
try {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Firestore persistence could not be enabled: multiple tabs open');
    } else if (err.code === 'unimplemented') {
      console.warn('Firestore persistence is not available in this browser');
    }
  });
} catch (error) {
  console.warn('Error enabling Firestore persistence:', error);
}

interface User {
  email: string;
  role: 'verifier' | 'user';
  id: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  signup: (email: string, password: string, role: 'verifier' | 'user') => Promise<User>;
  logout: () => Promise<void>;
  loading: boolean;
  authStage: string;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simple cache for user data
const userCache = new Map<string, {user: User, timestamp: number}>();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authStage, setAuthStage] = useState<string>('');

  useEffect(() => {
    setAuthStage('initializing');
    console.log('Setting up auth state listener');

    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      try {
        if (firebaseUser) {
          setAuthStage('authenticating');
          console.log('User authenticated, checking cache');

          // Check cache first
          const cachedData = userCache.get(firebaseUser.uid);
          const now = Date.now();

          // Use cache if it's less than 30 minutes old
          if (cachedData && (now - cachedData.timestamp < 30 * 60 * 1000)) {
            console.log('Using cached user data');
            setUser(cachedData.user);
            setLoading(false);
            setAuthStage('complete');
            return;
          }

          // Get user role from Firestore
          setAuthStage('fetching-profile');
          console.log('Fetching user data from Firestore');

          try {
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
            const userData = userDoc.data();

            if (userData) {
              const userObj = {
                email: firebaseUser.email || '',
                role: userData.role || 'user',
                id: firebaseUser.uid
              };

              // Update cache
              userCache.set(firebaseUser.uid, {user: userObj, timestamp: now});
              setUser(userObj);
              console.log('User data fetched and cached');
            } else {
              // No user data found, but we have a Firebase user
              // Create a basic user object
              console.warn('No user data found in Firestore, creating basic user');
              const basicUser = {
                email: firebaseUser.email || '',
                role: 'user',
                id: firebaseUser.uid
              };

              // Update cache
              userCache.set(firebaseUser.uid, {user: basicUser, timestamp: now});
              setUser(basicUser);
              toast.warning('Limited user data available. Some features may be restricted.');
            }
          } catch (firestoreError: any) {
            console.error('Error fetching user data from Firestore:', firestoreError);

            // Check for offline errors
            const errorMessage = firestoreError?.message || '';
            const isOfflineError =
              !navigator.onLine ||
              errorMessage.includes('offline') ||
              errorMessage.includes('network') ||
              errorMessage.includes('unavailable');

            if (isOfflineError) {
              // Create a basic user object for offline mode
              console.log('Offline error detected, creating basic user');
              const basicUser = {
                email: firebaseUser.email || '',
                role: 'user',
                id: firebaseUser.uid
              };

              // Update cache and user state
              userCache.set(firebaseUser.uid, {user: basicUser, timestamp: now});
              setUser(basicUser);
              toast.warning('Operating in offline mode. Some features may be limited.');
            } else {
              // Some other Firestore error, but we still have a Firebase user
              // Create a basic user object anyway to prevent being stuck
              console.log('Firestore error, but creating basic user to proceed');
              const basicUser = {
                email: firebaseUser.email || '',
                role: 'user',
                id: firebaseUser.uid
              };

              // Update cache and user state
              userCache.set(firebaseUser.uid, {user: basicUser, timestamp: now});
              setUser(basicUser);
              toast.warning('Error loading full profile. Some features may be limited.');
            }
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Error in auth state change:', error);
        // Even if there's an error, check if we have a Firebase user
        if (auth.currentUser) {
          // Create a basic user object as fallback
          const basicUser = {
            email: auth.currentUser.email || '',
            role: 'user',
            id: auth.currentUser.uid
          };
          setUser(basicUser);
          toast.warning('Authentication issue. Limited functionality available.');
        } else {
          setUser(null);
          toast.error('Authentication error. Please try again.');
        }
      } finally {
        setLoading(false);
        setAuthStage('complete');
      }
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setLoading(true);
      setAuthStage('authenticating');
      console.time('login-process');
      console.log('Starting login process for:', email);

      // Check if we're offline
      if (!navigator.onLine) {
        console.warn('Attempting to sign in while offline');
        toast.warning('You appear to be offline. Trying to sign in with cached credentials...');
      }

      // Firebase authentication
      const userCredential = await signIn(auth, email, password);
      if (!userCredential.user) {
        throw new Error('No user found');
      }

      console.log('Firebase authentication successful, user ID:', userCredential.user.uid);

      // Create a basic user object immediately to ensure we have something
      const basicUser: User = {
        email: userCredential.user.email || '',
        role: 'user', // Default role
        id: userCredential.user.uid
      };

      // Update user state immediately to prevent being stuck
      setUser(basicUser);

      // Store in localStorage as backup
      localStorage.setItem('auth_email', basicUser.email);
      localStorage.setItem('auth_uid', basicUser.uid);

      setAuthStage('fetching-profile');

      // Try to get more detailed user info, but don't block on it
      try {
        // Check cache first
        const cachedData = userCache.get(userCredential.user.uid);
        const now = Date.now();

        if (cachedData && (now - cachedData.timestamp < 30 * 60 * 1000)) {
          console.log('Using cached user data for login');
          setUser(cachedData.user);
          toast.success('Login successful!');
          console.timeEnd('login-process');
          return cachedData.user;
        }

        // Fetch from Firestore if not in cache
        console.log('Attempting to fetch user document from Firestore');
        const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));

        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (userData) {
            const user: User = {
              email: userCredential.user.email || '',
              role: userData.role || 'user',
              id: userCredential.user.uid
            };

            // Update cache and user state
            userCache.set(user.id, {user, timestamp: now});
            setUser(user);
            console.log('User data fetched and updated');
          }
        } else {
          console.warn('User document does not exist in Firestore, creating one');

          // Create user document if it doesn't exist
          const userData = {
            email: userCredential.user.email || '',
            role: 'user',
            createdAt: new Date().toISOString()
          };

          try {
            await setDoc(doc(db, 'users', userCredential.user.uid), userData);
            console.log('Created new user document in Firestore');
          } catch (docError) {
            console.error('Failed to create user document:', docError);
          }
        }
      } catch (firestoreError) {
        console.error('Error fetching user data:', firestoreError);
        // Continue with basic user object, don't throw
        toast.warning('Some user data could not be loaded. Limited functionality available.');
      }

      toast.success('Login successful!');
      console.timeEnd('login-process');
      return basicUser;
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Failed to login';

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      // Provide more helpful error messages for offline scenarios
      if (!navigator.onLine) {
        errorMessage = 'You appear to be offline. Please check your internet connection and try again.';
      }

      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
      setAuthStage('complete');
    }
  }, []);

  const signup = useCallback(async (email: string, password: string, role: 'verifier' | 'user') => {
    try {
      setLoading(true);
      setAuthStage('creating-account');
      console.time('signup-process');
      console.log('Starting signup process for:', email);

      // Create Firebase user
      const userCredential = await signUp(auth, email, password);
      console.log('Firebase user created:', userCredential.user.uid);

      // Create a basic user object immediately to ensure we have something
      const user: User = {
        email,
        role,
        id: userCredential.user.uid
      };

      // Update user state immediately to prevent being stuck
      setUser(user);

      // Store in localStorage as backup
      localStorage.setItem('auth_email', email);
      localStorage.setItem('auth_uid', userCredential.user.uid);

      setAuthStage('creating-profile');

      // Create user document in Firestore
      const userData = {
        email,
        role,
        createdAt: new Date().toISOString()
      };

      console.log('Creating Firestore document for user:', userCredential.user.uid);
      try {
        await setDoc(doc(db, 'users', userCredential.user.uid), userData);
        console.log('Firestore document created successfully');
      } catch (firestoreError: any) {
        console.error('Error creating Firestore document:', firestoreError);

        // Check for specific offline error message
        const errorMessage = firestoreError?.message || '';
        const isOfflineError =
          !navigator.onLine ||
          errorMessage.includes('offline') ||
          errorMessage.includes('network') ||
          errorMessage.includes('unavailable');

        if (isOfflineError) {
          console.log('Detected offline state during signup, will proceed with basic user');
          toast.warning('Account created, but profile data could not be saved due to network issues. Some features may be limited.');
        } else {
          // Some other error
          toast.warning('Account created, but profile data could not be saved. Some features may be limited.');
        }

        // We'll continue anyway with the basic user object we already created
      }

      // Update cache
      userCache.set(user.id, {user, timestamp: Date.now()});
      toast.success('Account created successfully!');
      console.timeEnd('signup-process');
      console.log('Signup complete, user state updated:', user);
      return user;
    } catch (error) {
      console.error('Signup error:', error);
      let errorMessage = 'Failed to create account';

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
      setAuthStage('complete');
    }
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      setLoading(true);
      setAuthStage('logging-out');
      await logout(auth);
      setUser(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
      throw new Error('Failed to logout');
    } finally {
      setLoading(false);
      setAuthStage('complete');
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-crypto-emerald"></div>
        <div className="text-sm text-deep-space dark:text-photon-gray">
          {authStage === 'initializing' && 'Initializing...'}
          {authStage === 'authenticating' && 'Authenticating...'}
          {authStage === 'fetching-profile' && 'Loading profile...'}
          {authStage === 'creating-account' && 'Creating account...'}
          {authStage === 'creating-profile' && 'Setting up profile...'}
          {authStage === 'logging-out' && 'Logging out...'}
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout: handleLogout, loading, authStage, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}