'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { startupService } from '@/services/startupService';
import { boostPlans } from '@/types';
import { Startup } from '@/types';

export default function BoostStartup() {
  const router = useRouter();
  const { userData } = useAuth();
  const [startups, setStartups] = useState<Startup[]>([]);
  const [selectedStartup, setSelectedStartup] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStartups = async () => {
      if (!userData?.uid) return;

      try {
        const userStartups = await startupService.getStartupsByOwner(userData.uid);
        setStartups(userStartups);
      } catch (err) {
        console.error('Error fetching startups:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStartups();
  }, [userData?.uid]);

  const handleBoost = async (planName: 'Basic' | 'Pro' | 'Premium', duration: number) => {
    if (!selectedStartup) {
      alert('Please select a startup to boost');
      return;
    }

    try {
      await startupService.boostStartup(selectedStartup, planName, duration);
      alert('Startup boosted successfully!');
      router.push('/dashboard/startup/my-startups');
    } catch (err) {
      console.error('Error boosting startup:', err);
      alert('Failed to boost startup. Please try again.');
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="startup">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-400">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="startup">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          Boost Your Startup
        </h1>
        <p className="text-gray-400">
          Increase visibility and attract more investors
        </p>
      </div>

      {startups.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🚀</div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            No startups to boost
          </h3>
          <p className="text-gray-400 mb-6">
            Add a startup first to boost it
          </p>
          <button
            onClick={() => router.push('/dashboard/startup/add')}
            className="btn-primary"
          >
            Add Startup
          </button>
        </div>
      ) : (
        <>
          <div className="card mb-8">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Select Startup to Boost
            </label>
            <select
              value={selectedStartup}
              onChange={(e) => setSelectedStartup(e.target.value)}
              className="input-field"
            >
              <option value="">Choose a startup</option>
              {startups.map(startup => (
                <option key={startup.id} value={startup.id}>
                  {startup.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {boostPlans.map((plan) => (
              <div
                key={plan.name}
                className={`card relative ${plan.popular ? 'border-2 border-primary-red' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="px-4 py-1 bg-gradient-to-r from-primary-red to-secondary-blue 
                                   text-white text-xs font-semibold rounded-full">
                      MOST POPULAR
                    </span>
                  </div>
                )}

                <h3 className="text-2xl font-display font-bold text-white mb-2">
                  {plan.name}
                </h3>
                <div className="mb-4">
                  <span className="text-4xl font-display font-bold text-white">
                    ${plan.price}
                  </span>
                  <span className="text-gray-400 ml-2">/ {plan.duration}</span>
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="text-green-400 mt-1">✓</span>
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleBoost(plan.name, plan.duration)}
                  className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-primary-red to-secondary-blue text-white hover:shadow-lg'
                      : 'bg-dark-600 text-white hover:bg-dark-500'
                  }`}
                  disabled={!selectedStartup}
                >
                  Choose {plan.name}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
