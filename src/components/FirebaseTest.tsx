'use client';

import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

/**
 * Firebase Connection Test Component
 * 
 * Add this to any page temporarily to diagnose Firebase connection issues.
 * 
 * Usage:
 * import FirebaseTest from '@/components/FirebaseTest';
 * 
 * Then in your component:
 * <FirebaseTest />
 */
export default function FirebaseTest() {
  const [results, setResults] = useState<{
    config: 'checking' | 'success' | 'error';
    auth: 'checking' | 'success' | 'error';
    firestore: 'checking' | 'success' | 'error';
    details: string[];
  }>({
    config: 'checking',
    auth: 'checking',
    firestore: 'checking',
    details: [],
  });

  useEffect(() => {
    const runTests = async () => {
      const details: string[] = [];

      // Test 1: Check Firebase Config
      try {
        if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
          throw new Error('NEXT_PUBLIC_FIREBASE_API_KEY is missing');
        }
        if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
          throw new Error('NEXT_PUBLIC_FIREBASE_PROJECT_ID is missing');
        }
        details.push('✅ Firebase config environment variables are set');
        setResults(prev => ({ ...prev, config: 'success' }));
      } catch (error) {
        details.push(`❌ Config Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        setResults(prev => ({ ...prev, config: 'error' }));
      }

      // Test 2: Check Firebase Auth
      try {
        if (!auth) {
          throw new Error('Firebase Auth is not initialized');
        }
        details.push('✅ Firebase Auth is initialized');
        details.push(`Auth ready: ${auth.app.name}`);
        setResults(prev => ({ ...prev, auth: 'success' }));
      } catch (error) {
        details.push(`❌ Auth Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        setResults(prev => ({ ...prev, auth: 'error' }));
      }

      // Test 3: Check Firestore Connection
      try {
        if (!db) {
          throw new Error('Firestore is not initialized');
        }
        details.push('✅ Firestore is initialized');
        
        // Try to read from Firestore
        details.push('Testing Firestore read...');
        const testCollection = collection(db, 'startups');
        await getDocs(testCollection);
        details.push('✅ Firestore read test successful');
        setResults(prev => ({ ...prev, firestore: 'success' }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        
        if (errorMessage.includes('permission-denied')) {
          details.push('❌ Firestore Error: Permission denied');
          details.push('Solution: Deploy Firestore rules from firestore.rules file');
        } else if (errorMessage.includes('not-found')) {
          details.push('⚠️ Firestore: No data found (this is OK for new projects)');
        } else {
          details.push(`❌ Firestore Error: ${errorMessage}`);
        }
        setResults(prev => ({ ...prev, firestore: 'error' }));
      }

      setResults(prev => ({ ...prev, details }));
    };

    runTests();
  }, []);

  const getStatusIcon = (status: 'checking' | 'success' | 'error') => {
    if (status === 'checking') return '⏳';
    if (status === 'success') return '✅';
    return '❌';
  };

  const getStatusColor = (status: 'checking' | 'success' | 'error') => {
    if (status === 'checking') return 'text-yellow-400';
    if (status === 'success') return 'text-green-400';
    return 'text-red-400';
  };

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900 border border-gray-700 rounded-lg p-6 max-w-md shadow-xl z-50">
      <h3 className="text-white font-bold text-lg mb-4">🔥 Firebase Connection Test</h3>
      
      <div className="space-y-2 mb-4">
        <div className={`flex items-center space-x-2 ${getStatusColor(results.config)}`}>
          <span>{getStatusIcon(results.config)}</span>
          <span>Configuration</span>
        </div>
        <div className={`flex items-center space-x-2 ${getStatusColor(results.auth)}`}>
          <span>{getStatusIcon(results.auth)}</span>
          <span>Firebase Auth</span>
        </div>
        <div className={`flex items-center space-x-2 ${getStatusColor(results.firestore)}`}>
          <span>{getStatusIcon(results.firestore)}</span>
          <span>Firestore Database</span>
        </div>
      </div>

      <div className="bg-gray-800 rounded p-3 max-h-48 overflow-y-auto">
        <div className="text-xs font-mono text-gray-300 space-y-1">
          {results.details.map((detail, idx) => (
            <div key={idx}>{detail}</div>
          ))}
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-400">
        Check browser console (F12) for detailed logs
      </div>
    </div>
  );
}
