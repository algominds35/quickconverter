'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/Button';
import { Plus, Check, Settings } from 'lucide-react';

interface Profile {
  id: string;
  name: string;
  isActive: boolean;
  defaultAccount?: string;
  createdAt: Date;
}

export default function ProfilesPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      const res = await fetch('/api/profiles');
      if (res.ok) {
        const data = await res.json();
        setProfiles(data.profiles);
      }
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
    }
  };

  const createProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProfileName }),
      });

      if (res.ok) {
        setNewProfileName('');
        setShowCreate(false);
        fetchProfiles();
      }
    } catch (error) {
      console.error('Failed to create profile:', error);
    }
  };

  const activateProfile = async (id: string) => {
    try {
      await fetch(`/api/profiles/${id}/activate`, { method: 'POST' });
      fetchProfiles();
    } catch (error) {
      console.error('Failed to activate profile:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Profiles</h1>
            <p className="text-gray-600 mt-1">
              Manage separate settings for different companies
            </p>
          </div>
          <Button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            New Profile
          </Button>
        </div>

        {showCreate && (
          <form onSubmit={createProfile} className="mb-6 p-4 bg-blue-50 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Name
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="e.g., ABC Company LLC"
                required
              />
              <Button type="submit">Create</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowCreate(false);
                  setNewProfileName('');
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {profiles.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No profiles created yet</p>
              <Button variant="outline" onClick={() => setShowCreate(true)}>
                Create Your First Profile
              </Button>
            </div>
          ) : (
            profiles.map((profile) => (
              <div
                key={profile.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  profile.isActive
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => !profile.isActive && activateProfile(profile.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {profile.isActive && (
                      <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-gray-900">{profile.name}</h3>
                      <p className="text-sm text-gray-600">
                        {profile.isActive ? 'Active Profile' : 'Click to activate'}
                      </p>
                      {profile.defaultAccount && (
                        <p className="text-xs text-gray-500 mt-1">
                          Default: {profile.defaultAccount}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <button className="p-2 hover:bg-gray-100 rounded">
                    <Settings className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-semibold text-yellow-900 mb-2">About Profiles</h3>
          <p className="text-sm text-yellow-800">
            Profiles let you manage separate companies with different accounts, rules, and settings.
            Switch between profiles to work on different company files.
          </p>
        </div>
      </div>
    </div>
  );
}









