'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StartupCard from '@/components/ui/StartupCard';
import { startupService } from '@/services/startupService';
import { Startup, industries as allIndustries, fundingStages as allStages } from '@/types';

export default function ExploreStartups() {
  const [allStartups, setAllStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedIndustry, setSelectedIndustry] = useState('All Industries');
  const [selectedStage, setSelectedStage] = useState('All Stages');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchStartups = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log('📊 Fetching all startups for investor explore page...');

        // Fetch ALL startups from Firestore (not dummy data)
        // This will show boosted startups at the top automatically
        const startups = await startupService.getAllStartups();
        setAllStartups(startups);

      } catch (err) {
        console.error('❌ Error fetching startups:', err);
        
        // Provide specific error messages
        if (err instanceof Error) {
          if (err.message.includes('permission-denied')) {
            setError('Permission denied. Please ensure Firestore rules are deployed correctly.');
          } else if (err.message.includes('unavailable')) {
            setError('Cannot connect to Firebase. Please check your .env.local file.');
          } else if (err.message.includes('index')) {
            setError('Database index required. Click the link in the browser console to create it.');
          } else {
            setError(`Failed to load startups: ${err.message}`);
          }
        } else {
          setError('Failed to load startups. Check browser console for details.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStartups();
  }, []);

  // Client-side filtering of real Firestore data
  const filteredStartups = allStartups.filter(startup => {
    const matchesIndustry = selectedIndustry === 'All Industries' || 
                           startup.industry === selectedIndustry;
    const matchesStage = selectedStage === 'All Stages' || 
                        startup.stage === selectedStage;
    const matchesSearch = searchQuery === '' || 
                         startup.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         startup.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesIndustry && matchesStage && matchesSearch;
  });

  // Prepare filter options with "All" prefix
  const industries = ['All Industries', ...allIndustries];
  const fundingStages = ['All Stages', ...allStages];

  if (loading) {
    return (
      <DashboardLayout role="investor">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block w-12 h-12 border-4 border-primary-red border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400">Loading startups...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout role="investor">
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
    <DashboardLayout role="investor">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          Explore Startups
        </h1>
        <p className="text-gray-400">
          Discover and invest in innovative startups across industries
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Search
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search startups..."
              className="input-field"
            />
          </div>

          {/* Industry Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Industry
            </label>
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="input-field"
            >
              {industries.map(industry => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>

          {/* Stage Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Funding Stage
            </label>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="input-field"
            >
              {fundingStages.map(stage => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-gray-400">
          Showing <span className="text-white font-semibold">
            {filteredStartups.length}
          </span> startup{filteredStartups.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Startups Grid */}
      {filteredStartups.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredStartups.map(startup => (
            <StartupCard key={startup.id} startup={startup} />
          ))}
        </div>
      ) : allStartups.length === 0 ? (
        <div className="card text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-500/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            No startups available yet
          </h3>
          <p className="text-gray-400">
            Check back soon for new investment opportunities
          </p>
        </div>
      ) : (
        <div className="card text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-500/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            No startups found
          </h3>
          <p className="text-gray-400">
            Try adjusting your filters or search query
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}
