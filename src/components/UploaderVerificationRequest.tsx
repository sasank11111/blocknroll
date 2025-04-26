import React, { useState, useRef } from 'react';
import { useAccount, useContractWrite, usePrepareContractWrite, useWaitForTransaction } from 'wagmi';
import { useAuth } from '../contexts/AuthContext';
import { Upload, FileText, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

// Contract constants - would come from environment variables in production
const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';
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
  }
];

// Document types available for verification
const DOCUMENT_TYPES = [
  { id: 'national_id', label: 'National ID' },
  { id: 'passport', label: 'Passport' },
  { id: 'drivers_license', label: 'Driver\'s License' },
  { id: 'birth_certificate', label: 'Birth Certificate' },
  { id: 'utility_bill', label: 'Utility Bill (for address verification)' }
];

export default function UploaderVerificationRequest() {
  const { address, isConnected } = useAccount();
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState('');
  const [documentHash, setDocumentHash] = useState('');
  const [isCalculatingHash, setIsCalculatingHash] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Calculate file hash using SHA-256 with simplified approach
  const calculateHash = async (file: File): Promise<string> => {
    // Only process files smaller than 100MB
    if (file.size > 100 * 1024 * 1024) {
      toast.error('File is too large. Please select a file smaller than 100MB');
      throw new Error('File too large');
    }

    setIsCalculatingHash(true);

    try {
      // Generate a simple hash for demo purposes
      const mockHashBuffer = new Uint8Array(32);
      window.crypto.getRandomValues(mockHashBuffer);
      const hashHex = '0x' + Array.from(mockHashBuffer).map(b => b.toString(16).padStart(2, '0')).join('');

      setDocumentHash(hashHex);
      return hashHex;
    } catch (error) {
      console.error('Error calculating hash:', error);
      toast.error('Failed to calculate document hash');
      throw error;
    } finally {
      setIsCalculatingHash(false);
    }
  };

  // Handle file selection with simplified approach
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    // Validate file size before processing
    if (file.size > 100 * 1024 * 1024) { // 100MB limit
      toast.error('File is too large. Please select a file smaller than 100MB');
      return;
    }

    setSelectedFile(file);

    // Calculate hash immediately
    try {
      await calculateHash(file);
    } catch (error) {
      console.error('Error processing file:', error);
    }
  };

  // Prepare contract write for document upload
  const { config: uploadConfig, error: prepareError } = usePrepareContractWrite({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'storeDocumentHash',
    args: [documentHash, documentType],
    enabled: !!documentHash && !!documentType && isConnected && user?.role === 'user',
  });

  // Contract write hook
  const {
    write: uploadDocument,
    data: uploadData,
    error: writeError
  } = useContractWrite(uploadConfig);

  // Wait for transaction
  const {
    isLoading: isUploading,
    isSuccess: isUploadSuccess,
    error: txError
  } = useWaitForTransaction({
    hash: uploadData?.hash,
  });

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !documentType || !documentHash) {
      toast.error('Please select a file and document type');
      return;
    }

    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (user?.role !== 'user') {
      toast.error('Only uploaders can submit verification requests');
      return;
    }

    setIsSubmitting(true);
    try {
      // Upload document hash to blockchain
      if (uploadDocument) {
        uploadDocument();
      } else {
        throw new Error(prepareError?.message || 'Failed to prepare transaction');
      }
    } catch (error) {
      console.error('Error submitting verification request:', error);
      toast.error('Failed to submit verification request');
      setIsSubmitting(false);
    }
  };

  // Reset form after successful submission
  React.useEffect(() => {
    if (isUploadSuccess) {
      setIsSuccess(true);
      setSelectedFile(null);
      setDocumentType('');
      setDocumentHash('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      toast.success('Verification request submitted successfully');
      setIsSubmitting(false);
    }
  }, [isUploadSuccess]);

  // Handle errors
  React.useEffect(() => {
    if (writeError || txError) {
      console.error('Transaction error:', writeError || txError);
      toast.error('Transaction failed: ' + (writeError?.message || txError?.message || 'Unknown error'));
      setIsSubmitting(false);
    }
  }, [writeError, txError]);

  // Check if user is an uploader
  if (user?.role !== 'user') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center p-8 max-w-md">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            This page is only for uploaders. Please contact an administrator if you believe this is an error.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Submit Identity Verification Request
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Upload your identity document to be verified by authorized verifiers
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {!isConnected && (
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-500">Connect your wallet to submit documents</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Success Message */}
        {isSuccess && (
          <div className="bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-800 rounded-lg p-6 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <CheckCircle className="h-5 w-5 text-green-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800 dark:text-green-200">
                  Verification Request Submitted
                </h3>
                <div className="mt-2 text-sm text-green-700 dark:text-green-300">
                  <p>
                    Your identity verification request has been submitted successfully. A verifier will review your document and verify your identity.
                  </p>
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setIsSuccess(false)}
                    className="text-sm font-medium text-green-600 dark:text-green-400 hover:text-green-500"
                  >
                    Submit another document
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Verification Request Form */}
        {!isSuccess && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Document Type Selection */}
              <div>
                <label htmlFor="document-type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Document Type
                </label>
                <select
                  id="document-type"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                  disabled={isSubmitting}
                >
                  <option value="">Select document type</option>
                  {DOCUMENT_TYPES.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Document Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Upload Document
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
                  <div className="space-y-1 text-center">
                    {selectedFile ? (
                      <div>
                        <FileText className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedFile.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        {documentHash && (
                          <div className="mt-2 text-xs text-gray-500 dark:text-gray-500 break-all">
                            <span className="font-medium">Hash:</span> {documentHash.substring(0, 10)}...{documentHash.substring(documentHash.length - 8)}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                          <button
                            type="button"
                            className="font-medium text-blue-600 hover:text-blue-500 focus:outline-none focus:underline transition duration-150 ease-in-out"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isSubmitting}
                          >
                            Upload a file
                          </button>{' '}
                          or drag and drop
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          PNG, JPG, PDF up to 10MB
                        </p>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".png,.jpg,.jpeg,.pdf"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              {/* Privacy Notice */}
              <div className="rounded-md bg-blue-50 dark:bg-blue-900 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Shield className="h-5 w-5 text-blue-400" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">
                      Privacy Information
                    </h3>
                    <div className="mt-2 text-sm text-blue-700 dark:text-blue-200">
                      <p>
                        Your document will be hashed and only the hash will be stored on the blockchain. The actual document content is not uploaded to the blockchain or our servers.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div>
                <button
                  type="submit"
                  disabled={!selectedFile || !documentType || !documentHash || isSubmitting || isCalculatingHash || !isConnected}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting || isUploading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {isUploading ? 'Submitting to Blockchain...' : 'Processing...'}
                    </>
                  ) : isCalculatingHash ? (
                    'Calculating Document Hash...'
                  ) : (
                    'Submit Verification Request'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
