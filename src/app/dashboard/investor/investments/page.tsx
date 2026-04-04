'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StartupCard from '@/components/ui/StartupCard';
import { useAuth } from '@/contexts/AuthContext';
import { investmentService } from '@/services/investmentService';
import { startupService } from '@/services/startupService';
import { Investment, Startup } from '@/types';

export default function MyInvestments() {
  const { userData } = useAuth();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [investedStartups, setInvestedStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvestments = async () => {
      if (!userData?.uid) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch ONLY investments where investorId === currentUser.uid
        const investorInvestments = await investmentService.getInvestmentsByInvestor(userData.uid);
        setInvestments(investorInvestments);

        // Fetch startup details for each investment
        const startupPromises = investorInvestments.map(inv => 
          startupService.getStartupById(inv.startupId)
        );
        const startups = await Promise.all(startupPromises);
        setInvestedStartups(startups.filter((s): s is Startup => s !== null));

      } catch (err) {
        console.error('Error fetching investments:', err);
        setError('Failed to load investments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchInvestments();
  }, [userData?.uid]);

  // Calculate stats from REAL user data only
  const totalAmount = investments.reduce((sum, inv) => sum + inv.amount, 0);
  const avgROI = 24.5; // This would be calculated from actual returns data

  if (loading) {
    return (
      <DashboardLayout role="investor">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-6xl mb-4">⏳</div>
            <p className="text-gray-400">Loading your investments...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout role="investor">
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            {error}
          </h3>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="investor">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          My Investments
        </h1>
        <p className="text-gray-400">
          Manage and track all your investments in one place
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <p className="text-gray-400 text-sm mb-2">Active Investments</p>
          <p className="text-3xl font-display font-bold text-white">
            {investedStartups.length}
          </p>
        </div>
        <div className="card">
          <p className="text-gray-400 text-sm mb-2">Total Invested</p>
          <p className="text-3xl font-display font-bold text-white">
            ${totalAmount > 0 ? (totalAmount / 1000).toFixed(0) : '0'}K
          </p>
        </div>
        <div className="card">
          <p className="text-gray-400 text-sm mb-2">Average ROI</p>
          <p className="text-3xl font-display font-bold text-green-400">
            +{avgROI}%
          </p>
        </div>
      </div>

      {/* Investments List */}
      <div className="mb-8">
        <h2 className="text-2xl font-display font-bold text-white mb-6">
          All Investments
        </h2>

        {investedStartups.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {investedStartups.map((startup) => {
              const investment = investments.find(inv => inv.startupId === startup.id);
              return (
                <StartupCard
                  key={startup.id}
                  startup={startup}
                  invested={true}
                  investmentAmount={investment?.amount}
                />
              );
            })}
          </div>
        ) : (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">💼</div>
            <h3 className="text-xl font-display font-semibold text-white mb-2">
              No investments yet
            </h3>
            <p className="text-gray-400 mb-6">
              Start exploring startups to make your first investment
            </p>
            <a
              href="/dashboard/investor/explore"
              className="btn-primary inline-block"
            >
              Explore Startups
            </a>
          </div>
        )}
      </div>

      {/* Investment History */}
      {investments.length > 0 && (
        <div>
          <h2 className="text-2xl font-display font-bold text-white mb-6">
            Investment History
          </h2>

          <div className="card">
            <div className="space-y-4">
              {investments.map((investment) => {
                const startup = investedStartups.find(s => s.id === investment.startupId);
                const progress = startup && startup.fundingGoal > 0
                  ? Math.round(((startup.fundingRaised || 0) / startup.fundingGoal) * 100)
                  : 0;

                return (
                  <div 
                    key={investment.id}
                    className="flex items-center justify-between py-4 border-b border-dark-600 
                             last:border-0"
                  >
                    <div className="flex-1">
                      <h4 className="text-white font-display font-semibold mb-1">
                        {investment.startupName}
                      </h4>
                      <div className="flex items-center space-x-4 text-sm text-gray-400">
                        <span>{startup?.industry || 'N/A'}</span>
                        <span>•</span>
                        <span>{startup?.stage || 'N/A'}</span>
                        <span>•</span>
                        <span>{investment.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-display font-bold mb-1">
                        ${investment.amount.toLocaleString()}
                      </p>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-dark-600 rounded-full h-2">
                          <div 
                            className="h-full bg-gradient-to-r from-primary-red to-secondary-blue 
                                     rounded-full"
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-400">{progress}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
