'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number;
}

export function FileUpload({ onFileSelect, accept = '.csv', maxSize = 10485760 }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setError('');
    
    if (rejectedFiles.length > 0) {
      setError('Invalid file type or size. Please upload a valid file under 10MB.');
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  }, [onFileSelect]);

  // Build accept object from accept prop
  const acceptObject = accept.split(',').reduce((acc, ext) => {
    const trimmedExt = ext.trim();
    if (trimmedExt === '.csv') {
      acc['text/csv'] = ['.csv'];
    } else if (trimmedExt === '.qbo') {
      acc['application/vnd.intu.qbo'] = ['.qbo'];
    } else if (trimmedExt === '.ofx' || trimmedExt === '.qfx') {
      acc['application/x-ofx'] = ['.ofx', '.qfx'];
    } else {
      // Generic fallback
      acc['*/*'] = [trimmedExt];
    }
    return acc;
  }, {} as Record<string, string[]>);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptObject,
    maxSize,
    multiple: false,
  });

  const clearFile = () => {
    setSelectedFile(null);
    setError('');
  };

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div
          {...getRootProps()}
          className={cn(
            'border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors',
            isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
          )}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          {isDragActive ? (
            <p className="text-lg font-semibold text-blue-600">Drop your file here</p>
          ) : (
            <>
              <p className="text-lg font-semibold text-gray-700 mb-2">
                Drag & drop your file here
              </p>
              <p className="text-sm text-gray-500 mb-4">or click to browse</p>
              <div className="text-xs text-gray-400">
                <p>Supported: {accept}</p>
                <p>Max size: {(maxSize / 1024 / 1024).toFixed(0)}MB</p>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="border-2 border-green-500 bg-green-50 rounded-lg p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-green-600" />
            <div>
              <p className="font-semibold text-gray-900">{selectedFile.name}</p>
              <p className="text-sm text-gray-600">
                {(selectedFile.size / 1024).toFixed(2)} KB
              </p>
            </div>
          </div>
          <button
            onClick={clearFile}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}
      
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}










