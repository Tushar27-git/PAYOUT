'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/Card';
import StartupCard from '@/components/ui/StartupCard';
import { useAuth } from '@/contexts/AuthContext';
import { startupService } from '@/services/startupService';
import { Startup } from '@/types';

export default function StartupDashboard() {
  const { userData } = useAuth();
  const [myStartups, setMyStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStartups = async () => {
      if (!userData?.uid) {
        console.log('⏳ Waiting for user authentication...');
        return;
      }

      try {
        setLoading(true);
        setError(null);

        console.log('📊 Fetching startups for user:', userData.uid);

        // Fetch ONLY startups where ownerId === currentUser.uid
        const startups = await startupService.getStartupsByOwner(userData.uid);
        setMyStartups(startups);

      } catch (err) {
        console.error('❌ Error fetching startups:', err);
        
        // Provide specific error messages based on error type
        if (err instanceof Error) {
          if (err.message.includes('permission-denied')) {
            setError('Permission denied. Please ensure Firestore rules are deployed correctly. Check EMERGENCY_FIX.md for help.');
          } else if (err.message.includes('unavailable')) {
            setError('Cannot connect to Firebase. Please check your internet connection and .env.local file.');
          } else if (err.message.includes('not-found')) {
            setError('Firebase project not found. Please verify your .env.local configuration.');
          } else {
            setError(`Failed to load your startups: ${err.message}. Check browser console for details.`);
          }
        } else {
          setError('Failed to load your startups. Please check browser console (F12) for details.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStartups();
  }, [userData?.uid]);

  // Calculate stats from REAL user data only
  const totalViews = myStartups.reduce((sum, s) => sum + s.views, 0);
  const boostedCount = myStartups.filter(s => s.isBoosted).length;

  if (loading) {
    return (
      <DashboardLayout role="startup">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-6xl mb-4">⏳</div>
            <p className="text-gray-400">Loading your dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout role="startup">
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-display font-semibold text-white mb-4">
            Unable to Load Dashboard
          </h3>
          <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 mb-6 max-w-2xl mx-auto">
            <p className="text-red-300 text-sm mb-2">
              {error}
            </p>
          </div>
          <div className="space-y-2 text-sm text-gray-400 mb-6">
            <p>Common fixes:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Check that .env.local file exists with Firebase credentials</li>
              <li>Verify Firestore rules are deployed (see firestore.rules)</li>
              <li>Ensure Firebase Authentication and Firestore are enabled</li>
              <li>Check browser console (F12) for detailed error messages</li>
            </ul>
          </div>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Retry
            </button>
            <a
              href="/test-firebase"
              className="btn-secondary"
            >
              Test Firebase Connection
            </a>
          </div>
          <div className="mt-6 text-xs text-gray-500">
            See EMERGENCY_FIX.md for detailed troubleshooting
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="startup">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          Welcome back, {userData?.name}
        </h1>
        <p className="text-gray-400">
          Manage your startups and track investor interest
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total Startups"
          value={myStartups.length}
          icon="🚀"
          color="red"
        />
        <StatCard
          title="Total Views"
          value={totalViews.toLocaleString()}
          icon="👁️"
          color="blue"
        />
        <StatCard
          title="Boosted Startups"
          value={boostedCount}
          icon="⚡"
          color="green"
        />
      </div>

      {/* Quick Actions */}
      <section className="mb-8">
        <h2 className="text-2xl font-display font-bold text-white mb-6">
          Quick Actions
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <a
            href="/dashboard/startup/add"
            className="card group cursor-pointer hover:border-primary-red transition-all duration-300"
          >
            <div className="text-center">
              <div className="text-5xl mb-4">➕</div>
              <h3 className="text-xl font-display font-semibold text-white mb-2 
                           group-hover:text-primary-red transition-colors duration-300">
                Add New Startup
              </h3>
              <p className="text-gray-400">
                List a new startup to attract investors
              </p>
            </div>
          </a>

          <a
            href="/dashboard/startup/boost"
            className="card group cursor-pointer hover:border-primary-red transition-all duration-300"
          >
            <div className="text-center">
              <div className="text-5xl mb-4">⚡</div>
              <h3 className="text-xl font-display font-semibold text-white mb-2 
                           group-hover:text-primary-red transition-colors duration-300">
                Boost Startup
              </h3>
              <p className="text-gray-400">
                Increase visibility with premium features
              </p>
            </div>
          </a>

          <div className="card">
            <div className="text-center">
              <div className="text-5xl mb-4">📊</div>
              <h3 className="text-xl font-display font-semibold text-white mb-2">
                View Analytics
              </h3>
              <p className="text-gray-400">
                Track performance and investor interest
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* My Startups */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display font-bold text-white">
            My Startups
          </h2>
          <a 
            href="/dashboard/startup/my-startups"
            className="text-primary-red hover:text-primary-red-light 
                     transition-colors duration-300 font-medium"
          >
            View All →
          </a>
        </div>
        
        {myStartups.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {myStartups.slice(0, 3).map(startup => (
              <StartupCard 
                key={startup.id} 
                startup={startup} 
                showActions={true}
              />
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">🚀</div>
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
      </section>

      {/* Recent Activity */}
      <section>
        <h2 className="text-2xl font-display font-bold text-white mb-6">
          Recent Activity
        </h2>
        
        <div className="card">
          {myStartups.length > 0 ? (
            <div className="space-y-4">
              {myStartups.slice(0, 4).map((startup, index) => (
                <ActivityItem
                  key={startup.id}
                  icon={index === 0 ? "👁️" : index === 1 ? "💼" : index === 2 ? "⚡" : "📊"}
                  title={`Activity on ${startup.name}`}
                  description={`Your startup has ${startup.views} views`}
                  time="Recently"
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📊</div>
              <p className="text-gray-400">No activity yet</p>
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

function ActivityItem({ icon, title, description, time }: {
  icon: string;
  title: string;
  description: string;
  time: string;
}) {
  return (
    <div className="flex items-start space-x-4 py-3 border-b border-dark-600 last:border-0">
      <div className="text-2xl">{icon}</div>
      <div className="flex-1">
        <h4 className="text-white font-semibold mb-1">{title}</h4>
        <p className="text-gray-400 text-sm">{description}</p>
      </div>
      <span className="text-gray-500 text-sm">{time}</span>
    </div>
  );
}
