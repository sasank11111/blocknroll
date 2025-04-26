import React, { useState } from 'react';
import { useAccount } from 'wagmi';

interface VerificationResult {
  isValid: boolean;
  message: string;
  details?: {
    hash: string;
    type: string;
    timestamp: number;
  };
}

const VerifierInterface: React.FC = () => {
  const [userAddress, setUserAddress] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [useMockStorage, setUseMockStorage] = useState(false);
  const [loading, setLoading] = useState(false);
  const { isConnected } = useAccount();

  const mockStorage: Record<string, any> = {
    "0x123...": {
      name: "John Doe",
      age: 25,
      documentType: "Passport",
      documentNumber: "AB123456"
    }
  };

  const calculateFileHash = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const verifyDocument = async () => {
    if (!selectedFile || !userAddress) return;
    
    setIsVerifying(true);
    setResult(null);

    try {
      const hash = await calculateFileHash(selectedFile);

      if (useMockStorage) {
        // Check mock storage
        const storedData = useMockStorage ? mockStorage[userAddress] : null;
        if (!storedData) {
          setResult({
            isValid: false,
            message: '❌ No document found for this address in mock storage.'
          });
        } else if (storedData.hash === hash) {
          setResult({
            isValid: true,
            message: '✅ Document verified successfully in mock storage!',
            details: storedData
          });
        } else {
          setResult({
            isValid: false,
            message: '❌ Document verification failed in mock storage.',
            details: storedData
          });
        }
      } else {
        // Check blockchain
        if (!isConnected) {
          throw new Error('Please connect your wallet first');
        }

        // Here you would call your smart contract's verifyDocument function
        // For now, we'll just show a message
        setResult({
          isValid: true,
          message: '✅ Document verification initiated on blockchain.',
          details: {
            hash,
            type: selectedFile.type,
            timestamp: Date.now()
          }
        });
      }
    } catch (error) {
      console.error('Verification error:', error);
      setResult({
        isValid: false,
        message: error instanceof Error ? error.message : 'Failed to verify document'
      });
    } finally {
      setIsVerifying(false);
    }
  };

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

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            User Address
          </label>
          <input
            type="text"
            value={userAddress}
            onChange={(e) => setUserAddress(e.target.value)}
            placeholder="Enter user's address"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Document to Verify
          </label>
          <input
            type="file"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <button
          onClick={verifyDocument}
          disabled={!selectedFile || !userAddress || isVerifying}
          className={`btn-primary w-full ${(!selectedFile || !userAddress || isVerifying) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isVerifying ? 'Verifying...' : 'Verify Document'}
        </button>

        {result && (
          <div className={`p-4 rounded-lg ${result.isValid ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
            <p className="font-medium">{result.message}</p>
            {result.details && (
              <div className="mt-4 text-sm">
                <p>Hash: {result.details.hash}</p>
                <p>Type: {result.details.type}</p>
                <p>Timestamp: {new Date(result.details.timestamp).toLocaleString()}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifierInterface; 