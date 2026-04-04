'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { startupService } from '@/services/startupService';
import { industries as allIndustries, fundingStages as allStages, Startup } from '@/types';

export default function EditStartup({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { userData } = useAuth();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    industry: '',
    stage: '',
    fundingGoal: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStartup = async () => {
      try {
        const data = await startupService.getStartupById(id);
        
        if (!data) {
          setError('Startup not found');
          return;
        }

        // Verify ownership
        if (data.ownerId !== userData?.uid) {
          setError('You do not have permission to edit this startup');
          return;
        }

        setStartup(data);
        setFormData({
          name: data.name,
          description: data.description,
          industry: data.industry,
          stage: data.stage,
          fundingGoal: data.fundingGoal.toString(),
        });
      } catch (err) {
        setError('Failed to load startup');
      } finally {
        setLoading(false);
      }
    };

    if (userData?.uid) {
      fetchStartup();
    }
  }, [id, userData?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      await startupService.updateStartup(id, {
        name: formData.name,
        description: formData.description,
        industry: formData.industry,
        stage: formData.stage,
        fundingGoal: parseFloat(formData.fundingGoal),
      });

      router.push('/dashboard/startup/my-startups');
    } catch (err) {
      setError('Failed to update startup');
    } finally {
      setSaving(false);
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

  if (error || !startup) {
    return (
      <DashboardLayout role="startup">
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-display font-semibold text-white mb-2">
            {error || 'Startup not found'}
          </h3>
          <button
            onClick={() => router.push('/dashboard/startup/my-startups')}
            className="btn-primary mt-4"
          >
            Back to My Startups
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="startup">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          Edit Startup
        </h1>
        <p className="text-gray-400">
          Update your startup information
        </p>
      </div>

      <div className="max-w-3xl">
        <form onSubmit={handleSubmit} className="card space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Startup Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              required
              disabled={saving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field min-h-[120px] resize-none"
              required
              disabled={saving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Industry *
            </label>
            <select
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              className="input-field"
              required
              disabled={saving}
            >
              {allIndustries.map(industry => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Funding Stage *
            </label>
            <select
              value={formData.stage}
              onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
              className="input-field"
              required
              disabled={saving}
            >
              {allStages.map(stage => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Funding Goal (USD) *
            </label>
            <input
              type="number"
              value={formData.fundingGoal}
              onChange={(e) => setFormData({ ...formData, fundingGoal: e.target.value })}
              className="input-field"
              min="0"
              required
              disabled={saving}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.push('/dashboard/startup/my-startups')}
              className="px-8 py-4 bg-dark-600 text-white font-display font-semibold 
                       rounded-lg hover:bg-dark-500 transition-colors duration-300"
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
