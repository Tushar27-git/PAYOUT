'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/Card';
import StartupCard from '@/components/ui/StartupCard';
import { useAuth } from '@/contexts/AuthContext';
import { investmentService } from '@/services/investmentService';
import { startupService } from '@/services/startupService';
import { Investment, Startup } from '@/types';

export default function InvestorDashboard() {
  const { userData } = useAuth();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [investedStartups, setInvestedStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvestorData = async () => {
      if (!userData?.uid) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch investments for this investor
        const investorInvestments = await investmentService.getInvestmentsByInvestor(userData.uid);
        setInvestments(investorInvestments);

        // Fetch startup details for each investment
        const startupPromises = investorInvestments.map(inv => 
          startupService.getStartupById(inv.startupId)
        );
        const startups = await Promise.all(startupPromises);
        setInvestedStartups(startups.filter((s): s is Startup => s !== null));

      } catch (err) {
        console.error('Error fetching investor data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchInvestorData();
  }, [userData?.uid]);

  // Calculate stats from real data
  const totalInvestments = investments.length;
  const totalAmount = investments.reduce((sum, inv) => sum + inv.amount, 0);

  // Calculate average progress based on startup funding goals
  const avgProgress = investedStartups.length > 0
    ? Math.round(
        investedStartups.reduce((sum, startup) => {
          const progress = startup.fundingGoal > 0 
            ? (startup.fundingRaised || 0) / startup.fundingGoal * 100 
            : 0;
          return sum + progress;
        }, 0) / investedStartups.length
      )
    : 0;

  if (loading) {
    return (
      <DashboardLayout role="investor">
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
          Welcome back, {userData?.name}
        </h1>
        <p className="text-gray-400">
          Here's an overview of your investment portfolio
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total Investments"
          value={totalInvestments}
          icon="💼"
          color="blue"
        />
        <StatCard
          title="Total Amount Invested"
          value={totalAmount > 0 ? `$${(totalAmount / 1000).toFixed(0)}K` : '$0'}
          icon="💰"
          color="red"
        />
        <StatCard
          title="Average Progress"
          value={`${avgProgress}%`}
          icon="📈"
          color="green"
        />
      </div>

      {/* Recent Investments */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display font-bold text-white">
            Recent Investments
          </h2>
          <a 
            href="/dashboard/investor/investments"
            className="text-secondary-blue hover:text-secondary-blue-light 
                     transition-colors duration-300 font-medium"
          >
            View All →
          </a>
        </div>
        
        {investedStartups.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {investedStartups.slice(0, 3).map((startup) => {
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
            <div className="text-6xl mb-4">📊</div>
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
      </section>

      {/* Portfolio Performance */}
      <section className="mb-8">
        <h2 className="text-2xl font-display font-bold text-white mb-6">
          Portfolio Performance
        </h2>
        
        <div className="card">
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <p className="text-gray-400">
                Performance charts will be displayed here
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="text-2xl font-display font-bold text-white mb-6">
          Quick Actions
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <a
            href="/dashboard/investor/explore"
            className="card group cursor-pointer hover:border-primary-red transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-display font-semibold text-white mb-2 
                             group-hover:text-primary-red transition-colors duration-300">
                  Explore New Startups
                </h3>
                <p className="text-gray-400">
                  Discover and invest in innovative startups
                </p>
              </div>
              <div className="text-4xl">🔍</div>
            </div>
          </a>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-display font-semibold text-white mb-2">
                  View Portfolio Analytics
                </h3>
                <p className="text-gray-400">
                  Deep dive into your investment performance
                </p>
              </div>
              <div className="text-4xl">📈</div>
            </div>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
