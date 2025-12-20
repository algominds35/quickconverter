import { Button } from '@/components/Button';
import { CreditCard, User, FileText } from 'lucide-react';

// Mock data - in real app, fetch from database
const user = {
  name: 'John Doe',
  email: 'john@example.com',
  subscriptionStatus: 'trial',
  trialEndsAt: new Date('2025-02-01'),
};

const savedRules = [
  { id: '1', name: 'Starbucks → Coffee expense', isActive: true },
  { id: '2', name: 'Payroll → Income', isActive: true },
  { id: '3', name: 'Amazon → Office supplies', isActive: false },
];

export default function AccountPage() {
  const daysLeft = Math.ceil(
    (user.trialEndsAt.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Section */}
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <User className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Profile</h2>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              value={user.name}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              readOnly
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={user.email}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              readOnly
            />
          </div>
        </div>
      </div>

      {/* Subscription Section */}
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <CreditCard className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Subscription</h2>
        </div>

        {user.subscriptionStatus === 'trial' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800">
              <strong>Free Trial:</strong> {daysLeft} days remaining
            </p>
            <p className="text-sm text-yellow-700 mt-1">
              After your trial ends, you'll need to subscribe to continue using BankToQB
            </p>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <p className="font-semibold text-gray-900">Professional Plan</p>
              <p className="text-sm text-gray-600">Unlimited conversions, all features</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">$29</p>
              <p className="text-sm text-gray-600">/month</p>
            </div>
          </div>

          <Button className="w-full" size="lg">
            Upgrade to Professional
          </Button>

          <p className="text-center text-xs text-gray-500">
            Billing powered by Stripe. Cancel anytime.
          </p>
        </div>
      </div>

      {/* Saved Rules */}
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <FileText className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Saved Rules</h2>
        </div>

        {savedRules.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No saved rules yet. Create rules while editing transactions.
          </p>
        ) : (
          <div className="space-y-3">
            {savedRules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={rule.isActive}
                    className="w-4 h-4 text-blue-600"
                    readOnly
                  />
                  <span className="text-gray-900">{rule.name}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-600">
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Button variant="outline" className="w-full mt-4">
          Create New Rule
        </Button>
      </div>

      {/* Usage Stats */}
      <div className="bg-white rounded-xl shadow-sm p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Usage This Month
        </h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600">15</p>
            <p className="text-sm text-gray-600 mt-1">Conversions</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600">1,247</p>
            <p className="text-sm text-gray-600 mt-1">Transactions</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600">∞</p>
            <p className="text-sm text-gray-600 mt-1">Limit</p>
          </div>
        </div>
      </div>
    </div>
  );
}










