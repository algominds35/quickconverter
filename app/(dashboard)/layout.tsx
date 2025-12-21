import Link from 'next/link';
import { LogOut, Home, Settings, Database, Zap } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="text-2xl font-bold text-blue-600">
              BankToQB
            </Link>
            
            <nav className="flex items-center gap-6">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <Home className="w-5 h-5" />
                <span>Dashboard</span>
              </Link>
              <Link
                href="/qb-lists"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <Database className="w-5 h-5" />
                <span>QB Lists</span>
              </Link>
              <Link
                href="/rules"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <Zap className="w-5 h-5" />
                <span>Rules</span>
              </Link>
              <Link
                href="/account"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <Settings className="w-5 h-5" />
                <span>Account</span>
              </Link>
              <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}


