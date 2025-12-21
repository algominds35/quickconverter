'use client';

import { useState, useEffect } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/Button';
import { Upload, Database, Trash2, CheckCircle, AlertCircle } from 'lucide-react';

interface QBLists {
  customers: any[];
  vendors: any[];
  otherNames: any[];
  accounts: any[];
  classes: any[];
}

export default function QBListsPage() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lists, setLists] = useState<QBLists | null>(null);
  const [importCounts, setImportCounts] = useState<any>(null);

  useEffect(() => {
    fetchLists();
  }, []);

  const fetchLists = async () => {
    try {
      const res = await fetch('/api/qb-lists');
      if (res.ok) {
        const data = await res.json();
        setLists(data);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  const handleFileSelect = async (file: File) => {
    setUploading(true);
    setError('');
    setSuccess('');
    setImportCounts(null);

    try {
      // Check file extension
      if (!file.name.toLowerCase().endsWith('.iif')) {
        throw new Error('Please upload an IIF file exported from QuickBooks');
      }

      // Read file content
      const content = await file.text();

      // Upload to API
      const res = await fetch('/api/qb-lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ iifContent: content }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to import QB lists');
      }

      const data = await res.json();
      setImportCounts(data.counts);
      setSuccess(`Successfully imported ${data.counts.total} items!`);
      
      // Refresh lists
      await fetchLists();
    } catch (err: any) {
      console.error('Import error:', err);
      setError(err.message || 'Failed to import QB lists');
    } finally {
      setUploading(false);
    }
  };

  const handleClearLists = async () => {
    if (!confirm('Are you sure you want to clear all imported QuickBooks lists? This cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch('/api/qb-lists', { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to clear lists');
      
      setLists(null);
      setImportCounts(null);
      setSuccess('Successfully cleared all QB lists');
    } catch (err: any) {
      setError(err.message || 'Failed to clear lists');
    }
  };

  const hasLists = lists && (
    lists.customers.length > 0 ||
    lists.vendors.length > 0 ||
    lists.otherNames.length > 0 ||
    lists.accounts.length > 0 ||
    lists.classes.length > 0
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              QuickBooks Lists
            </h1>
            <p className="text-gray-600">
              Import your QB lists for easy autocomplete when editing transactions
            </p>
          </div>
          <Database className="w-12 h-12 text-blue-600" />
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">How to Export Lists from QuickBooks:</h3>
          <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
            <li>Open QuickBooks Desktop</li>
            <li>Go to <strong>File → Utilities → Export → Lists to IIF Files</strong></li>
            <li>Select: Customers, Vendors, Other Names, Accounts, and Classes</li>
            <li>Save the IIF file</li>
            <li>Upload it here</li>
          </ol>
        </div>

        {/* Upload Section */}
        {!hasLists ? (
          <div>
            <FileUpload
              onFileSelect={handleFileSelect}
              accept=".iif"
              maxSize={10485760}
            />
          </div>
        ) : (
          <div className="border-2 border-green-500 bg-green-50 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="font-semibold text-gray-900">QuickBooks Lists Imported</p>
                <p className="text-sm text-gray-600">Your lists are ready to use in the transaction editor</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <div className="bg-white rounded p-3">
                <p className="text-gray-500">Customers</p>
                <p className="text-2xl font-bold text-gray-900">{lists.customers.length}</p>
              </div>
              <div className="bg-white rounded p-3">
                <p className="text-gray-500">Vendors</p>
                <p className="text-2xl font-bold text-gray-900">{lists.vendors.length}</p>
              </div>
              <div className="bg-white rounded p-3">
                <p className="text-gray-500">Other Names</p>
                <p className="text-2xl font-bold text-gray-900">{lists.otherNames.length}</p>
              </div>
              <div className="bg-white rounded p-3">
                <p className="text-gray-500">Accounts</p>
                <p className="text-2xl font-bold text-gray-900">{lists.accounts.length}</p>
              </div>
              <div className="bg-white rounded p-3">
                <p className="text-gray-500">Classes</p>
                <p className="text-2xl font-bold text-gray-900">{lists.classes.length}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <Button
                onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Re-import Lists
              </Button>
              <Button
                onClick={handleClearLists}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
                Clear All Lists
              </Button>
            </div>
          </div>
        )}

        {/* Status Messages */}
        {uploading && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-blue-700">Importing QuickBooks lists...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="text-red-700 font-semibold">Error:</p>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-700">{success}</p>
            </div>
            {importCounts && (
              <div className="mt-3 text-sm text-green-700">
                <p>Imported: {importCounts.customers} customers, {importCounts.vendors} vendors, 
                {importCounts.otherNames} other names, {importCounts.accounts} accounts, 
                {importCounts.classes} classes</p>
              </div>
            )}
          </div>
        )}

        {/* Display Lists */}
        {hasLists && (
          <div className="mt-8 space-y-6">
            {/* Customers */}
            {lists.customers.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Customers ({lists.customers.length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {lists.customers.map((item, idx) => (
                    <div key={idx} className="text-sm text-gray-700 bg-white px-3 py-2 rounded">
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Vendors */}
            {lists.vendors.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Vendors ({lists.vendors.length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {lists.vendors.map((item, idx) => (
                    <div key={idx} className="text-sm text-gray-700 bg-white px-3 py-2 rounded">
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Accounts */}
            {lists.accounts.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Accounts ({lists.accounts.length})</h3>
                <div className="space-y-1">
                  {lists.accounts.map((item, idx) => (
                    <div key={idx} className="text-sm text-gray-700 bg-white px-3 py-2 rounded flex justify-between">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-gray-500">{item.data?.ACCNTTYPE || ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Classes */}
            {lists.classes.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Classes ({lists.classes.length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {lists.classes.map((item, idx) => (
                    <div key={idx} className="text-sm text-gray-700 bg-white px-3 py-2 rounded">
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Other Names */}
            {lists.otherNames.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Other Names ({lists.otherNames.length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {lists.otherNames.map((item, idx) => (
                    <div key={idx} className="text-sm text-gray-700 bg-white px-3 py-2 rounded">
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Benefits */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Why Import QB Lists?</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Fast Data Entry</p>
                <p>Autocomplete payees, accounts, and classes just like in QuickBooks</p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">No Typos</p>
                <p>Select from existing names - no spelling mistakes</p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Consistent Naming</p>
                <p>Use the exact same names as in your QuickBooks file</p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Save Time</p>
                <p>Import once, use for all future conversions</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
















