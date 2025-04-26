import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { auth } from '../config/firebase';

interface PrivateRouteProps {
  children: React.ReactNode;
}

export default function PrivateRoute({ children }: PrivateRouteProps) {
  const { user, loading, setUser } = useAuth();
  const [localLoading, setLocalLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [forceRefresh, setForceRefresh] = useState(false);

  useEffect(() => {
    console.log('PrivateRoute - Auth state:', { user, loading, authChecked });

    // Check if we have a Firebase user but no context user
    const checkAuthentication = async () => {
      // If we already have a user in context, we're good
      if (user) {
        console.log('PrivateRoute - User already in context:', user);
        setLocalLoading(false);
        setAuthChecked(true);
        return;
      }

      // If still loading from context, wait
      if (loading) {
        console.log('PrivateRoute - Still loading from context');
        return;
      }

      // First check Firebase current user
      const currentUser = auth.currentUser;
      console.log('PrivateRoute - Firebase currentUser:', currentUser);

      if (currentUser) {
        console.log('Firebase user exists but context user is null. Creating basic user...');
        // Create a basic user from Firebase user
        const basicUser = {
          email: currentUser.email || '',
          role: 'user',
          id: currentUser.uid
        };

        // Set the user in context
        setUser(basicUser);
        setLocalLoading(false);
        setAuthChecked(true);
        return;
      }

      // If no Firebase user, check localStorage backup
      const storedEmail = localStorage.getItem('auth_email');
      const storedUid = localStorage.getItem('auth_uid');

      if (storedEmail && storedUid) {
        console.log('Found stored authentication data, creating basic user');
        try {
          // Try to sign in with stored data
          await auth.signInAnonymously();

          // Create a basic user from stored data
          const basicUser = {
            email: storedEmail,
            role: 'user',
            id: storedUid
          };

          // Set the user in context
          setUser(basicUser);
          setLocalLoading(false);
          setAuthChecked(true);
          return;
        } catch (error) {
          console.error('Error signing in anonymously:', error);
          // Continue to login redirect
        }
      }

      // If we get here, we have no user
      console.log('No authentication data found');
      setLocalLoading(false);
      setAuthChecked(true);
    };

    checkAuthentication();

    // Set a timeout to force refresh if auth check takes too long
    const timeoutId = setTimeout(() => {
      if (!authChecked && !forceRefresh) {
        console.log('Auth check taking too long, forcing refresh');
        setForceRefresh(true);
        window.location.reload();
      }
    }, 5000); // 5 seconds timeout

    return () => clearTimeout(timeoutId);
  }, [user, loading, setUser, authChecked, forceRefresh]);

  // If still loading, show a loading indicator
  if (loading || localLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-crypto-emerald mb-4"></div>
        <p className="text-gray-600 dark:text-gray-300">Loading dashboard...</p>
      </div>
    );
  }

  // If not loading and no user, try one last attempt with Firebase
  if (!user && authChecked) {
    console.log('PrivateRoute - No user in context, checking Firebase directly');

    // Check if we have a Firebase user directly
    if (auth.currentUser) {
      console.log('PrivateRoute - Firebase user found, creating basic user');
      const basicUser = {
        email: auth.currentUser.email || '',
        role: 'user',
        id: auth.currentUser.uid
      };

      // Set the user in context
      setUser(basicUser);
      return (
        <div className="min-h-screen flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-crypto-emerald mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading user data...</p>
        </div>
      );
    }

    // If we still don't have a user, redirect to login
    console.log('PrivateRoute - No user found, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // If we have a user or auth hasn't been checked yet, render children
  console.log('PrivateRoute - User authenticated, rendering children');
  return <>{children}</>;
}