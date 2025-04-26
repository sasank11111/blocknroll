import React from 'react';
import { CheckCircle, XCircle, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface VerificationRecord {
  id: string;
  documentType: string;
  status: 'pending' | 'verified' | 'rejected';
  timestamp: number;
  verifier?: string;
  transactionHash?: string;
}

interface VerificationHistoryProps {
  records: VerificationRecord[];
  onViewDetails: (id: string) => void;
}

const VerificationHistory: React.FC<VerificationHistoryProps> = ({ records, onViewDetails }) => {
  const getStatusIcon = (status: VerificationRecord['status']) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-6 h-6 text-crypto-emerald" />;
      case 'rejected':
        return <XCircle className="w-6 h-6 text-red-500" />;
      default:
        return <Clock className="w-6 h-6 text-blockchain-gold animate-pulse" />;
    }
  };

  const getStatusText = (status: VerificationRecord['status']) => {
    switch (status) {
      case 'verified':
        return 'Verified';
      case 'rejected':
        return 'Rejected';
      default:
        return 'Pending';
    }
  };

  const getStatusColor = (status: VerificationRecord['status']) => {
    switch (status) {
      case 'verified':
        return 'text-crypto-emerald';
      case 'rejected':
        return 'text-red-500';
      default:
        return 'text-blockchain-gold';
    }
  };

  if (records.length === 0) {
    return (
      <div className="text-center py-12 bg-quantum-white dark:bg-deep-space rounded-lg">
        <p className="text-gray-500 dark:text-gray-400">
          No verification history available
        </p>
      </div>
    );
  }

  return (
    <div className="bg-quantum-white dark:bg-deep-space rounded-lg shadow-lg overflow-hidden">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-black-hole dark:text-quantum-white mb-6">
          Verification History
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-t border-b border-gray-200 dark:border-gray-700">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Document Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Verifier
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {records.map((record) => (
              <tr
                key={record.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(record.status)}
                    <span className={`text-sm font-medium ${getStatusColor(record.status)}`}>
                      {getStatusText(record.status)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm text-black-hole dark:text-quantum-white">
                    {record.documentType}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(record.timestamp).toLocaleString()}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {record.verifier ? (
                      <span className="font-mono">{record.verifier.slice(0, 6)}...{record.verifier.slice(-4)}</span>
                    ) : (
                      '-'
                    )}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <button
                    onClick={() => onViewDetails(record.id)}
                    className="inline-flex items-center text-sm text-crypto-emerald hover:text-opacity-80"
                  >
                    View Details
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {records.length > 10 && (
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <Link
            to="/verification-history"
            className="text-sm text-crypto-emerald hover:text-opacity-80"
          >
            View All History
          </Link>
        </div>
      )}
    </div>
  );
};

export default VerificationHistory; 