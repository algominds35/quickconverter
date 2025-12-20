import { User } from 'lucide-react';

// Mock data - in real app, fetch from database
const user = {
  name: 'John Doe',
  email: 'john@example.com',
};

export default function AccountPage() {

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










