'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { startupService } from '@/services/startupService';
import { investmentService } from '@/services/investmentService';
import { messagingService } from '@/services/messagingService';
import { useAuth } from '@/contexts/AuthContext';
import { Startup, Investment } from '@/types';

export default function StartupDetail({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();
  const { userData } = useAuth();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startingConversation, setStartingConversation] = useState(false);

  useEffect(() => {
    const fetchStartupData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch startup by ID from Firestore
        const startupData = await startupService.getStartupById(id);
        
        if (!startupData) {
          setError('Startup not found');
          return;
        }

        setStartup(startupData);

        // Fetch investments for this startup
        const startupInvestments = await investmentService.getInvestmentsByStartup(id);
        setInvestments(startupInvestments);

      } catch (err) {
        console.error('Error fetching startup:', err);
        setError('Failed to load startup details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchStartupData();
  }, [id]);

  const handleMessageStartup = async () => {
    if (!userData || !startup) return;

    setStartingConversation(true);
    try {
      // Get or create conversation with the startup owner
      const conversationId = await messagingService.getOrCreateConversation(
        userData.uid,
        startup.ownerId,
        userData.name,
        'Startup Owner', // We'll fetch the actual name from users collection if needed
        userData.role,
        'startup',
        startup.id,
        startup.name
      );

      // Navigate to messages page
      router.push('/dashboard/investor/messages');
    } catch (error) {
      console.error('Error starting conversation:', error);
      alert('Failed to start conversation. Please try again.');
    } finally {
      setStartingConversation(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="investor">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block w-12 h-12 border-4 border-primary-red border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400">Loading startup details...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !startup) {
    return (
      <DashboardLayout role="investor">
        <div className="card text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            {error || 'Startup not found'}
          </h3>
          <button
            onClick={() => window.history.back()}
            className="btn-primary mt-4"
          >
            Go Back
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const fundingRaised = startup.fundingRaised || 0;
  const progressPercentage = startup.fundingGoal > 0 
    ? (fundingRaised / startup.fundingGoal) * 100 
    : 0;

  return (
    <DashboardLayout role="investor">
      {/* Back Button */}
      <button
        onClick={() => window.history.back()}
        className="text-gray-400 hover:text-white transition-colors duration-300 mb-6 
                 flex items-center space-x-2"
      >
        <span>←</span>
        <span>Back</span>
      </button>

      {/* Header */}
      <div className="card mb-8">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6">
          <div className="flex-1">
            {startup.isBoosted && (
              <span className="inline-block px-3 py-1 bg-gradient-to-r from-yellow-500 
                             to-orange-500 text-white text-xs font-display font-semibold 
                             rounded-full mb-4">
                BOOSTED
              </span>
            )}
            <h1 className="text-4xl font-display font-bold text-white mb-4">
              {startup.name}
            </h1>
            <p className="text-gray-300 text-lg mb-4">
              {startup.description}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-dark-600 text-gray-300 text-sm rounded-full">
                {startup.industry}
              </span>
              <span className="px-3 py-1 bg-dark-600 text-gray-300 text-sm rounded-full">
                {startup.stage}
              </span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button 
              onClick={handleMessageStartup}
              disabled={startingConversation}
              className="btn-secondary whitespace-nowrap flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>{startingConversation ? 'Loading...' : 'Message Startup'}</span>
            </button>
            <button className="btn-primary whitespace-nowrap">
              Express Interest
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <p className="text-gray-400 text-sm mb-2">Funding Goal</p>
          <p className="text-2xl font-display font-bold text-white">
            ${(startup.fundingGoal / 1000000).toFixed(1)}M
          </p>
        </div>
        <div className="card">
          <p className="text-gray-400 text-sm mb-2">Raised</p>
          <p className="text-2xl font-display font-bold text-green-400">
            ${(fundingRaised / 1000000).toFixed(1)}M
          </p>
        </div>
        <div className="card">
          <p className="text-gray-400 text-sm mb-2">Investors</p>
          <p className="text-2xl font-display font-bold text-white">
            {investments.length}
          </p>
        </div>
        <div className="card">
          <p className="text-gray-400 text-sm mb-2">Views</p>
          <p className="text-2xl font-display font-bold text-white">
            {startup.views.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Funding Progress */}
      <div className="card mb-8">
        <h2 className="text-2xl font-display font-bold text-white mb-6">
          Funding Progress
        </h2>
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Progress</span>
            <span className="text-white font-semibold">
              {Math.round(progressPercentage)}% Complete
            </span>
          </div>
          <div className="w-full bg-dark-600 rounded-full h-4 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary-red to-secondary-blue 
                       transition-all duration-500"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Progress Chart Placeholder */}
        <div className="bg-dark-600 rounded-lg p-8 mt-6">
          <div className="h-48 flex items-center justify-center border-2 border-dashed border-dark-500 rounded-lg">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-gray-400 text-sm">
                Funding progress analytics
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Investments */}
        <div className="card">
          <h2 className="text-2xl font-display font-bold text-white mb-6">
            Recent Investments
          </h2>
          {investments.length > 0 ? (
            <div className="space-y-4">
              {investments.slice(0, 5).map((investment) => (
                <InvestmentItem
                  key={investment.id}
                  investor={investment.investorName}
                  amount={`$${(investment.amount / 1000).toFixed(0)}K`}
                  date={investment.createdAt.toLocaleDateString()}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400">No investments yet</p>
            </div>
          )}
        </div>

        {/* Startup Info */}
        <div className="card">
          <h2 className="text-2xl font-display font-bold text-white mb-6">
            About This Startup
          </h2>
          <div className="space-y-4">
            <div>
              <p className="text-gray-400 text-sm mb-1">Industry</p>
              <p className="text-white font-semibold">{startup.industry}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Funding Stage</p>
              <p className="text-white font-semibold">{startup.stage}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Listed On</p>
              <p className="text-white font-semibold">
                {startup.createdAt.toLocaleDateString()}
              </p>
            </div>
            {startup.isBoosted && startup.boostExpiry && (
              <div>
                <p className="text-gray-400 text-sm mb-1">Boost Expires</p>
                <p className="text-white font-semibold">
                  {startup.boostExpiry.toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function InvestmentItem({ investor, amount, date }: {
  investor: string;
  amount: string;
  date: string;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-dark-600 
                  last:border-0">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-red to-secondary-blue 
                      rounded-full flex items-center justify-center">
          <span className="text-white font-display font-bold">
            {investor.charAt(0)}
          </span>
        </div>
        <div>
          <h4 className="text-white font-semibold">{investor}</h4>
          <p className="text-gray-400 text-sm">{date}</p>
        </div>
      </div>
      <p className="text-green-400 font-display font-bold">{amount}</p>
    </div>
  );
}
