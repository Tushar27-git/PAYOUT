'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StartupCard from '@/components/ui/StartupCard';
import { useAuth } from '@/contexts/AuthContext';
import { startupService } from '@/services/startupService';
import { Startup } from '@/types';

export default function MyStartups() {
  const { userData } = useAuth();
  const [myStartups, setMyStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStartups = async () => {
      if (!userData?.uid) return;

      try {
        setLoading(true);
        setError(null);

        // CRITICAL: Fetch ONLY startups where ownerId === currentUser.uid
        const startups = await startupService.getStartupsByOwner(userData.uid);
        setMyStartups(startups);

      } catch (err) {
        console.error('Error fetching startups:', err);
        setError('Failed to load your startups. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchStartups();
  }, [userData?.uid]);

  const handleDeleteStartup = async (startupId: string) => {
    if (!confirm('Are you sure you want to delete this startup?')) {
      return;
    }

    try {
      // Delete from Firestore
      await startupService.deleteStartup(startupId);
      
      // Update local state
      setMyStartups(prev => prev.filter(s => s.id !== startupId));
      
      alert('Startup deleted successfully');
    } catch (err) {
      console.error('Error deleting startup:', err);
      alert('Failed to delete startup. Please try again.');
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="startup">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block w-12 h-12 border-4 border-primary-red border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400">Loading your startups...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout role="startup">
        <div className="card text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            {error}
          </h3>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="startup">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          My Startups
        </h1>
        <p className="text-gray-400">
          Manage all your listed startups
        </p>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center 
                    gap-4 mb-8">
        <div className="flex items-center space-x-4">
          <span className="text-gray-400">
            {myStartups.length} startup{myStartups.length !== 1 ? 's' : ''}
          </span>
        </div>
        <a
          href="/dashboard/startup/add"
          className="btn-primary"
        >
          + Add New Startup
        </a>
      </div>

      {/* Startups Grid */}
      {myStartups.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {myStartups.map(startup => (
            <div key={startup.id} className="relative">
              <StartupCard 
                startup={startup} 
                showActions={true}
                onDelete={() => handleDeleteStartup(startup.id)}
              />
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="card text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-500/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            No startups yet
          </h3>
          <p className="text-gray-400 mb-6">
            Get started by adding your first startup
          </p>
          <a
            href="/dashboard/startup/add"
            className="btn-primary inline-block"
          >
            Add Your First Startup
          </a>
        </div>
      )}
    </DashboardLayout>
  );
}
