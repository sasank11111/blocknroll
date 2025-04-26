import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { Upload, FileCheck } from 'lucide-react';

interface VerificationRequestProps {
  onSubmit: (data: {
    documentType: string;
    file: File;
    description: string;
  }) => void;
}

const VerificationRequest: React.FC<VerificationRequestProps> = ({ onSubmit }) => {
  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isConnected } = useAccount();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !documentType) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        documentType,
        file,
        description,
      });
    } catch (error) {
      console.error('Error submitting verification request:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-quantum-white dark:bg-deep-space rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-black-hole dark:text-quantum-white mb-6">
        Submit Document for Verification
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-black-hole dark:text-quantum-white mb-2">
            Document Type
          </label>
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            className="w-full px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-black-hole text-black-hole dark:text-quantum-white focus:ring-2 focus:ring-crypto-emerald"
            required
          >
            <option value="">Select document type</option>
            <option value="national_id">National ID</option>
            <option value="passport">Passport</option>
            <option value="drivers_license">Driver's License</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-black-hole dark:text-quantum-white mb-2">
            Upload Document
          </label>
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 border-gray-300 dark:border-gray-600">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {file ? (
                  <>
                    <FileCheck className="w-8 h-8 text-crypto-emerald mb-2" />
                    <p className="text-sm text-black-hole dark:text-quantum-white">
                      {file.name}
                    </p>
                  </>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-500 dark:text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Click to upload or drag and drop
                    </p>
                  </>
                )}
              </div>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                required
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-black-hole dark:text-quantum-white mb-2">
            Additional Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-black-hole text-black-hole dark:text-quantum-white focus:ring-2 focus:ring-crypto-emerald"
            rows={3}
            placeholder="Add any additional information about your document..."
          />
        </div>

        <button
          type="submit"
          disabled={!isConnected || isSubmitting || !file || !documentType}
          className={`w-full py-3 px-4 rounded-md font-medium text-white bg-crypto-emerald hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-crypto-emerald transition-colors
            ${(!isConnected || isSubmitting || !file || !documentType) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
        </button>

        {!isConnected && (
          <p className="text-sm text-red-500 dark:text-red-400 text-center mt-2">
            Please connect your wallet to submit documents
          </p>
        )}
      </form>
    </div>
  );
};

export default VerificationRequest; 