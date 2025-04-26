import React, { useState, useRef, useEffect } from 'react';
import { Shield, FileText, CheckCircle, Clock, Upload, Copy, Check, Loader, Wallet, X } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { useAccount, useConnect, useDisconnect, useSendTransaction } from 'wagmi';
import { parseEther } from 'viem';
import { InjectedConnector } from 'wagmi/connectors/injected';

// Dummy recipient address for sending transactions
// In a real app, this would be your contract address
const recipientAddress = '0xd8b934580fcE35a11B58C6D73aDeE468a2833fa8';

export default function SimpleDashboard() {
  // Wallet connection state
  const { address, isConnected } = useAccount();

  // State for file upload and processing
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileHash, setFileHash] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState<Array<{
    name: string;
    hash: string;
    timestamp: string;
    status: 'pending' | 'verified';
  }>>([]);
  const [copied, setCopied] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Direct transaction sending
  const { sendTransactionAsync, isLoading: isSendingTransaction } = useSendTransaction();

  // Calculate SHA-256 hash of a file
  const calculateHash = async (file: File): Promise<string> => {
    try {
      setIsProcessing(true);
      // Read the file as an ArrayBuffer
      const buffer = await file.arrayBuffer();
      // Use the Web Crypto API to calculate the hash
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      // Convert the hash to a hex string
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      setIsProcessing(false);
      return `0x${hashHex}`;
    } catch (err) {
      console.error('Error calculating hash:', err);
      setIsProcessing(false);
      toast.error('Failed to calculate document hash');
      throw new Error('Failed to calculate document hash');
    }
  };

  // Handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
      setFileHash(''); // Clear previous hash
    }
  };

  // Process the selected file
  const handleProcessFile = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    try {
      const hash = await calculateHash(selectedFile);
      setFileHash(hash);
      toast.success('File hash calculated successfully');
    } catch (err) {
      console.error('Error processing file:', err);
      toast.error('Failed to process file');
    }
  };

  // Upload the document to blockchain - direct transaction approach
  const handleUpload = async () => {
    if (!selectedFile || !fileHash) {
      toast.error('Please process the file first');
      return;
    }

    if (!isConnected || !address) {
      toast.error('Please connect your wallet first');
      setWalletModalOpen(true);
      return;
    }

    setIsUploading(true);

    try {
      console.log('Sending hash to wallet:', fileHash);
      toast.loading('Preparing transaction...');

      // Create transaction data - we'll include the hash in the data field
      // This simulates storing the hash on the blockchain
      // Convert string to hex without using Buffer (which is not available in browser)
      const stringToHex = (str: string) => {
        let hex = '';
        for (let i = 0; i < str.length; i++) {
          const charCode = str.charCodeAt(i);
          const hexValue = charCode.toString(16);
          hex += hexValue.padStart(2, '0');
        }
        return hex;
      };

      const txData = {
        to: recipientAddress,
        value: parseEther('0'), // 0 ETH
        data: `0x${stringToHex(fileHash)}` as `0x${string}`,
      };

      console.log('Transaction data:', txData);

      // Send transaction directly to the wallet
      const tx = await sendTransactionAsync(txData);

      console.log('Transaction sent:', tx);
      toast.dismiss();
      toast.success('Transaction sent to wallet!');

      // Add to uploaded documents
      const newDocument = {
        name: selectedFile.name,
        hash: fileHash,
        timestamp: new Date().toISOString(),
        status: 'pending' as 'pending' | 'verified'
      };

      setUploadedDocuments(prev => [newDocument, ...prev]);

      // Reset form
      setSelectedFile(null);
      setFileHash('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      console.error('Error uploading to blockchain:', err);
      toast.dismiss();
      toast.error('Failed to send transaction: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setIsUploading(false);
    }
  };

  // Copy hash to clipboard
  const copyToClipboard = () => {
    if (fileHash) {
      navigator.clipboard.writeText(fileHash);
      setCopied(true);
      toast.success('Hash copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Verify a document - simplified to just update the UI
  const handleVerify = async (docHash: string) => {
    // Find the document
    const docIndex = uploadedDocuments.findIndex(doc => doc.hash === docHash);
    if (docIndex === -1) return;

    toast.loading('Verifying document...');

    // Simulate verification process
    setTimeout(() => {
      // Update document status
      const updatedDocs = [...uploadedDocuments];
      updatedDocs[docIndex] = {
        ...updatedDocs[docIndex],
        status: 'verified'
      };

      setUploadedDocuments(updatedDocs);
      toast.dismiss();
      toast.success('Document verified successfully');
    }, 1500);
  };

  // Wallet connection
  const { connect } = useConnect({
    connector: new InjectedConnector(),
  });

  const { disconnect } = useDisconnect();

  // Handle wallet connection
  const handleConnectWallet = () => {
    try {
      connect();
      setWalletModalOpen(false);
    } catch (err) {
      console.error('Error connecting wallet:', err);
      toast.error('Failed to connect wallet');
    }
  };

  // Handle wallet disconnection
  const handleDisconnectWallet = () => {
    try {
      disconnect();
      toast.success('Wallet disconnected');
    } catch (err) {
      console.error('Error disconnecting wallet:', err);
      toast.error('Failed to disconnect wallet');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Toaster position="top-right" />

      {/* Wallet Connection Modal */}
      {walletModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Connect Wallet</h3>
              <button
                onClick={() => setWalletModalOpen(false)}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Connect your wallet to upload and verify documents on the blockchain.
            </p>

            <button
              onClick={handleConnectWallet}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center"
            >
              <Wallet className="h-5 w-5 mr-2" />
              Connect MetaMask
            </button>

            <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
              By connecting your wallet, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Welcome to Your Dashboard
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Document Management System
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {isConnected ? (
                <div className="flex items-center">
                  <div className="flex items-center space-x-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-3 py-2 rounded-md">
                    <Wallet className="h-5 w-5" />
                    <span className="text-sm font-medium">
                      {address ? `${address.substring(0, 6)}...${address.substring(address.length - 4)}` : 'Connected'}
                    </span>
                  </div>
                  <button
                    onClick={handleDisconnectWallet}
                    className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    title="Disconnect wallet"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setWalletModalOpen(true)}
                  className="flex items-center space-x-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-3 py-2 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                >
                  <Wallet className="h-5 w-5" />
                  <span className="text-sm font-medium">Connect Wallet</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Wallet Connection Status */}
        {!isConnected && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <Wallet className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  Please connect your wallet to upload documents to the blockchain.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Document Upload Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Upload Document</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Document
            </label>
            <input
              type="file"
              onChange={handleFileChange}
              ref={fileInputRef}
              className="block w-full text-sm text-gray-500 dark:text-gray-400
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleProcessFile}
              disabled={!selectedFile || isProcessing}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isProcessing ? (
                <>
                  <Loader className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  Processing...
                </>
              ) : (
                <>Calculate Hash</>
              )}
            </button>

            <button
              onClick={handleUpload}
              disabled={!fileHash || isUploading || isSendingTransaction || !isConnected}
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isUploading || isSendingTransaction ? (
                <>
                  <Loader className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  {isSendingTransaction ? 'Waiting for wallet...' : 'Preparing transaction...'}
                </>
              ) : (
                <>Upload to Blockchain</>
              )}
            </button>
          </div>

          {fileHash && (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-md">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Document Hash:</span>
                <button
                  onClick={copyToClipboard}
                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center"
                >
                  {copied ? (
                    <Check className="h-4 w-4 mr-1" />
                  ) : (
                    <Copy className="h-4 w-4 mr-1" />
                  )}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <p className="mt-1 text-xs font-mono bg-gray-100 dark:bg-gray-800 p-2 rounded overflow-x-auto">
                {fileHash}
              </p>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                This hash uniquely identifies your document and will be stored on the blockchain.
              </p>
            </div>
          )}
        </div>

        {/* Document List Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Document History</h2>

          {uploadedDocuments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Document Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Hash
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Timestamp
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                  {uploadedDocuments.map((doc, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-300">
                        {doc.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-mono">
                        {doc.hash.substring(0, 10)}...{doc.hash.substring(doc.hash.length - 8)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(doc.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            doc.status === 'verified'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                          }`}
                        >
                          {doc.status === 'verified' ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {doc.status === 'pending' ? (
                          <button
                            onClick={() => handleVerify(doc.hash)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            Verify
                          </button>
                        ) : (
                          <span className="text-green-600 dark:text-green-400 flex items-center">
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Verified
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">No Documents Yet</h3>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Upload your first document to get started with blockchain verification.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
