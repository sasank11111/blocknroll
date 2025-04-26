import React, { useState, useCallback, useEffect } from 'react';
import { useAccount, useContractWrite, useContractRead, useWaitForTransaction } from 'wagmi';
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Shield,
  Search,
  Download,
  Eye,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ethers } from 'ethers';
import { Hash, TransactionReceipt } from 'viem';
import { toast } from 'react-hot-toast';

// Contract ABI and address
const CONTRACT_ADDRESS = '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';
const CONTRACT_ABI = [
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_documentHash",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_documentType",
        "type": "string"
      }
    ],
    "name": "storeDocumentHash",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_documentHash",
        "type": "string"
      }
    ],
    "name": "verifyDocument",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_documentHash",
        "type": "string"
      }
    ],
    "name": "getDocument",
    "outputs": [
      {
        "components": [
          {
            "internalType": "string",
            "name": "documentHash",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "documentType",
            "type": "string"
          },
          {
            "internalType": "uint256",
            "name": "timestamp",
            "type": "uint256"
          },
          {
            "internalType": "address",
            "name": "uploader",
            "type": "address"
          },
          {
            "internalType": "bool",
            "name": "isVerified",
            "type": "bool"
          },
          {
            "internalType": "address",
            "name": "verifier",
            "type": "address"
          }
        ],
        "internalType": "struct DocumentVerification.Document",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

interface Document {
  id: string;
  type: string;
  status: 'pending' | 'verified' | 'failed';
  timestamp: string;
  hash: string;
  txHash: string;
  blockNumber: bigint;
  verificationCount: number;
  lastVerified: string | null;
  expiryDate: string | null;
  uploaderAddress: string;
  verifierAddress: string | null;
}

interface ContractWriteResult {
  hash: Hash;
  wait: () => Promise<TransactionReceipt>;
}

interface DocumentVerificationProps {
  onError?: (error: string) => void;
}

export default function DocumentVerification({ onError }: DocumentVerificationProps) {
  const { address, isConnected } = useAccount();
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documents, setDocuments] = useState<Array<{
    hash: string;
    status: 'pending' | 'verified';
  }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [wagmiError, setWagmiError] = useState<boolean>(false);

  // Check if we're online
  const isOnline = navigator.onLine;

  // Add a useEffect to handle initial loading and errors
  useEffect(() => {
    console.log('DocumentVerification component mounted');

    // Set a timeout to stop loading after a few seconds
    const timer = setTimeout(() => {
      setLoading(false);
      console.log('DocumentVerification finished loading');

      // Check if we have a wallet connection
      if (!isConnected && !address) {
        console.log('No wallet connection detected');
        setWagmiError(true);

        if (onError) {
          onError('Wallet connection not available. Some features may be limited.');
        }
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isConnected, address, onError]);

  // Contract write functions with transaction handling
  const {
    data: uploadData,
    write: uploadDocument,
    isLoading: isUploading,
    error: uploadError
  } = useContractWrite({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'storeDocumentHash',
  });

  const {
    data: verifyData,
    write: verifyDocument,
    isLoading: isVerifying,
    error: verifyError
  } = useContractWrite({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'verifyDocument',
  });

  // Wait for transactions
  const { isLoading: isUploadPending, isSuccess: isUploadSuccess, error: uploadTxError } = useWaitForTransaction({
    hash: uploadData?.hash,
  });

  const { isLoading: isVerifyPending, isSuccess: isVerifySuccess, error: verifyTxError } = useWaitForTransaction({
    hash: verifyData?.hash,
  });

  // Contract read function
  const { data: document, error: readError } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getDocument',
    args: [documents[0]?.hash],
    enabled: documents.length > 0,
  });

  // Calculate SHA-256 hash of a file
  const calculateHash = async (file: File): Promise<string> => {
    try {
      const buffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      return `0x${hashHex}`;
    } catch (err) {
      console.error('Error calculating hash:', err);
      throw new Error('Failed to calculate document hash');
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
    }
  };

  // Handle errors from contract interactions
  useEffect(() => {
    const contractError = uploadError || verifyError || uploadTxError || verifyTxError || readError;

    if (contractError) {
      const errorMessage = contractError.message || 'An error occurred with blockchain interaction';
      console.error('Contract error:', errorMessage);
      setError(errorMessage);

      if (onError) {
        onError(errorMessage);
      }

      // Show toast only for new errors
      toast.error(errorMessage);
    }
  }, [uploadError, verifyError, uploadTxError, verifyTxError, readError, onError]);

  const handleUpload = async () => {
    if (!selectedFile || !address) {
      if (!selectedFile) {
        const errorMsg = 'Please select a file first';
        setError(errorMsg);
        toast.error(errorMsg);
        return;
      }

      if (!address) {
        const errorMsg = 'Please connect your wallet first';
        setError(errorMsg);
        toast.error(errorMsg);
        return;
      }

      return;
    }

    if (!isOnline) {
      const errorMsg = 'Cannot upload documents while offline';
      setError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    try {
      setError(null);
      const hash = await calculateHash(selectedFile);

      const tx = await uploadDocument({
        args: [hash as `0x${string}`, 'document'],
      });

      await isUploadPending;

      setDocuments(prev => [...prev, {
        hash: hash,
        status: 'pending'
      }]);

      setSelectedFile(null);
      toast.success('Document uploaded successfully!');
    } catch (err) {
      console.error('Error uploading document:', err);
      const errorMsg = err instanceof Error ? err.message : 'Failed to upload document';
      setError(errorMsg);
      toast.error(errorMsg);

      if (onError) {
        onError(errorMsg);
      }
    }
  };

  const handleVerify = async (documentHash: string) => {
    if (!address) {
      const errorMsg = 'Please connect your wallet first';
      setError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    if (!isOnline) {
      const errorMsg = 'Cannot verify documents while offline';
      setError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    try {
      setError(null);
      const tx = await verifyDocument({
        args: [documentHash as `0x${string}`],
      });

      await isVerifyPending;

      setDocuments(prev => prev.map(doc =>
        doc.hash === documentHash
          ? { ...doc, status: 'verified' }
          : doc
      ));

      toast.success('Document verified successfully!');
    } catch (err) {
      console.error('Error verifying document:', err);
      const errorMsg = err instanceof Error ? err.message : 'Failed to verify document';
      setError(errorMsg);
      toast.error(errorMsg);

      if (onError) {
        onError(errorMsg);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'text-green-500';
      case 'pending':
        return 'text-blue-500';
      case 'failed':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-5 w-5" />;
      case 'pending':
        return <Clock className="h-5 w-5" />;
      case 'failed':
        return <XCircle className="h-5 w-5" />;
      default:
        return <Shield className="h-5 w-5" />;
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-crypto-emerald mb-4"></div>
        <p className="text-gray-600 dark:text-gray-300">Loading document verification...</p>
      </div>
    );
  }

  // Show error state for wallet connection issues
  if (wagmiError) {
    return (
      <div className="space-y-8">
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Shield className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Wallet connection not available. Some features may be limited.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Document Verification</h2>
          <p className="text-gray-600 mb-4">
            Connect your wallet to access full document verification features.
          </p>

          {/* Simple document list without blockchain features */}
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-2">Your Documents</h3>
            <p className="text-gray-500 italic">No documents found</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Document Upload Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Upload Document</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Document
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
        </div>
        <button
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? 'Uploading...' : 'Upload Document'}
        </button>
      </div>

      {/* Document List Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Document History</h2>
        <div className="overflow-x-auto">
          {documents.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Document Hash
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {documents.map((doc) => (
                  <tr key={doc.hash}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {doc.hash}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          doc.status === 'verified'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {doc.status === 'verified' ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleVerify(doc.hash)}
                        disabled={doc.status === 'verified'}
                        className="text-blue-600 hover:text-blue-900 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {doc.status === 'verified' ? 'Verified' : 'Verify'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500 italic py-4">No documents uploaded yet</p>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-md">
          {error}
        </div>
      )}
    </div>
  );
}