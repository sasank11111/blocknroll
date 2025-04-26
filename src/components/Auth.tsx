import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, Loader } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { auth } from '../config/firebase';

export default function Auth() {
  // Check if we're on the signup route
  const location = useLocation();
  const isSignupRoute = location.pathname === '/signup';

  // Add Toaster for notifications
  const [isLogin, setIsLogin] = useState(!isSignupRoute); // Default based on route
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role] = useState<'user'>('user'); // Fixed as 'user' (uploader) role
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const { login, signup, authStage } = useAuth();
  const navigate = useNavigate();

  // Reset error when switching between login and signup
  useEffect(() => {
    setError(null);
  }, [isLogin]);

  // Check if user is already authenticated and redirect if needed
  useEffect(() => {
    const checkAuth = async () => {
      // Check if we have a current Firebase user
      if (auth.currentUser) {
        console.log('User already authenticated, redirecting to dashboard');
        window.location.href = '/dashboard';
        return;
      }

      // Check localStorage as fallback
      const storedEmail = localStorage.getItem('auth_email');
      const storedUid = localStorage.getItem('auth_uid');

      if (storedEmail && storedUid) {
        console.log('Found stored auth data, attempting to use it');
        try {
          // Try to get current user
          const currentUser = auth.currentUser;
          if (currentUser) {
            console.log('User authenticated from stored data');
            window.location.href = '/dashboard';
            return;
          }
        } catch (e) {
          console.error('Error checking stored auth:', e);
          // Continue to login form
        }
      }
    };

    checkAuth();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (isLogin) {
        // Login flow - simplified
        console.log('Attempting login for:', email);
        try {
          // Try normal login
          const user = await login(email, password);
          console.log('Login successful, user:', user);

          // Store authentication info in localStorage
          localStorage.setItem('auth_email', email);
          localStorage.setItem('auth_uid', user.id);

          // Force navigation to dashboard immediately
          console.log('Navigating to dashboard...');
          // Use direct URL construction for absolute certainty
          const baseUrl = window.location.origin;
          window.location.href = `${baseUrl}/dashboard`;
        } catch (loginErr) {
          console.error('Login error:', loginErr);
          throw loginErr;
        }
      } else {
        // Signup flow
        console.log('Attempting signup for:', email);
        try {
          const user = await signup(email, password, role);
          console.log('Signup successful, user:', user);

          // Store authentication info in localStorage
          localStorage.setItem('auth_email', email);
          localStorage.setItem('auth_uid', user.id);

          // Show success message instead of redirecting
          setSignupSuccess(true);
          setIsSubmitting(false);

          // Clear form
          setEmail('');
          setPassword('');
          setName('');

          // Automatically switch to login after successful signup
          setTimeout(() => {
            setIsLogin(true);
            setSignupSuccess(false);
          }, 3000);

          return; // Exit early to prevent further processing
        } catch (signupErr) {
          console.error('Signup error:', signupErr);
          throw signupErr;
        }
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-quantum-white dark:bg-black-hole flex items-center justify-center p-4">
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-dark-matter rounded-lg shadow-lg p-8 space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-black-hole dark:text-quantum-white">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="mt-2 text-deep-space dark:text-photon-gray">
              {isLogin ? 'Sign in to your account' : 'Sign up to get started'}
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-lg bg-error/10 text-error text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div className="space-y-2">
                  <label htmlFor="name" className="block text-sm font-medium text-black-hole dark:text-quantum-white">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-deep-space dark:text-photon-gray" />
                    </div>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="block w-full pl-10 pr-3 py-2 border border-deep-space/20 rounded-lg bg-white dark:bg-dark-matter text-black-hole dark:text-quantum-white placeholder-deep-space/50 focus:outline-none focus:ring-2 focus:ring-crypto-emerald focus:border-transparent"
                      placeholder="Enter your name"
                    />
                  </div>
                </div>
                {/* Role selection removed - all users are now 'Uploaders' by default */}
              </>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-black-hole dark:text-quantum-white">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-deep-space dark:text-photon-gray" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="block w-full pl-10 pr-3 py-2 border border-deep-space/20 rounded-lg bg-white dark:bg-dark-matter text-black-hole dark:text-quantum-white placeholder-deep-space/50 focus:outline-none focus:ring-2 focus:ring-crypto-emerald focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-black-hole dark:text-quantum-white">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-deep-space dark:text-photon-gray" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="block w-full pl-10 pr-10 py-2 border border-deep-space/20 rounded-lg bg-white dark:bg-dark-matter text-black-hole dark:text-quantum-white placeholder-deep-space/50 focus:outline-none focus:ring-2 focus:ring-crypto-emerald focus:border-transparent"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-deep-space dark:text-photon-gray" />
                  ) : (
                    <Eye className="h-5 w-5 text-deep-space dark:text-photon-gray" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-crypto-emerald hover:bg-crypto-emerald/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-crypto-emerald disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <Loader className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  {authStage === 'authenticating' && 'Authenticating...'}
                  {authStage === 'fetching-profile' && 'Loading profile...'}
                  {authStage === 'creating-account' && 'Creating account...'}
                  {authStage === 'creating-profile' && 'Setting up profile...'}
                  {!authStage && (isLogin ? 'Signing in...' : 'Signing up...')}
                </>
              ) : (
                isLogin ? 'Sign In' : 'Sign Up'
              )}
            </button>
          </form>

          {signupSuccess ? (
            <div className="p-4 rounded-lg bg-green-50 text-green-700 text-sm">
              Account created successfully! You can now sign in with your credentials.
            </div>
          ) : (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                disabled={isSubmitting}
                className="text-sm text-deep-space dark:text-photon-gray hover:text-black-hole dark:hover:text-quantum-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}