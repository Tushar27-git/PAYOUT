'use client';

import { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';

export default function TestFirebase() {
  const [tests, setTests] = useState({
    envVars: { status: 'pending', message: '' },
    authInit: { status: 'pending', message: '' },
    firestoreInit: { status: 'pending', message: '' },
    firestoreRead: { status: 'pending', message: '' },
    firestoreWrite: { status: 'pending', message: '' },
  });

  useEffect(() => {
    runTests();
  }, []);

  const runTests = async () => {
    // Test 1: Environment Variables
    console.log('🧪 Running Test 1: Environment Variables');
    const envVars = [
      'NEXT_PUBLIC_FIREBASE_API_KEY',
      'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
      'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
      'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
      'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
      'NEXT_PUBLIC_FIREBASE_APP_ID',
    ];

    const missingVars = envVars.filter(
      (varName) => !process.env[varName]
    );

    if (missingVars.length > 0) {
      setTests((prev) => ({
        ...prev,
        envVars: {
          status: 'error',
          message: `Missing variables: ${missingVars.join(', ')}. Check .env.local file.`,
        },
      }));
      return;
    }

    setTests((prev) => ({
      ...prev,
      envVars: {
        status: 'success',
        message: 'All 6 environment variables are set correctly ✅',
      },
    }));

    // Test 2: Firebase Auth Initialization
    console.log('🧪 Running Test 2: Firebase Auth');
    try {
      if (!auth) throw new Error('Auth is undefined');
      setTests((prev) => ({
        ...prev,
        authInit: {
          status: 'success',
          message: `Firebase Auth initialized successfully ✅`,
        },
      }));
    } catch (error) {
      setTests((prev) => ({
        ...prev,
        authInit: {
          status: 'error',
          message: `Auth initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        },
      }));
      return;
    }

    // Test 3: Firestore Initialization
    console.log('🧪 Running Test 3: Firestore Init');
    try {
      if (!db) throw new Error('Firestore is undefined');
      setTests((prev) => ({
        ...prev,
        firestoreInit: {
          status: 'success',
          message: 'Firestore initialized successfully ✅',
        },
      }));
    } catch (error) {
      setTests((prev) => ({
        ...prev,
        firestoreInit: {
          status: 'error',
          message: `Firestore initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        },
      }));
      return;
    }

    // Test 4: Firestore Read
    console.log('🧪 Running Test 4: Firestore Read');
    try {
      const startupsRef = collection(db, 'startups');
      const snapshot = await getDocs(startupsRef);
      setTests((prev) => ({
        ...prev,
        firestoreRead: {
          status: 'success',
          message: `Firestore read successful! Found ${snapshot.size} documents in 'startups' collection ✅`,
        },
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      let message = `Firestore read failed: ${errorMessage}`;
      
      if (errorMessage.includes('permission-denied')) {
        message = '❌ Permission denied! Deploy firestore.rules to fix this.';
      } else if (errorMessage.includes('unavailable')) {
        message = '❌ Cannot connect to Firestore. Check internet connection.';
      }

      setTests((prev) => ({
        ...prev,
        firestoreRead: { status: 'error', message },
      }));
      return;
    }

    // Test 5: Firestore Write
    console.log('🧪 Running Test 5: Firestore Write');
    try {
      const testRef = collection(db, '_connection_test');
      const docRef = await addDoc(testRef, {
        test: true,
        timestamp: new Date(),
      });
      
      // Clean up
      await deleteDoc(doc(db, '_connection_test', docRef.id));
      
      setTests((prev) => ({
        ...prev,
        firestoreWrite: {
          status: 'success',
          message: 'Firestore write successful! Database is fully operational ✅',
        },
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      let message = `Firestore write failed: ${errorMessage}`;
      
      if (errorMessage.includes('permission-denied')) {
        message = '❌ Permission denied! Deploy firestore.rules to enable writes.';
      }

      setTests((prev) => ({
        ...prev,
        firestoreWrite: { status: 'error', message },
      }));
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === 'pending') return '⏳';
    if (status === 'success') return '✅';
    return '❌';
  };

  const getStatusColor = (status: string) => {
    if (status === 'pending') return 'text-yellow-400';
    if (status === 'success') return 'text-green-400';
    return 'text-red-400';
  };

  const allTestsPassed = Object.values(tests).every(
    (test) => test.status === 'success'
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-800 via-dark-900 to-black p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-display font-bold text-white mb-4">
            🔥 Firebase Connection Test
          </h1>
          <p className="text-gray-400 text-lg">
            Diagnosing your Firebase setup...
          </p>
        </div>

        <div className="card space-y-6">
          {/* Test Results */}
          {Object.entries(tests).map(([key, test]) => (
            <div
              key={key}
              className="bg-dark-700 rounded-lg p-6 border border-dark-600"
            >
              <div className="flex items-start space-x-4">
                <div className="text-3xl">{getStatusIcon(test.status)}</div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {key === 'envVars' && 'Environment Variables'}
                    {key === 'authInit' && 'Firebase Authentication'}
                    {key === 'firestoreInit' && 'Firestore Database'}
                    {key === 'firestoreRead' && 'Firestore Read Test'}
                    {key === 'firestoreWrite' && 'Firestore Write Test'}
                  </h3>
                  <p className={`${getStatusColor(test.status)}`}>
                    {test.message || 'Running test...'}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Overall Status */}
          <div
            className={`text-center p-6 rounded-lg ${
              allTestsPassed
                ? 'bg-green-900/20 border-2 border-green-500'
                : tests.envVars.status === 'error'
                ? 'bg-red-900/20 border-2 border-red-500'
                : 'bg-yellow-900/20 border-2 border-yellow-500'
            }`}
          >
            {allTestsPassed ? (
              <>
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-green-400 mb-2">
                  All Tests Passed!
                </h2>
                <p className="text-green-300 mb-6">
                  Your Firebase connection is working perfectly.
                </p>
                <a href="/dashboard/startup" className="btn-primary">
                  Go to Dashboard
                </a>
              </>
            ) : tests.envVars.status === 'error' ? (
              <>
                <div className="text-6xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold text-red-400 mb-2">
                  Configuration Error
                </h2>
                <p className="text-red-300 mb-4">
                  Your .env.local file is missing or incomplete.
                </p>
                <div className="bg-dark-800 rounded p-4 text-left text-sm text-gray-300 mb-4">
                  <p className="font-semibold mb-2">Quick Fix:</p>
                  <ol className="list-decimal list-inside space-y-2">
                    <li>Create a file named <code className="bg-dark-600 px-2 py-1 rounded">.env.local</code> in your project root</li>
                    <li>Copy your Firebase config from Firebase Console</li>
                    <li>Add all 6 environment variables (see .env.local.example)</li>
                    <li>Restart your dev server</li>
                  </ol>
                </div>
                <a
                  href="/EMERGENCY_FIX.md"
                  target="_blank"
                  className="btn-primary"
                >
                  View Detailed Instructions
                </a>
              </>
            ) : (
              <>
                <div className="text-6xl mb-4">🔧</div>
                <h2 className="text-2xl font-bold text-yellow-400 mb-2">
                  Tests In Progress or Failed
                </h2>
                <p className="text-yellow-300 mb-4">
                  Some tests failed. Check the error messages above.
                </p>
                <button
                  onClick={runTests}
                  className="btn-primary"
                >
                  Retry Tests
                </button>
              </>
            )}
          </div>

          {/* Debug Info */}
          <div className="bg-dark-800 rounded-lg p-4">
            <h3 className="text-white font-semibold mb-2">Debug Information</h3>
            <div className="text-xs font-mono text-gray-400 space-y-1">
              <div>Project ID: {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'NOT SET'}</div>
              <div>Auth Domain: {process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'NOT SET'}</div>
              <div>Browser Console: Open DevTools (F12) for detailed logs</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
