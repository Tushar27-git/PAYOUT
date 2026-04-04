'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function InvestorLogin() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);
      const userData = await signIn(formData.email, formData.password);
      
      if (userData.role !== 'investor') {
        setError('This account is not registered as an investor. Please use the startup login.');
        return;
      }

      router.push('/dashboard/investor');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link href="/">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-red to-secondary-blue 
                         bg-clip-text text-transparent mb-2">
              PayOut
            </h1>
          </Link>
          <h2 className="text-2xl font-bold text-white mb-2">Investor Login</h2>
          <p className="text-gray-400">Welcome back, investor!</p>
        </div>

        <div className="card">
          {error && (
            <div className="mb-4 p-3 bg-red-600/20 border border-red-600 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input-field"
                placeholder="you@example.com"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="input-field"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="w-full btn-primary"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Don't have an account?{' '}
              <Link href="/auth/investor/signup" className="text-primary-red hover:text-primary-red-light">
                Sign up
              </Link>
            </p>
            <p className="text-gray-400 mt-2">
              Are you a startup?{' '}
              <Link href="/auth/startup/login" className="text-secondary-blue hover:text-secondary-blue-light">
                Login as Startup
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
