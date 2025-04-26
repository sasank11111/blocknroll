import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, Check } from 'lucide-react';

interface DocumentUploadProps {
  onUploadComplete: (files: File[]) => void;
}

export default function DocumentUpload({ onUploadComplete }: DocumentUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    setFiles(prevFiles => [...prevFiles, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    multiple: true
  });

  const removeFile = (index: number) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select at least one file to upload');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Call the parent component's callback with the uploaded files
      onUploadComplete(files);
      
      // Clear the files after successful upload
      setFiles([]);
    } catch (err) {
      setError('Failed to upload files. Please try again.');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive 
            ? 'border-crypto-emerald bg-crypto-emerald/10' 
            : 'border-deep-space hover:border-crypto-emerald'
          }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center space-y-2">
          <Upload className="h-12 w-12 text-deep-space" />
          <p className="text-lg font-medium text-black-hole dark:text-quantum-white">
            {isDragActive ? 'Drop your files here' : 'Drag and drop files here'}
          </p>
          <p className="text-sm text-deep-space dark:text-photon-gray">
            or click to select files
          </p>
          <p className="text-xs text-deep-space dark:text-photon-gray">
            Supported formats: PDF, JPG, PNG (max 5MB each)
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-error/10 text-error text-sm">
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-black-hole dark:text-quantum-white">
            Selected Files
          </h3>
          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-photon-gray dark:bg-dark-matter"
              >
                <div className="flex items-center space-x-3">
                  <File className="h-5 w-5 text-deep-space" />
                  <span className="text-black-hole dark:text-quantum-white">
                    {file.name}
                  </span>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="p-1 rounded-full hover:bg-error/10 text-error"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={uploading || files.length === 0}
        className={`w-full py-3 px-4 rounded-lg font-medium transition-colors
          ${uploading || files.length === 0
            ? 'bg-deep-space/50 text-white cursor-not-allowed'
            : 'bg-crypto-emerald text-white hover:bg-crypto-emerald/90'
          }`}
      >
        {uploading ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span>Uploading...</span>
          </div>
        ) : (
          <div className="flex items-center justify-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Upload Documents</span>
          </div>
        )}
      </button>
    </div>
  );
} 