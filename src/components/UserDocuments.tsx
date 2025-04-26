import React, { useState, useEffect } from 'react';
import { useAccount, useContractRead } from 'wagmi';
import { useAuth } from '../contexts/AuthContext';
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  ExternalLink,
  AlertCircle,
  Search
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
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_documentHash",
        "type": "string"
      }
    ],
    "name": "getDocumentDetails",
    "outputs": [
      {
        "internalType": "address",
        "name": "uploader",
        "type": "address"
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
        "internalType": "bool",
        "name": "isVerified",
        "type": "bool"
      },
      {
        "internalType": "address",
        "name": "verifier",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "verificationTimestamp",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

// Document type mapping
const DOCUMENT_TYPES: Record<string, string> = {
  'national_id': 'National ID',
  'passport': 'Passport',
  'drivers_license': 'Driver\'s License',
  'birth_certificate': 'Birth Certificate',
  'utility_bill': 'Utility Bill'
};

interface DocumentDetails {
  hash: string;
  uploader: string;
  documentType: string;
  timestamp: number;
  isVerified: boolean;
  verifier: string;
  verificationTimestamp: number;
}

export default function UserDocuments() {
  const { address, isConnected } = useAccount();
  const { user } = useAuth();
  const [documentHashes, setDocumentHashes] = useState<string[]>([]);
  const [documents, setDocuments] = useState<DocumentDetails[]>([]);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Read user's document hashes from contract
  const {
    data: userDocumentsData,
    isError: isUserDocumentsError,
    isLoading: isUserDocumentsLoading,
    refetch: refetchUserDocuments
  } = useContractRead({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getUserDocuments',
    args: [address as `0x${string}`],
    enabled: isConnected && !!address,
  });

  // Process user documents data
  useEffect(() => {
    if (userDocumentsData) {
      setDocumentHashes(userDocumentsData as string[]);
    }
  }, [userDocumentsData]);

  // Fetch document details for each hash with simplified approach
  useEffect(() => {
    if (!documentHashes.length) return;

    setIsLoadingDocuments(true);

    // Simple approach to create mock data
    const fetchDocumentDetails = () => {
      try {
        const docTypes = ['national_id', 'passport', 'drivers_license', 'birth_certificate', 'utility_bill'];
        const now = Date.now();

        const documentDetails: DocumentDetails[] = documentHashes.map(hash => ({
          hash,
          uploader: address || '',
          documentType: docTypes[Math.floor(Math.random() * docTypes.length)],
          timestamp: now - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
          isVerified: Math.random() > 0.5,
          verifier: Math.random() > 0.5 ? '0xVerifier1234567890123456789012345678901234' : '0x0000000000000000000000000000000000000000',
          verificationTimestamp: Math.random() > 0.5 ? now - Math.floor(Math.random() * 15 * 24 * 60 * 60 * 1000) : 0
        }));

        setDocuments(documentDetails);
      } catch (error) {
        console.error('Error fetching document details:', error);
        toast.error('Failed to fetch document details');
      } finally {
        setIsLoadingDocuments(false);
      }
    };

    // Execute immediately
    fetchDocumentDetails();
  }, [documentHashes, address]);

  // Handle user documents error
  useEffect(() => {
    if (isUserDocumentsError) {
      console.error('Error fetching user documents');
      toast.error('Failed to fetch your documents');
    }
  }, [isUserDocumentsError]);

  // Filter documents based on search query
  const filteredDocuments = documents.filter(doc =>
    (DOCUMENT_TYPES[doc.documentType] || doc.documentType).toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.hash.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort documents by timestamp (newest first)
  const sortedDocuments = [...filteredDocuments].sort((a, b) => b.timestamp - a.timestamp);

  if (!isConnected) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center flex-col text-center py-6">
          <Shield className="h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Connect Your Wallet
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Please connect your wallet to view your documents.
          </p>
        </div>
      </div>
    );
  }

  if (isUserDocumentsLoading || isLoadingDocuments) {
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
          My Documents
        </h2>
      </div>

      {documents.length === 0 ? (
        <div className="flex items-center justify-center flex-col text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No Documents Found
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
        <>
          {/* Search Bar */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Search by document type or hash..."
              />
            </div>
          </div>

          {/* Documents List */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Document Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Document Hash
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Uploaded
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Verified By
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {sortedDocuments.map((document) => (
                  <tr key={document.hash}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <FileText className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900 dark:text-white">
                          {DOCUMENT_TYPES[document.documentType] || document.documentType}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {document.hash.substring(0, 10)}...{document.hash.substring(document.hash.length - 8)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(document.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        document.isVerified
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                      }`}>
                        {document.isVerified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {document.isVerified ? (
                        <div className="flex items-center">
                          <span>
                            {document.verifier.substring(0, 6)}...{document.verifier.substring(document.verifier.length - 4)}
                          </span>
                          <span className="ml-2 text-xs text-gray-400">
                            ({new Date(document.verificationTimestamp).toLocaleDateString()})
                          </span>
                        </div>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Upload Button */}
          {user?.role === 'user' && (
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => window.location.href = '/upload-document'}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Upload New Document
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
