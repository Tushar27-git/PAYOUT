'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { startupService } from '@/services/startupService';
import { industries as allIndustries, fundingStages as allStages } from '@/types';

export default function AddStartup() {
  const router = useRouter();
  const { userData } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    industry: '',
    stage: '',
    fundingGoal: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userData?.uid) {
      setError('You must be logged in to add a startup');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // CRITICAL: Save to Firestore with ownerId = currentUser.uid
      await startupService.createStartup({
        ownerId: userData.uid, // THIS IS THE KEY - ties startup to current user
        name: formData.name,
        description: formData.description,
        industry: formData.industry,
        stage: formData.stage,
        fundingGoal: parseFloat(formData.fundingGoal),
        views: 0,
        isBoosted: false,
      });

      // Success - redirect to my startups
      router.push('/dashboard/startup/my-startups');
      
    } catch (err) {
      console.error('Error creating startup:', err);
      setError('Failed to create startup. Please try again.');
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="startup">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          Add New Startup
        </h1>
        <p className="text-gray-400">
          Fill in the details to list your startup
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-600/20 border border-red-600 rounded-lg">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Form */}
      <div className="max-w-3xl">
        <form onSubmit={handleSubmit} className="card space-y-6">
          {/* Startup Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
              Startup Name *
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              placeholder="Enter your startup name"
              required
              disabled={loading}
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium 
                         text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field min-h-[120px] resize-none"
              placeholder="Describe your startup, mission, and what makes it unique"
              required
              disabled={loading}
            />
            <p className="text-gray-500 text-sm mt-2">
              {formData.description.length} characters
            </p>
          </div>

          {/* Industry */}
          <div>
            <label htmlFor="industry" className="block text-sm font-medium 
                         text-gray-300 mb-2">
              Industry *
            </label>
            <select
              id="industry"
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              className="input-field"
              required
              disabled={loading}
            >
              <option value="">Select industry</option>
              {allIndustries.map(industry => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>

          {/* Funding Stage */}
          <div>
            <label htmlFor="stage" className="block text-sm font-medium 
                         text-gray-300 mb-2">
              Funding Stage *
            </label>
            <select
              id="stage"
              value={formData.stage}
              onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
              className="input-field"
              required
              disabled={loading}
            >
              <option value="">Select funding stage</option>
              {allStages.map(stage => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>

          {/* Funding Goal */}
          <div>
            <label htmlFor="fundingGoal" className="block text-sm font-medium 
                         text-gray-300 mb-2">
              Funding Goal (USD) *
            </label>
            <input
              type="number"
              id="fundingGoal"
              value={formData.fundingGoal}
              onChange={(e) => setFormData({ ...formData, fundingGoal: e.target.value })}
              className="input-field"
              placeholder="1000000"
              min="0"
              required
              disabled={loading}
            />
            <p className="text-gray-500 text-sm mt-2">
              Enter the total amount you're looking to raise
            </p>
          </div>

          {/* Additional Information */}
          <div className="bg-dark-600 rounded-lg p-4">
            <h3 className="text-white font-display font-semibold mb-2">
              💡 Tips for a Great Listing
            </h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>• Write a clear, compelling description of your startup</li>
              <li>• Highlight what makes your startup unique</li>
              <li>• Be specific about your funding goals</li>
              <li>• Choose the most accurate industry and stage</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-8 py-4 bg-dark-600 text-white font-display font-semibold 
                       rounded-lg hover:bg-dark-500 transition-colors duration-300"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Startup'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
