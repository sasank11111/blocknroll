import React from 'react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export interface VerificationResultData {
  status: 'pending' | 'verified' | 'rejected';
  documentType: string;
  timestamp: number;
  verifier?: string;
  reason?: string;
  transactionHash?: string;
}

interface VerificationResultProps {
  result: VerificationResultData;
}

const VerificationResult: React.FC<VerificationResultProps> = ({ result }) => {
  const getStatusIcon = () => {
    switch (result.status) {
      case 'verified':
        return <CheckCircle className="w-12 h-12 text-crypto-emerald" />;
      case 'rejected':
        return <XCircle className="w-12 h-12 text-red-500" />;
      default:
        return <Clock className="w-12 h-12 text-blockchain-gold animate-pulse" />;
    }
  };

  const getStatusText = () => {
    switch (result.status) {
      case 'verified':
        return 'Document Verified';
      case 'rejected':
        return 'Verification Rejected';
      default:
        return 'Verification Pending';
    }
  };

  const getStatusColor = () => {
    switch (result.status) {
      case 'verified':
        return 'text-crypto-emerald';
      case 'rejected':
        return 'text-red-500';
      default:
        return 'text-blockchain-gold';
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-quantum-white dark:bg-deep-space rounded-lg shadow-lg">
      <div className="flex flex-col items-center mb-6">
        {getStatusIcon()}
        <h2 className={`text-2xl font-bold mt-4 ${getStatusColor()}`}>
          {getStatusText()}
        </h2>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
          <span className="text-gray-600 dark:text-gray-400">Document Type</span>
          <span className="font-medium text-black-hole dark:text-quantum-white">
            {result.documentType}
          </span>
        </div>

        <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
          <span className="text-gray-600 dark:text-gray-400">Timestamp</span>
          <span className="font-medium text-black-hole dark:text-quantum-white">
            {new Date(result.timestamp).toLocaleString()}
          </span>
        </div>

        {result.verifier && (
          <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">Verifier</span>
            <span className="font-medium text-black-hole dark:text-quantum-white">
              {result.verifier}
            </span>
          </div>
        )}

        {result.reason && (
          <div className="py-2 border-b border-gray-200 dark:border-gray-700">
            <span className="block text-gray-600 dark:text-gray-400 mb-1">Reason</span>
            <span className="block font-medium text-black-hole dark:text-quantum-white">
              {result.reason}
            </span>
          </div>
        )}

        {result.transactionHash && (
          <div className="py-2">
            <span className="block text-gray-600 dark:text-gray-400 mb-1">Transaction</span>
            <a
              href={`https://sepolia.etherscan.io/tx/${result.transactionHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-crypto-emerald hover:text-opacity-80 break-all"
            >
              {result.transactionHash}
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerificationResult; 