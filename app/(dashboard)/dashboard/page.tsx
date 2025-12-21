import Link from 'next/link';
import { Plus, FileText, Download, Database, Zap } from 'lucide-react';
import { Button } from '@/components/Button';

// Mock data - in real app, fetch from database
const recentConversions = [
  {
    id: '1',
    filename: 'wells_fargo_jan_2025.csv',
    bankDetected: 'Wells Fargo',
    transactionCount: 127,
    createdAt: new Date('2025-01-15'),
  },
  {
    id: '2',
    filename: 'chase_business_dec_2024.csv',
    bankDetected: 'Chase Bank',
    transactionCount: 89,
    createdAt: new Date('2025-01-10'),
  },
];

export default function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Welcome Section */}
      <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back!
        </h1>
        <p className="text-gray-600 mb-6">
          Convert your bank statements to QuickBooks IIF format in seconds
        </p>
        <div className="flex gap-4">
          <Link href="/convert">
            <Button size="lg" className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              New Conversion
            </Button>
          </Link>
          <Link href="/rules">
            <Button size="lg" variant="outline" className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Manage Rules
            </Button>
          </Link>
          <Link href="/qb-lists">
            <Button size="lg" variant="outline" className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Import QB Lists
            </Button>
          </Link>
        </div>
      </div>

      {/* Recent Conversions */}
      <div className="bg-white rounded-xl shadow-sm p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Recent Conversions
        </h2>

        {recentConversions.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No conversions yet</p>
            <Link href="/convert">
              <Button variant="outline">Create Your First Conversion</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentConversions.map((conversion) => (
              <div
                key={conversion.id}
                className="border border-gray-200 rounded-lg p-6 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <FileText className="w-8 h-8 text-blue-600" />
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {conversion.filename}
                      </h3>
                      <div className="flex gap-4 text-sm text-gray-600 mt-1">
                        <span>{conversion.bankDetected}</span>
                        <span>•</span>
                        <span>{conversion.transactionCount} transactions</span>
                        <span>•</span>
                        <span>{conversion.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download IIF
                    </Button>
                    <Link href={`/convert/${conversion.id}`}>
                      <Button variant="ghost" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}










