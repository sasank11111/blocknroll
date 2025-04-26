import React, { useState, useEffect } from 'react';
import { useAccount, useContractRead } from 'wagmi';
import { useAuth } from '../contexts/AuthContext';
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  User,
  FileText,
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// Contract constants - would come from environment variables in production
const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';
const CONTRACT_ABI = [
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      }
    ],
    "name": "isIdentityVerified",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      }
    ],
    "name": "getIdentityDetails",
    "outputs": [
      {
        "internalType": "bool",
        "name": "exists",
        "type": "bool"
      },
      {
        "internalType": "bool",
        "name": "isVerified",
        "type": "bool"
      },
      {
        "internalType": "uint256",
        "name": "verifiersCount",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "documentsCount",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "lastUpdated",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      }
    ],
    "name": "getUserDocuments",
    "outputs": [
      {
        "internalType": "string[]",
        "name": "",
        "type": "string[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

interface IdentityDetails {
  exists: boolean;
  isVerified: boolean;
  verifiersCount: number;
  documentsCount: number;
  lastUpdated: number;
}

export default function IdentityVerificationStatus() {
  const { address, isConnected } = useAccount();
  const { user } = useAuth();
  const [identityDetails, setIdentityDetails] = useState<IdentityDetails | null>(null);

  // Read identity verification status from contract
  const {
    data: verificationData,
    isError: isVerificationError,
    isLoading: isVerificationLoading,
    refetch: refetchVerification
  } = useContractRead({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getIdentityDetails',
    args: [address as `0x${string}`],
    enabled: isConnected && !!address,
  });

  // Process verification data
  useEffect(() => {
    if (verificationData) {
      const [exists, isVerified, verifiersCount, documentsCount, lastUpdated] = verificationData as [boolean, boolean, bigint, bigint, bigint];

      setIdentityDetails({
        exists,
        isVerified,
        verifiersCount: Number(verifiersCount),
        documentsCount: Number(documentsCount),
        lastUpdated: Number(lastUpdated)
      });
    }
  }, [verificationData]);

  // Handle verification errors
  useEffect(() => {
    if (isVerificationError) {
      console.error('Error fetching verification status');
      toast.error('Failed to fetch verification status');
    }
  }, [isVerificationError]);

  // Disable automatic refreshing to improve performance
  // We'll only fetch data when the component mounts

  if (!isConnected) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center flex-col text-center py-6">
          <Shield className="h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Connect Your Wallet
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Please connect your wallet to view your identity verification status.
          </p>
        </div>
      </div>
    );
  }

  if (isVerificationLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center py-6">
          <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white">
          Identity Verification Status
        </h2>
      </div>

      <div className="p-6">
        {!identityDetails?.exists ? (
          <div className="flex items-center justify-center flex-col text-center py-6">
            <AlertCircle className="h-12 w-12 text-yellow-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Identity Not Found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              You haven't uploaded any documents for identity verification yet.
            </p>
            {user?.role === 'user' && (
              <button
                onClick={() => window.location.href = '/upload-document'}
                className="mt-4 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Upload Document
              </button>
            )}
          </div>
        ) : (
          <div>
            {/* Status Card */}
            <div className={`rounded-lg p-6 mb-6 ${
              identityDetails.isVerified
                ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
            }`}>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  {identityDetails.isVerified ? (
                    <CheckCircle className="h-6 w-6 text-green-500 dark:text-green-400" />
                  ) : (
                    <Clock className="h-6 w-6 text-yellow-500 dark:text-yellow-400" />
                  )}
                </div>
                <div className="ml-3">
                  <h3 className={`text-lg font-medium ${
                    identityDetails.isVerified
                      ? 'text-green-800 dark:text-green-300'
                      : 'text-yellow-800 dark:text-yellow-300'
                  }`}>
                    {identityDetails.isVerified
                      ? 'Identity Verified'
                      : 'Verification Pending'}
                  </h3>
                  <div className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    <p>
                      {identityDetails.isVerified
                        ? 'Your identity has been verified by authorized verifiers.'
                        : 'Your identity verification is pending. Please wait for a verifier to review your documents.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                Identity Details
              </h4>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Wallet Address</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {address?.substring(0, 6)}...{address?.substring(address.length - 4)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Documents Uploaded</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {identityDetails.documentsCount}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Verifiers</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {identityDetails.verifiersCount}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Last Updated</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(identityDetails.lastUpdated * 1000).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            {user?.role === 'user' && (
              <div className="mt-6 flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0">
                <button
                  onClick={() => window.location.href = '/upload-document'}
                  className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Upload New Document
                </button>
                <button
                  onClick={() => window.location.href = '/documents'}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  View My Documents
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
