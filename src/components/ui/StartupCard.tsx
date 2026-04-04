'use client';

import Link from 'next/link';
import { Startup } from '@/types';

interface StartupCardProps {
  startup: Startup;
  showActions?: boolean;
  invested?: boolean;
  investmentAmount?: number;
  onDelete?: () => void;
}

export default function StartupCard({ 
  startup, 
  showActions = false, 
  invested = false,
  investmentAmount,
  onDelete
}: StartupCardProps) {
  const fundingRaised = startup.fundingRaised || 0;
  const progressPercentage = startup.fundingGoal > 0 
    ? (fundingRaised / startup.fundingGoal) * 100 
    : 0;

  // Calculate investor count from funding data (placeholder - would need investment service)
  const investorCount = 0; // This would be calculated from actual investment data

  return (
    <div className="card group">
      {/* Boosted Badge */}
      {startup.isBoosted && (
        <div className="flex items-center space-x-2 mb-4">
          <span className="px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 
                         text-white text-xs font-display font-semibold rounded-full">
            BOOSTED
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-display font-bold text-white mb-2 
                       group-hover:text-primary-red transition-colors duration-300">
            {startup.name}
          </h3>
          <p className="text-gray-400 text-sm line-clamp-2 mb-3">
            {startup.description}
          </p>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="px-3 py-1 bg-dark-600 text-gray-300 text-xs rounded-full">
          {startup.industry}
        </span>
        <span className="px-3 py-1 bg-dark-600 text-gray-300 text-xs rounded-full">
          {startup.stage}
        </span>
      </div>

      {/* Funding Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-400">Funding Progress</span>
          <span className="text-white font-semibold">
            ${(fundingRaised / 1000000).toFixed(1)}M / 
            ${(startup.fundingGoal / 1000000).toFixed(1)}M
          </span>
        </div>
        <div className="w-full bg-dark-600 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary-red to-secondary-blue 
                     transition-all duration-500"
            style={{ width: `${Math.min(progressPercentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{Math.round(progressPercentage)}% funded</span>
          <span>{investorCount} investors</span>
        </div>
      </div>

      {/* Investment Info */}
      {invested && investmentAmount && (
        <div className="bg-dark-600 rounded-lg p-3 mb-4">
          <p className="text-gray-400 text-sm">Your Investment</p>
          <p className="text-white font-display font-bold text-lg">
            ${investmentAmount.toLocaleString()}
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="flex items-center justify-between text-sm text-gray-400 mb-4 
                    pb-4 border-b border-dark-600">
        <div className="flex items-center space-x-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span>{startup.views.toLocaleString()} views</span>
        </div>
      </div>

      {/* Actions */}
      {showActions ? (
        <div className="grid grid-cols-3 gap-2">
          <Link
            href={`/dashboard/startup/edit/${startup.id}`}
            className="px-4 py-2 bg-dark-600 text-white text-center rounded-lg 
                     hover:bg-dark-500 transition-colors duration-300 text-sm font-medium"
          >
            Edit
          </Link>
          <Link
            href={`/dashboard/startup/boost`}
            className="px-4 py-2 bg-primary-red text-white text-center rounded-lg 
                     hover:bg-primary-red-dark transition-colors duration-300 text-sm font-medium"
          >
            Boost
          </Link>
          {onDelete && (
            <button
              onClick={onDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg 
                       hover:bg-red-700 transition-colors duration-300 text-sm font-medium"
            >
              Delete
            </button>
          )}
        </div>
      ) : (
        <Link
          href={`/dashboard/startup/${startup.id}`}
          className="block w-full px-4 py-3 bg-gradient-to-r from-primary-red to-secondary-blue 
                   text-white text-center rounded-lg hover:shadow-lg hover:shadow-primary-red/30 
                   transition-all duration-300 font-display font-semibold"
        >
          View Details
        </Link>
      )}
    </div>
  );
}
