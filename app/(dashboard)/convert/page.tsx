'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileUpload } from '@/components/FileUpload';
import { parseCSV } from '@/lib/csv-parser';
import { parseQBO } from '@/lib/qbo-parser';

type FileType = 'csv' | 'qbo' | 'ofx' | 'qfx';

export default function ConvertPage() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [fileType, setFileType] = useState<FileType>('csv');

  const detectFileType = (filename: string): FileType => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'qbo' || ext === 'qfx') return 'qbo';
    if (ext === 'ofx') return 'ofx';
    return 'csv';
  };

  const handleFileSelect = async (file: File) => {
    setUploading(true);
    setError('');

    try {
      const detectedType = detectFileType(file.name);
      setFileType(detectedType);

      // Read file content
      const content = await file.text();
      
      let transactions: any[];
      let bankDetected: string;

      // Parse based on file type
      if (detectedType === 'qbo' || detectedType === 'ofx' || detectedType === 'qfx') {
        const result = await parseQBO(content);
        transactions = result.transactions;
        bankDetected = result.bankName || 'Unknown';
      } else {
        const result = parseCSV(content);
        transactions = result.transactions;
        bankDetected = result.bankDetected;
      }

      if (transactions.length === 0) {
        throw new Error('No transactions found in the file');
      }

      // Create conversion in database
      const res = await fetch('/api/conversions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          fileType: detectedType,
          bankDetected,
          transactions,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        const errorMsg = data.details 
          ? `${data.error}: ${data.details}${data.hint ? ` (${data.hint})` : ''}`
          : data.error || 'Failed to create conversion';
        throw new Error(errorMsg);
      }

      const data = await res.json();
      
      // Redirect to editor
      router.push(`/convert/${data.conversionId}`);
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to process file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Upload Bank Statement
        </h1>
        <p className="text-gray-600 mb-8">
          Step 1: Upload your file and we'll automatically detect the format
        </p>

        <FileUpload 
          onFileSelect={handleFileSelect}
          accept=".csv,.qbo,.ofx,.qfx"
          maxSize={10485760}
        />

        {uploading && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-blue-700">Processing your {fileType.toUpperCase()} file...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 font-semibold mb-2">Error processing file:</p>
            <p className="text-red-600">{error}</p>
            <p className="text-sm text-red-600 mt-3">
              If this is a valid bank statement, please contact support to add support for your bank's format.
            </p>
          </div>
        )}

        {/* Supported Formats */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Supported File Formats</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium">CSV</span>
              <span className="text-gray-500">- All major banks</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium">QBO</span>
              <span className="text-gray-500">- QuickBooks Web Connect</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium">OFX</span>
              <span className="text-gray-500">- Open Financial Exchange</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium">QFX</span>
              <span className="text-gray-500">- Quicken</span>
            </div>
          </div>
        </div>

        {/* Supported Banks */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Supported Banks (CSV)</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {['Chase', 'Bank of America', 'Wells Fargo', 'Citibank', 'Capital One', 'U.S. Bank'].map((bank) => (
              <div key={bank} className="flex items-center gap-2 text-sm text-gray-600">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                {bank}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-4">
            + Many more banks supported. QBO/OFX files work with any bank.
          </p>
        </div>
      </div>
    </div>
  );
}
