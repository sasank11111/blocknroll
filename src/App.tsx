import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Header from './components/Header';
import { WagmiConfig } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from './config/wagmi';
import { Toaster } from 'react-hot-toast';

// Import components directly to ensure they load immediately
import Home from './components/Home';
import SimpleDashboard from './components/SimpleDashboard';

// Lazy load other components for better performance
const Auth = lazy(() => import('./components/Auth'));
const LearnMore = lazy(() => import('./components/LearnMore'));

// Loading component for Suspense fallback
const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-crypto-emerald"></div>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
      staleTime: 60000, // 1 minute
    },
  },
});

export default function App() {
  return (
    <WagmiConfig config={config}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <Router>
              <div className="min-h-screen bg-quantum-white dark:bg-black-hole">
                <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
                <Header />
                <Routes>
                  {/* Home component is loaded eagerly */}
                  <Route path="/" element={<Home />} />

                  {/* Other routes are lazy loaded */}
                  <Route path="/login" element={
                    <Suspense fallback={<LoadingFallback />}>
                      <Auth />
                    </Suspense>
                  } />
                  <Route path="/signup" element={
                    <Suspense fallback={<LoadingFallback />}>
                      <Auth />
                    </Suspense>
                  } />
                  <Route path="/learn-more" element={
                    <Suspense fallback={<LoadingFallback />}>
                      <LearnMore />
                    </Suspense>
                  } />
                  <Route
                    path="/dashboard"
                    element={<SimpleDashboard />}
                  />
                    <Route
                      path="/upload-document"
                      element={<SimpleDashboard />}
                    />
                    <Route
                      path="/documents"
                      element={<SimpleDashboard />}
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </Router>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </WagmiConfig>
  );
}