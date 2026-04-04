'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { userData, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="bg-dark-800 border-b border-dark-600">
      <div className="flex items-center justify-between px-8 py-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {userData?.role === 'investor' ? 'Investor' : 'Startup'} Dashboard
          </h2>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-white font-medium">{userData?.name}</p>
            <p className="text-sm text-gray-400">{userData?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-dark-600 text-white rounded-lg hover:bg-dark-500 
                     transition-colors duration-300"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
