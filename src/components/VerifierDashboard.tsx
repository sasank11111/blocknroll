import React, { useState, useEffect } from 'react';
import { useAccount, useContractRead, useContractWrite, usePrepareContractWrite } from 'wagmi';
import { useAuth } from '../contexts/AuthContext';
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  FileText,
  Search,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// Contract constants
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
    "name": "verifyIdentity",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "verifiedIdentities",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

// Mock data for pending verification requests
// In a real implementation, these would come from your backend or smart contract
const MOCK_VERIFICATION_REQUESTS = [
  {
    id: '1',
    uploaderAddress: '0x1234567890123456789012345678901234567890',
    uploaderEmail: 'uploader1@example.com',
    documentHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    documentType: 'National ID',
    timestamp: new Date().getTime() - 86400000, // 1 day ago
    status: 'pending'
  },
  {
    id: '2',
    uploaderAddress: '0x0987654321098765432109876543210987654321',
    uploaderEmail: 'uploader2@example.com',
    documentHash: '0x0987654321abcdef0987654321abcdef0987654321abcdef0987654321abcdef',
    documentType: 'Passport',
    timestamp: new Date().getTime() - 43200000, // 12 hours ago
    status: 'pending'
  },
  {
    id: '3',
    uploaderAddress: '0xaabbccddeeffaabbccddeeffaabbccddeeffaabb',
    uploaderEmail: 'uploader3@example.com',
    documentHash: '0xaabbccddeeffaabbccddeeffaabbccddeeffaabbccddeeffaabbccddeeffaabb',
    documentType: 'Driver License',
    timestamp: new Date().getTime() - 7200000, // 2 hours ago
    status: 'pending'
  }
];

interface VerificationRequest {
  id: string;
  uploaderAddress: string;
  uploaderEmail: string;
  documentHash: string;
  documentType: string;
  timestamp: number;
  status: 'pending' | 'verified' | 'rejected';
}

export default function VerifierDashboard() {
  const { address, isConnected } = useAccount();
  const { user } = useAuth();
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Load verification requests
  useEffect(() => {
    // In a real implementation, you would fetch these from your backend or smart contract
    setVerificationRequests(MOCK_VERIFICATION_REQUESTS);
  }, []);

  // Filter verification requests based on search query
  const filteredRequests = verificationRequests.filter(request => 
    request.uploaderEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
    request.uploaderAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
    request.documentHash.toLowerCase().includes(searchQuery.toLowerCase()) ||
    request.documentType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Prepare contract write for identity verification
  const { config: verifyConfig } = usePrepareContractWrite({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'verifyIdentity',
    args: selectedRequest ? [selectedRequest.uploaderAddress as `0x${string}`] : undefined,
    enabled: !!selectedRequest && isConnected,
  });

  // Contract write hook for verification
  const { write: verifyIdentity } = useContractWrite(verifyConfig);

  // Handle verification
  const handleVerify = async (request: VerificationRequest) => {
    if (!isConnected || user?.role !== 'verifier') {
      toast.error('You must be connected as a verifier to perform this action');
      return;
    }

    setSelectedRequest(request);
    setShowModal(true);
  };

  // Confirm verification
  const confirmVerification = async () => {
    if (!selectedRequest || !verifyIdentity) return;

    setIsVerifying(true);
    try {
      // Call smart contract to verify identity
      await verifyIdentity();

      // Update local state
      setVerificationRequests(prev => 
        prev.map(req => 
          req.id === selectedRequest.id 
            ? { ...req, status: 'verified' } 
            : req
        )
      );

      toast.success('Identity verified successfully');
      setShowModal(false);
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Failed to verify identity. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Reject verification
  const handleReject = async (request: VerificationRequest) => {
    setSelectedRequest(request);
    setIsRejecting(true);

    try {
      // In a real implementation, you would call your smart contract or backend
      // For now, we'll just update the local state
      setVerificationRequests(prev => 
        prev.map(req => 
          req.id === request.id 
            ? { ...req, status: 'rejected' } 
            : req
        )
      );

      toast.success('Verification request rejected');
    } catch (error) {
      console.error('Rejection error:', error);
      toast.error('Failed to reject verification. Please try again.');
    } finally {
      setIsRejecting(false);
      setSelectedRequest(null);
    }
  };

  // Check if user is a verifier
  if (user?.role !== 'verifier') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center p-8 max-w-md">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            You must be a verifier to access this dashboard. Please contact an administrator if you believe this is an error.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Verifier Dashboard
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Verify the identity of uploaders and their documents
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {!isConnected && (
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-500">Connect your wallet to verify identities</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Search by email, address, document hash, or type..."
            />
          </div>
        </div>

        {/* Verification Requests */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              Pending Verification Requests
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Uploader
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Document Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Document Hash
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredRequests.length > 0 ? (
                  filteredRequests.map((request) => (
                    <tr key={request.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-full">
                            <User className="h-6 w-6 text-gray-500 dark:text-gray-400" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {request.uploaderEmail}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {request.uploaderAddress.substring(0, 6)}...{request.uploaderAddress.substring(request.uploaderAddress.length - 4)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FileText className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900 dark:text-white">{request.documentType}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {request.documentHash.substring(0, 10)}...{request.documentHash.substring(request.documentHash.length - 8)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(request.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          request.status === 'verified'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                            : request.status === 'rejected'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                        }`}>
                          {request.status === 'verified' 
                            ? 'Verified' 
                            : request.status === 'rejected'
                            ? 'Rejected'
                            : 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {request.status === 'pending' && (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleVerify(request)}
                              disabled={!isConnected || isVerifying}
                              className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => handleReject(request)}
                              disabled={isRejecting}
                              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {request.status === 'verified' && (
                          <div className="flex items-center text-green-600 dark:text-green-400">
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Verified
                          </div>
                        )}
                        {request.status === 'rejected' && (
                          <div className="flex items-center text-red-600 dark:text-red-400">
                            <XCircle className="h-4 w-4 mr-1" />
                            Rejected
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                      No verification requests found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Verification Confirmation Modal */}
      {showModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Confirm Identity Verification
            </h3>
            <div className="mb-6">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                You are about to verify the identity of the following uploader:
              </p>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                <div className="mb-2">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Email:</span>
                  <span className="ml-2 text-sm text-gray-900 dark:text-white">{selectedRequest.uploaderEmail}</span>
                </div>
                <div className="mb-2">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Address:</span>
                  <span className="ml-2 text-sm text-gray-900 dark:text-white">{selectedRequest.uploaderAddress}</span>
                </div>
                <div className="mb-2">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Document Type:</span>
                  <span className="ml-2 text-sm text-gray-900 dark:text-white">{selectedRequest.documentType}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Document Hash:</span>
                  <span className="ml-2 text-sm text-gray-900 dark:text-white">
                    {selectedRequest.documentHash.substring(0, 10)}...{selectedRequest.documentHash.substring(selectedRequest.documentHash.length - 8)}
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-4">
                This action will call the smart contract to verify this uploader's identity. This action cannot be undone.
              </p>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                onClick={confirmVerification}
                disabled={isVerifying || !verifyIdentity}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isVerifying ? 'Verifying...' : 'Confirm Verification'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
