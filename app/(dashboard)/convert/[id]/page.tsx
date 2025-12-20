'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { Button } from '@/components/Button';
import { Download, ArrowLeft } from 'lucide-react';
import { generateIIF, downloadIIF } from '@/lib/iif-generator';
import { formatDate, formatCurrency } from '@/lib/utils';

interface Transaction {
  id: string;
  date: Date;
  description: string;
  amount: number;
  type: string;
  category?: string;
  memo?: string;
}

export default function EditorPage() {
  const router = useRouter();
  const params = useParams();
  const conversionId = params.id as string;

  const [conversion, setConversion] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchConversion();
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
      field: 'type',
      headerName: 'Type',
      editable: true,
      width: 120,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: {
        values: ['deposit', 'payment', 'transfer'],
      },
    },
    {
      field: 'category',
      headerName: 'Category',
      editable: true,
      width: 150,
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
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Click any cell to edit. Double-click to modify dates, amounts, or descriptions. 
          When ready, click "Generate IIF" to download your file.
        </p>
      </div>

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




