import Link from 'next/link';
import { ArrowRight, CheckCircle, Upload, Edit, Download } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="text-2xl font-bold text-blue-600">BankToQB</div>
          <div className="flex gap-4">
            <Link href="/login" className="text-gray-600 hover:text-gray-900">
              Login
            </Link>
            <Link
              href="/sign-up"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Convert Bank Statements to QuickBooks
          <span className="text-blue-600"> In Seconds</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Upload your CSV bank statement, edit your transactions, and download a perfect IIF file for QuickBooks Desktop. No manual entry. No errors.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/sign-up"
            className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 flex items-center gap-2"
          >
            Try Free for 7 Days <ArrowRight className="w-5 h-5" />
          </Link>
          <button className="border-2 border-gray-300 px-8 py-4 rounded-lg text-lg font-semibold hover:border-gray-400">
            Watch Demo
          </button>
        </div>
        
        <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>20+ Banks Supported</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>Unlimited Conversions</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>No Credit Card for Trial</span>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">1. Upload CSV</h3>
            <p className="text-gray-600">
              Drag and drop your bank statement CSV file. We automatically detect your bank format.
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Edit className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">2. Review & Edit</h3>
            <p className="text-gray-600">
              Preview your transactions in an easy-to-edit table. Make any adjustments needed.
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Download className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">3. Download IIF</h3>
            <p className="text-gray-600">
              Get your perfectly formatted IIF file ready to import into QuickBooks Desktop.
            </p>
          </div>
        </div>
      </section>

      {/* Supported Banks */}
      <section className="container mx-auto px-4 py-20 bg-gray-50">
        <h2 className="text-3xl font-bold text-center mb-12">Supported Banks</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {['Chase', 'Bank of America', 'Wells Fargo', 'Citibank', 'Capital One', 'U.S. Bank', 'PNC Bank', 'TD Bank'].map((bank) => (
            <div key={bank} className="bg-white p-4 rounded-lg text-center font-semibold text-gray-700 shadow-sm">
              {bank}
            </div>
          ))}
        </div>
        <p className="text-center mt-8 text-gray-600">+ Many more banks supported</p>
      </section>

      {/* Pricing */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-blue-600 text-white p-8 text-center">
            <h3 className="text-2xl font-bold mb-2">Professional</h3>
            <div className="text-5xl font-bold mb-2">$29</div>
            <div className="text-blue-100">per month</div>
          </div>
          <div className="p-8">
            <ul className="space-y-4 mb-8">
              {[
                'Unlimited conversions',
                'All bank formats supported',
                'Editable transaction table',
                'Save custom rules',
                'Download history',
                'Email support',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/sign-up"
              className="block w-full bg-blue-600 text-white text-center px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              Start 7-Day Free Trial
            </Link>
            <p className="text-center text-sm text-gray-500 mt-4">
              No credit card required
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2025 BankToQB. All rights reserved.</p>
          <div className="flex gap-6 justify-center mt-4">
            <Link href="/terms" className="hover:text-gray-900">Terms</Link>
            <Link href="/privacy" className="hover:text-gray-900">Privacy</Link>
            <Link href="/contact" className="hover:text-gray-900">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}










