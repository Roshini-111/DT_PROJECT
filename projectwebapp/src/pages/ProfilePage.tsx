import React from 'react';

const ProfilePage: React.FC = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-200">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Your Profile</h2>
        <div className="space-y-4">
          <div>
            <span className="font-semibold text-gray-700">Email:</span>
            <span className="ml-2 text-gray-900">{user.email || 'Not set'}</span>
          </div>
          <div>
            <span className="font-semibold text-gray-700">Yoga Level:</span>
            <span className="ml-2 text-gray-900">{user.level || 'Not set'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
