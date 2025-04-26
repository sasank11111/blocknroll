import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useLocation } from 'react-router-dom';
import { Shield, FileText, CheckCircle, XCircle, Clock, Wifi, WifiOff, Upload, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import DocumentVerification from './DocumentVerification';
import IdentityVerificationStatus from './IdentityVerificationStatus';
import UserDocuments from './UserDocuments';
import UploaderVerificationRequest from './UploaderVerificationRequest';

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOfflineWarning, setShowOfflineWarning] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'status' | 'documents' | 'upload' | 'verify'>('status');

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('You are back online');
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineWarning(true);
      toast.error('You are offline. Some features may be limited.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check initial status
    if (!navigator.onLine) {
      setShowOfflineWarning(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle errors in child components
  const handleError = (error: string) => {
    setLoadError(error);
    toast.error(error);
  };

  // Get location state for active tab
  const location = useLocation();

  // Set active tab based on location state or user role
  useEffect(() => {
    const state = location.state as { activeTab?: 'status' | 'documents' | 'upload' | 'verify' };

    if (state?.activeTab) {
      // If tab is specified in location state, use that
      setActiveTab(state.activeTab);
    } else if (user?.role === 'verifier') {
      // Default to verify tab for verifiers
      setActiveTab('verify');
    }
  }, [location.state, user?.role]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Welcome, {user?.email}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                {user?.role === 'verifier' ? 'Document Verifier' : 'Document Uploader'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {!isConnected && (
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-500">Connect your wallet to get started</span>
                </div>
              )}
              <div className="flex items-center space-x-2">
                {isOnline ? (
                  <Wifi className="h-5 w-5 text-green-500" />
                ) : (
                  <WifiOff className="h-5 w-5 text-red-500" />
                )}
                <span className={`text-sm ${isOnline ? 'text-green-500' : 'text-red-500'}`}>
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Offline Warning */}
        {showOfflineWarning && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <WifiOff className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  You are currently offline. Some features may be limited or unavailable.
                </p>
              </div>
              <div className="ml-auto pl-3">
                <div className="-mx-1.5 -my-1.5">
                  <button
                    onClick={() => setShowOfflineWarning(false)}
                    className="inline-flex bg-yellow-50 rounded-md p-1.5 text-yellow-500 hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-600"
                  >
                    <span className="sr-only">Dismiss</span>
                    <XCircle className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {loadError && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <XCircle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{loadError}</p>
              </div>
              <div className="ml-auto pl-3">
                <div className="-mx-1.5 -my-1.5">
                  <button
                    onClick={() => setLoadError(null)}
                    className="inline-flex bg-red-50 rounded-md p-1.5 text-red-500 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600"
                  >
                    <span className="sr-only">Dismiss</span>
                    <XCircle className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-t-lg shadow-lg p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex space-x-4 overflow-x-auto pb-2">
            <button
              onClick={() => setActiveTab('status')}
              className={`px-4 py-2 rounded-md flex items-center space-x-2 ${
                activeTab === 'status'
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <User className="h-5 w-5" />
              <span>Identity Status</span>
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`px-4 py-2 rounded-md flex items-center space-x-2 ${
                activeTab === 'documents'
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <FileText className="h-5 w-5" />
              <span>My Documents</span>
            </button>
            {user?.role === 'user' && (
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-4 py-2 rounded-md flex items-center space-x-2 ${
                  activeTab === 'upload'
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Upload className="h-5 w-5" />
                <span>Upload Document</span>
              </button>
            )}
            <button
              onClick={() => setActiveTab('verify')}
              className={`px-4 py-2 rounded-md flex items-center space-x-2 ${
                activeTab === 'verify'
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <CheckCircle className="h-5 w-5" />
              <span>Verify Documents</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white dark:bg-gray-800 rounded-b-lg shadow-lg p-6">
          {!isOnline ? (
            <div className="text-center py-8">
              <WifiOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Offline Mode</h3>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Identity verification features require an internet connection.
                Please connect to the internet to access these features.
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'status' && <IdentityVerificationStatus />}
              {activeTab === 'documents' && <UserDocuments />}
              {activeTab === 'upload' && user?.role === 'user' && <UploaderVerificationRequest />}
              {activeTab === 'verify' && <DocumentVerification onError={handleError} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}