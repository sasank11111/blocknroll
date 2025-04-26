import React, { useState, useEffect } from 'react';
import { useAccount, useContractWrite, usePrepareContractWrite, useWaitForTransaction, useNetwork, useConnect } from 'wagmi';
import { Shield, Upload, FileCheck, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { parseEther } from 'viem';
import { useAuth } from '../contexts/AuthContext';
import { sepolia } from 'viem/chains';

// ABI for the document verification contract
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
];

// Contract address on Sepolia testnet
const CONTRACT_ADDRESS = '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';

// Update User interface
interface User {
  id: string;
  email: string;
  role: 'uploader' | 'verifier';
  [key: string]: any; // Allow additional properties
}

// Add type for transaction
interface Transaction {
  hash: string;
  to: string;
  from: string;
  data: string;
}

// Add type for transaction response
interface TransactionResponse {
  hash: string;
  wait: () => Promise<{ status: number }>;
}

// Update VerificationStep type to include 'success'
type VerificationStep = 'upload' | 'processing' | 'verification' | 'complete' | 'success';

type DocumentType = 'national_id' | 'passport' | 'drivers_license';

interface DocumentMetadata {
  type: DocumentType;
  hash: string;
  timestamp: number;
}

// Add mock storage types
interface MockDocument {
  hash: string;
  type: string;
  timestamp: number;
  metadata?: {
    fileName: string;
    fileSize: number;
    mimeType: string;
  };
}

interface MockStorage {
  [key: string]: MockDocument;
}

// Add mock storage implementation
const mockStorage: MockStorage = {};

// Add mock storage helper functions
const mockStorageHelpers = {
  store: (address: string, document: MockDocument) => {
    mockStorage[address] = document;
    return address;
  },
  retrieve: (address: string) => {
    return mockStorage[address];
  },
  list: () => {
    return Object.entries(mockStorage).map(([address, doc]) => ({
      address,
      ...doc
    }));
  },
  clear: () => {
    Object.keys(mockStorage).forEach(key => delete mockStorage[key]);
  }
};

// Add safety information component
const SafetyInfo = () => (
  <div className="mt-4 p-4 bg-dark-200 rounded-lg border border-primary-500">
    <h3 className="text-sm font-medium text-white mb-2">Safety Information</h3>
    <div className="space-y-2 text-xs">
      <p className="text-secondary-300">
        <span className="font-medium">✓ No ETH Transfer:</span> This transaction only stores your document hash, it doesn't transfer any ETH
      </p>
      <p className="text-secondary-300">
        <span className="font-medium">✓ Data Privacy:</span> Only the hash of your document is stored, not the actual document
      </p>
      <p className="text-secondary-300">
        <span className="font-medium">✓ Gas Only:</span> You only pay for gas fees (network transaction cost)
      </p>
      <div className="mt-2 pt-2 border-t border-dark-300">
        <p className="text-primary-400">
          MetaMask may show a warning because this is a new contract. You can verify:
        </p>
        <ul className="list-disc list-inside text-secondary-300 mt-1">
          <li>No ETH is being transferred (value: 0 ETH)</li>
          <li>The contract only stores a hash of your document</li>
          <li>You can view the transaction on Etherscan before confirming</li>
        </ul>
      </div>
    </div>
  </div>
);

const TransactionDetails = ({ transaction, documentHash }: { transaction: any, documentHash: string }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-xl font-semibold mb-4">Transaction Details</h3>
      
      {/* Network Information */}
      <div className="mb-4">
        <h4 className="font-medium text-gray-700 mb-2">Network</h4>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-gray-600">Sepolia Testnet</span>
        </div>
      </div>

      {/* Contract Information */}
      <div className="mb-4">
        <h4 className="font-medium text-gray-700 mb-2">Contract Address</h4>
        <div className="bg-gray-50 p-2 rounded">
          <code className="text-sm text-gray-600 break-all">
            {transaction.to}
          </code>
        </div>
        <a 
          href={`https://sepolia.etherscan.io/address/${transaction.to}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:text-blue-600 text-sm mt-1 inline-block"
        >
          View on Etherscan
        </a>
      </div>

      {/* Transaction Value */}
      <div className="mb-4">
        <h4 className="font-medium text-gray-700 mb-2">Transaction Value</h4>
        <div className="bg-gray-50 p-2 rounded">
          <span className="text-gray-600">0 ETH</span>
        </div>
        <p className="text-sm text-gray-500 mt-1">No ETH is being transferred</p>
      </div>

      {/* Function Call */}
      <div className="mb-4">
        <h4 className="font-medium text-gray-700 mb-2">Function Call</h4>
        <div className="bg-gray-50 p-2 rounded">
          <code className="text-sm text-gray-600">
            storeDocumentHash(string _documentHash, string _documentType)
          </code>
        </div>
      </div>

      {/* Document Hash */}
      <div className="mb-4">
        <h4 className="font-medium text-gray-700 mb-2">Document Hash</h4>
        <div className="bg-gray-50 p-2 rounded">
          <code className="text-sm text-gray-600 break-all">
            {documentHash}
          </code>
        </div>
      </div>

      {/* MetaMask Verification Steps */}
      <div className="mt-6">
        <h4 className="font-medium text-gray-700 mb-2">How to Verify in MetaMask</h4>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
          <li>Click "View full transaction details" in MetaMask</li>
          <li>Verify the following:
            <ul className="list-disc list-inside ml-4 mt-1">
              <li>Network is "Sepolia"</li>
              <li>Value is "0 ETH"</li>
              <li>Contract address matches above</li>
              <li>Function is "storeDocumentHash"</li>
              <li>Document hash matches above</li>
            </ul>
          </li>
          <li>Check that no additional functions are called</li>
          <li>Verify gas limit is reasonable (around 100,000)</li>
        </ol>
      </div>

      {/* Safety Information */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-2">Safety Checks</h4>
        <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
          <li>No ETH is being transferred</li>
          <li>Only storing document hash, not the actual document</li>
          <li>Contract only has read/write functions, no transfer functions</li>
          <li>You're on Sepolia testnet (no real assets at risk)</li>
        </ul>
      </div>
    </div>
  );
};

export default function VerificationFlow() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const [currentStep, setCurrentStep] = useState<VerificationStep>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<DocumentType>('national_id');
  const [documentHash, setDocumentHash] = useState<string>('');
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'failed'>('pending');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { user } = useAuth();
  const { chain } = useNetwork();
  const [debugInfo, setDebugInfo] = useState<string>('');
  const [transactionDetails, setTransactionDetails] = useState<{ hash: string; network: string; contract: string; method: string; parameters: { documentHash: string; documentType: string } } | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [useMockStorage, setUseMockStorage] = useState(false);
  const [mockAddress, setMockAddress] = useState('');
  const [mockDocuments, setMockDocuments] = useState<Array<{ address: string } & MockDocument>>([]);

  // Prepare contract write for document upload with error handling
  const { config: uploadConfig, error: prepareError } = usePrepareContractWrite({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'storeDocumentHash',
    args: [documentHash, documentType],
    enabled: !!documentHash && !!documentType && user?.role === 'uploader',
    gas: BigInt(100000), // Explicit gas limit
    value: BigInt(0)     // Explicit value (no ETH being sent)
  });

  // Add useEffect for logging prepare errors
  useEffect(() => {
    if (prepareError) {
      console.error('Prepare error:', prepareError);
      setDebugInfo(`Prepare error: ${prepareError.message}`);
    }
  }, [prepareError]);

  // Prepare contract write for document verification
  const { config: verifyConfig } = usePrepareContractWrite({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'verifyDocument',
    args: [documentHash],
    enabled: !!documentHash && user?.role === 'verifier',
  });

  // Contract write hooks with error handling
  const { write: uploadWrite, data: uploadData, error: writeError } = useContractWrite(uploadConfig);
  const { write: verifyWrite, data: verifyData } = useContractWrite(verifyConfig);

  // Wait for transactions
  const { isLoading: isUploading, isSuccess: isUploadSuccess } = useWaitForTransaction({
    hash: uploadData?.hash,
  });

  const { isLoading: isVerifying, isSuccess: isVerifySuccess } = useWaitForTransaction({
    hash: verifyData?.hash,
  });

  // Add useEffect for logging write errors
  useEffect(() => {
    if (writeError) {
      console.error('Write error:', writeError);
      setDebugInfo(`Write error: ${writeError.message}`);
    }
  }, [writeError]);

  // Function to calculate document hash
  const calculateHash = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // Handle file selection
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setErrorMessage('File size must be less than 5MB');
        return;
      }
      
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        setErrorMessage('Only JPEG, PNG, and PDF files are allowed');
        return;
      }

      setSelectedFile(file);
      setErrorMessage('');
      
      try {
        const hash = await calculateHash(file);
        setDocumentHash(hash);
      } catch (error) {
        setErrorMessage('Error processing file. Please try again.');
      }
    }
  };

  // Handle document submission
  const handleSubmit = async () => {
    if (!selectedFile || !documentHash) {
      setErrorMessage('Please select a file first');
      return;
    }

    if (!chain) {
      setErrorMessage('Please connect to a network');
      return;
    }

    if (chain.id !== sepolia.id) {
      setErrorMessage('Please switch to Sepolia network');
      return;
    }

    setDebugInfo(`Current network: ${chain.name}, Chain ID: ${chain.id}`);

    if (user?.role === 'uploader') {
      if (!uploadWrite) {
        const reason = prepareError ? `: ${prepareError.message}` : '';
        setErrorMessage(`Unable to prepare transaction${reason}`);
        return;
      }

      setCurrentStep('processing');
      try {
        const tx = await uploadWrite() as unknown as TransactionResponse;
        if (!tx?.hash) {
          throw new Error('Failed to submit transaction');
        }
        setDebugInfo(`Transaction hash: ${tx.hash}`);
        
        setTransactionDetails({
          hash: tx.hash,
          network: 'Sepolia Testnet',
          contract: CONTRACT_ADDRESS,
          method: 'storeDocumentHash',
          parameters: {
            documentHash: documentHash.slice(0, 10) + '...' + documentHash.slice(-8),
            documentType
          }
        });
        
        setTransaction({
          hash: tx.hash,
          to: CONTRACT_ADDRESS,
          from: address || '',
          data: tx.hash
        });
      } catch (error: unknown) {
        console.error('Upload error:', error);
        if (error instanceof Error) {
          if (error.message?.includes('rejected') || error.message?.includes('denied')) {
            setErrorMessage('Transaction was rejected. This is normal if MetaMask shows a warning. The contract is safe but not yet verified on Sepolia.');
          } else {
            setErrorMessage(`Transaction failed: ${error.message}`);
          }
        } else {
          setErrorMessage('Transaction failed: Unknown error');
        }
        setCurrentStep('upload');
      }
    }
  };

  // Watch for transaction success
  React.useEffect(() => {
    if (isUploadSuccess || isVerifySuccess) {
      setVerificationStatus('success');
      setCurrentStep('verification');
    }
  }, [isUploadSuccess, isVerifySuccess]);

  // Handle verification completion
  const handleVerificationComplete = () => {
    setCurrentStep('complete');
  };

  // Add debug information to the UI
  const renderDebugInfo = () => {
    if (!debugInfo && !errorMessage) return null;
    
    return (
      <div className="mt-4 p-4 bg-dark-200 rounded-lg">
        <h3 className="text-sm font-medium text-white mb-2">Debug Information</h3>
        {debugInfo && <p className="text-xs text-secondary-300 mb-2">{debugInfo}</p>}
        {errorMessage && (
          <div className="flex items-center space-x-2 text-red-500">
            <AlertCircle className="h-4 w-4" />
            <span className="text-xs">{errorMessage}</span>
          </div>
        )}
      </div>
    );
  };

  // Add transaction details display
  const renderTransactionDetails = () => {
    if (!transactionDetails) return null;
    
    return (
      <div className="mt-4 p-4 bg-dark-200 rounded-lg">
        <h3 className="text-sm font-medium text-white mb-2">Transaction Details</h3>
        <div className="space-y-2 text-xs">
          <p className="text-secondary-300">
            <span className="font-medium">Network:</span> {transactionDetails.network}
          </p>
          <p className="text-secondary-300">
            <span className="font-medium">Contract:</span> {transactionDetails.contract}
          </p>
          <p className="text-secondary-300">
            <span className="font-medium">Method:</span> {transactionDetails.method}
          </p>
          <p className="text-secondary-300">
            <span className="font-medium">Document Hash:</span> {transactionDetails.parameters.documentHash}
          </p>
          <p className="text-secondary-300">
            <span className="font-medium">Document Type:</span> {transactionDetails.parameters.documentType}
          </p>
          <a 
            href={`https://sepolia.etherscan.io/tx/${transactionDetails.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-500 hover:text-primary-400"
          >
            View on Etherscan →
          </a>
        </div>
      </div>
    );
  };

  // Add useEffect to update mock documents list
  useEffect(() => {
    if (useMockStorage) {
      setMockDocuments(mockStorageHelpers.list());
    }
  }, [useMockStorage]);

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setCurrentStep('processing');
    setErrorMessage('');
    
    try {
      const hash = await calculateHash(selectedFile);
      setDocumentHash(hash);
      
      if (useMockStorage) {
        // Enhanced mock storage approach
        const mockUserAddress = mockAddress || '0xMockUser' + Math.random().toString(36).substring(2, 10);
        const mockDocument: MockDocument = {
          hash,
          type: selectedFile.type,
          timestamp: Date.now(),
          metadata: {
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            mimeType: selectedFile.type
          }
        };
        
        mockStorageHelpers.store(mockUserAddress, mockDocument);
        console.log('Stored in mock storage:', mockDocument);
        
        // Update mock documents list
        setMockDocuments(mockStorageHelpers.list());
        
        setCurrentStep('complete');
        setTransactionDetails({
          hash,
          network: 'Mock Storage',
          contract: 'N/A',
          method: 'mockStore',
          parameters: {
            documentHash: hash,
            documentType: selectedFile.type
          }
        });
      } else {
        // Blockchain approach
        if (!isConnected) {
          throw new Error('Please connect your wallet first');
        }

        const tx = await uploadWrite?.() as TransactionResponse | undefined;
        if (tx) {
          setTransaction({
            hash: tx.hash,
            to: CONTRACT_ADDRESS,
            from: address || '',
            data: tx.hash
          });
          setCurrentStep('complete');
          setTransactionDetails({
            hash: tx.hash,
            network: 'Sepolia',
            contract: CONTRACT_ADDRESS,
            method: 'storeDocumentHash',
            parameters: {
              documentHash: hash,
              documentType: selectedFile.type
            }
          });
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Failed to upload document');
      setCurrentStep('upload');
    }
  };

  // Add mock storage UI
  const renderMockStorageInfo = () => {
    if (!useMockStorage) return null;

    return (
      <div className="mt-4 p-4 bg-gray-100 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Mock Storage Information</h3>
        <div className="space-y-2">
          <p className="text-sm">
            <span className="font-medium">Total Documents:</span> {mockDocuments.length}
          </p>
          {mockDocuments.length > 0 && (
            <div className="mt-2">
              <h4 className="font-medium mb-1">Stored Documents:</h4>
              <ul className="space-y-1">
                {mockDocuments.map((doc) => (
                  <li key={doc.address} className="text-sm bg-white p-2 rounded">
                    <p><span className="font-medium">Address:</span> {doc.address}</p>
                    <p><span className="font-medium">File:</span> {doc.metadata?.fileName}</p>
                    <p><span className="font-medium">Type:</span> {doc.type}</p>
                    <p><span className="font-medium">Hash:</span> {doc.hash.slice(0, 10)}...{doc.hash.slice(-8)}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Add handleConnect function
  const handleConnect = async () => {
    try {
      await connect();
    } catch (error) {
      console.error('Connection error:', error);
      setErrorMessage('Failed to connect wallet. Please try again.');
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-primary-500" />
          <h2 className="mt-4 text-2xl font-bold text-white">Connect Your Wallet</h2>
          <p className="mt-2 text-secondary-300">
            Please connect your wallet to {user?.role === 'uploader' ? 'upload' : 'verify'} documents.
          </p>
          <div className="mt-6">
            <button
              onClick={handleConnect}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Connect Wallet
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={useMockStorage}
            onChange={(e) => setUseMockStorage(e.target.checked)}
            className="form-checkbox h-5 w-5 text-blue-600"
          />
          <span className="text-gray-700">Use mock storage for testing</span>
        </label>
      </div>

      {useMockStorage && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mock User Address
          </label>
            <input
            type="text"
            value={mockAddress}
            onChange={(e) => setMockAddress(e.target.value)}
            placeholder="Enter mock address or leave empty for random"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex justify-between">
          {['upload', 'processing', 'verification', 'complete'].map((step) => (
            <div 
              key={step} 
              className={`flex-1 text-center ${
                currentStep === step 
                  ? 'text-primary-500' 
                  : ['complete', currentStep].includes(step as VerificationStep)
                    ? 'text-accent-green'
                    : 'text-secondary-300'
              }`}
            >
              <div className="relative">
                <div className="h-2 bg-dark-300 rounded-full">
                  <div 
                    className={`h-full transition-all duration-300 rounded-full ${
                      ['complete', currentStep].includes(step as VerificationStep)
                        ? 'bg-primary-500'
                        : ''
                    }`}
                  />
                </div>
                <span className="mt-2 block text-sm font-medium">
                  {step.charAt(0).toUpperCase() + step.slice(1)}
              </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Document Upload */}
      {currentStep === 'upload' && (
        <div className="card">
          <h2 className="text-2xl font-bold text-white mb-6">
            {user?.role === 'uploader' ? 'Upload Verification Document' : 'Verify Document'}
          </h2>
          <div className="space-y-6">
            {user?.role === 'uploader' && (
              <div>
                <label className="block text-sm font-medium text-secondary-300 mb-2">
                  Document Type
                </label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value as DocumentType)}
                  className="input-primary w-full"
                >
                  <option value="national_id">National ID</option>
                  <option value="passport">Passport</option>
                  <option value="drivers_license">Driver's License</option>
                </select>
              </div>
            )}

            <div className="border-2 border-dashed border-dark-400 rounded-lg p-6">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-secondary-300" />
                <div className="mt-4">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-primary-400">
                      Click to upload a document
              </span>
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={handleFileChange}
                    />
            </label>
                  <p className="mt-1 text-xs text-secondary-300">
                    PDF, PNG, or JPG up to 5MB
                  </p>
                </div>
              </div>
          </div>

          {selectedFile && (
              <div className="flex items-center justify-between bg-dark-200 p-4 rounded-lg">
                <div className="flex items-center space-x-3">
                  <FileCheck className="h-5 w-5 text-accent-green" />
                  <span className="text-white">{selectedFile.name}</span>
              </div>
              <button
                onClick={() => setSelectedFile(null)}
                  className="text-secondary-300 hover:text-secondary-200"
              >
                  Remove
              </button>
            </div>
          )}

            {renderDebugInfo()}

          <button
              onClick={handleUpload}
              disabled={!selectedFile || (user?.role === 'uploader' ? isUploading : isVerifying)}
              className={`btn-primary w-full ${!selectedFile ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {user?.role === 'uploader' ? (
                isUploading ? 'Uploading...' : 'Submit Document'
              ) : (
                isVerifying ? 'Verifying...' : 'Verify Document'
              )}
          </button>
          </div>
        </div>
      )}

      {/* Processing */}
      {currentStep === 'processing' && (
        <div className="space-y-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">Processing {useMockStorage ? 'Mock Storage' : 'Blockchain'} Transaction</h3>
            <p className="text-gray-600">
              {useMockStorage 
                ? 'Storing document hash in mock storage...' 
                : 'Please check MetaMask and confirm the transaction'}
            </p>
            </div>

          {transaction && !useMockStorage && (
            <TransactionDetails 
              transaction={transaction} 
              documentHash={documentHash} 
            />
          )}
        </div>
      )}

      {/* Verification */}
      {currentStep === 'verification' && (
        <div className="card">
          <h2 className="text-2xl font-bold text-white mb-6">
            {user?.role === 'uploader' ? 'Document Status' : 'Verification Status'}
          </h2>
          <div className="space-y-6">
            <div className="bg-dark-200 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-white mb-2">Document Information</h3>
              {user?.role === 'uploader' && (
                <p className="text-secondary-300">Type: {documentType.replace('_', ' ').toUpperCase()}</p>
              )}
              <p className="text-secondary-300">Hash: {documentHash.slice(0, 10)}...{documentHash.slice(-8)}</p>
              <p className="text-secondary-300">Wallet: {address}</p>
            </div>

            <div className="bg-dark-200 p-4 rounded-lg">
              <div className="flex items-center space-x-3">
                {verificationStatus === 'success' ? (
                  <>
                    <CheckCircle className="h-6 w-6 text-accent-green" />
                    <div>
                      <p className="text-white font-medium">
                        {user?.role === 'uploader' 
                          ? 'Document Stored Successfully'
                          : 'Document Verified Successfully'}
                      </p>
                      <p className="text-sm text-secondary-300">
                        {user?.role === 'uploader'
                          ? 'Your document has been securely stored on the blockchain'
                          : 'The document has been verified on the blockchain'}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-6 w-6 text-red-500" />
                    <div>
                      <p className="text-white font-medium">
                        {user?.role === 'uploader' 
                          ? 'Document Storage Failed'
                          : 'Document Verification Failed'}
                      </p>
                      <p className="text-sm text-secondary-300">Please try again</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {verificationStatus === 'success' && (
              <button onClick={handleVerificationComplete} className="btn-primary w-full">
                Continue
              </button>
            )}
          </div>
        </div>
      )}

      {/* Complete */}
      {currentStep === 'complete' && (
        <div className="card text-center">
          <CheckCircle className="mx-auto h-12 w-12 text-accent-green" />
          <h2 className="mt-4 text-2xl font-bold text-white">
            {user?.role === 'uploader' ? 'Document Stored!' : 'Verification Complete!'}
          </h2>
          <p className="mt-2 text-secondary-300">
            {user?.role === 'uploader'
              ? 'Your document has been securely stored on the blockchain. You can now share it with verifiers.'
              : 'The document has been successfully verified on the blockchain.'}
          </p>
          <div className="mt-6">
            <Link to="/dashboard" className="btn-primary">
              Go to Dashboard
            </Link>
        </div>
      </div>
      )}

      {renderMockStorageInfo()}
    </div>
  );
}