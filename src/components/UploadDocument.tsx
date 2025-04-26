import { useState } from 'react';
import { useConnect, useDisconnect, useAccount } from 'wagmi';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function UploadDocument() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { isConnected } = useAccount();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleConnect = async () => {
    try {
      await connect({ connector: connectors[0] });
    } catch (error) {
      console.error('Failed to connect:', error);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnect();
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      // TODO: Implement file upload logic
      console.log('Uploading file:', file.name);
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert('File uploaded successfully!');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-quantum-white dark:bg-black-hole p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-matter rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-black-hole dark:text-quantum-white mb-6">
            Upload Document
          </h2>

          {!isConnected ? (
            <div className="text-center py-8">
              <p className="text-black-hole dark:text-quantum-white mb-4">
                Please connect your wallet to upload documents
              </p>
              <button
                onClick={handleConnect}
                className="px-6 py-3 bg-crypto-emerald text-white rounded-lg hover:bg-crypto-emerald/90 transition-colors"
              >
                Connect Wallet
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-black-hole dark:text-quantum-white">
                  Wallet Connected
                </p>
                <button
                  onClick={handleDisconnect}
                  className="text-crypto-emerald hover:text-crypto-emerald/80"
                >
                  Disconnect
                </button>
              </div>

              <div className="border-2 border-dashed border-photon-gray dark:border-dark-matter rounded-lg p-8 text-center">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer block"
                >
                  <div className="text-black-hole dark:text-quantum-white">
                    {file ? (
                      <p className="text-lg">{file.name}</p>
                    ) : (
                      <>
                        <p className="text-lg">Drag and drop your document here</p>
                        <p className="text-sm text-deep-space dark:text-photon-gray mt-2">
                          or click to browse files
                        </p>
                      </>
                    )}
                  </div>
                </label>
              </div>

              <button
                onClick={handleUpload}
                disabled={!file || uploading}
                className={`w-full py-3 rounded-lg ${
                  uploading || !file
                    ? 'bg-photon-gray dark:bg-dark-matter cursor-not-allowed'
                    : 'bg-crypto-emerald hover:bg-crypto-emerald/90'
                } text-white transition-colors`}
              >
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 