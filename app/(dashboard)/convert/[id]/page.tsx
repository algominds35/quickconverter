'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { Button } from '@/components/Button';
import { Download, ArrowLeft, Database } from 'lucide-react';
import { generateIIF, downloadIIF } from '@/lib/iif-generator';
import { formatDate, formatCurrency } from '@/lib/utils';
import Link from 'next/link';

interface Transaction {
  id: string;
  date: Date;
  description: string;
  amount: number;
  type: string;
  account?: string;
  payee?: string;
  class?: string;
  category?: string;
  memo?: string;
}

interface QBLists {
  customers: any[];
  vendors: any[];
  otherNames: any[];
  accounts: any[];
  classes: any[];
}

export default function EditorPage() {
  const router = useRouter();
  const params = useParams();
  const conversionId = params.id as string;

  const [conversion, setConversion] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [qbLists, setQbLists] = useState<QBLists | null>(null);

  useEffect(() => {
    fetchConversion();
    fetchQBLists();
  }, [conversionId]);

  const fetchConversion = async () => {
    try {
      const res = await fetch(`/api/conversions/${conversionId}`);
      if (!res.ok) throw new Error('Failed to fetch conversion');
      
      const data = await res.json();
      setConversion(data.conversion);
      setTransactions(data.transactions);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQBLists = async () => {
    try {
      const res = await fetch('/api/qb-lists');
      if (res.ok) {
        const data = await res.json();
        setQbLists(data);
      }
    } catch (error) {
      console.error('Fetch QB lists error:', error);
    }
  };

  const handleGenerateIIF = () => {
    setGenerating(true);
    
    try {
      const iifContent = generateIIF(
        transactions.map(t => ({
          ...t,
          date: new Date(t.date),
          type: t.type as 'deposit' | 'payment' | 'transfer'
        }))
      );
      
      const filename = conversion.originalFilename.replace('.csv', '.iif');
      downloadIIF(iifContent, filename);
      
      // Optionally save to database
      // await fetch(`/api/conversions/${conversionId}/complete`, { method: 'POST' });
      
    } catch (error) {
      console.error('IIF generation error:', error);
      alert('Failed to generate IIF file');
    } finally {
      setGenerating(false);
    }
  };

  // Prepare autocomplete values from QB lists
  const payeeOptions = qbLists ? [
    ...qbLists.customers.map(c => c.name),
    ...qbLists.vendors.map(v => v.name),
    ...qbLists.otherNames.map(o => o.name),
  ].sort() : [];

  const accountOptions = qbLists ? qbLists.accounts.map(a => a.name).sort() : [];
  const classOptions = qbLists ? qbLists.classes.map(c => c.name).sort() : [];

  // AG-Grid column definitions
  const columnDefs: any[] = [
    {
      field: 'date',
      headerName: 'Date',
      editable: true,
      width: 130,
      valueFormatter: (params: any) => {
        return params.value ? formatDate(new Date(params.value)) : '';
      },
    },
    {
      field: 'description',
      headerName: 'Description',
      editable: true,
      flex: 2,
    },
    {
      field: 'amount',
      headerName: 'Amount',
      editable: true,
      width: 130,
      valueFormatter: (params: any) => {
        return formatCurrency(params.value);
      },
      cellStyle: (params: any) => {
        return params.value < 0 
          ? { color: 'red' } 
          : { color: 'green' };
      },
    },
    {
      field: 'payee',
      headerName: 'Payee',
      editable: true,
      width: 180,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: {
        values: payeeOptions,
      },
      cellEditorPopup: true,
    },
    {
      field: 'account',
      headerName: 'Account',
      editable: true,
      width: 180,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: {
        values: accountOptions,
      },
      cellEditorPopup: true,
    },
    {
      field: 'class',
      headerName: 'Class',
      editable: true,
      width: 150,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: {
        values: classOptions,
      },
      cellEditorPopup: true,
    },
    {
      field: 'memo',
      headerName: 'Memo',
      editable: true,
      flex: 1,
    },
  ];

  const defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              Review & Edit Transactions
            </h1>
            <div className="flex gap-4 text-sm text-gray-600 mt-2">
              <span>File: {conversion?.originalFilename}</span>
              <span>•</span>
              <span>Bank: {conversion?.bankDetected}</span>
              <span>•</span>
              <span>{transactions.length} transactions</span>
            </div>
          </div>
          <Button
            onClick={handleGenerateIIF}
            disabled={generating}
            size="lg"
            className="flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            {generating ? 'Generating...' : 'Generate IIF'}
          </Button>
        </div>
      </div>

      {/* Instructions */}
      {!qbLists || (qbLists.customers.length === 0 && qbLists.vendors.length === 0 && qbLists.accounts.length === 0) ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-800 mb-2">
                <strong>Tip:</strong> Import your QuickBooks lists for easy autocomplete when editing!
              </p>
              <p className="text-xs text-yellow-700">
                Import Customers, Vendors, Accounts, and Classes to make data entry much faster.
              </p>
            </div>
            <Link href="/qb-lists">
              <Button size="sm" className="flex items-center gap-2">
                <Database className="w-4 h-4" />
                Import QB Lists
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-800">
            <strong>Tip:</strong> Click any cell to edit. Use dropdown menus for Payee, Account, and Class (from your QB lists).
            When ready, click "Generate IIF" to download your file.
          </p>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="ag-theme-alpine" style={{ height: 600, width: '100%' }}>
          <AgGridReact
            rowData={transactions}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            onCellValueChanged={(event) => {
              // Update state when cell is edited
              const index = event.rowIndex;
              if (index !== null && index !== undefined) {
                const updatedTransactions = [...transactions];
                updatedTransactions[index] = event.data;
                setTransactions(updatedTransactions);
              }
            }}
            pagination={true}
            paginationPageSize={50}
            suppressCellFocus={false}
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            Delete transactions before date
          </Button>
          <Button variant="outline" size="sm">
            Filter by amount
          </Button>
          <Button variant="outline" size="sm">
            Apply saved rules
          </Button>
        </div>
      </div>
    </div>
  );
}




