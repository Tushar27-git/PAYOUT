'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

interface UserData {
  uid: string;
  email: string;
  name: string;
  role: 'investor' | 'startup';
  createdAt: Date;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string, role: 'investor' | 'startup') => Promise<void>;
  signIn: (email: string, password: string) => Promise<UserData>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔐 Setting up auth state listener...');
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('🔐 Auth state changed:', user ? `User logged in: ${user.email}` : 'User logged out');
      setUser(user);
      
      if (user) {
        try {
          console.log('📥 Fetching user data from Firestore for uid:', user.uid);
          
          // Fetch user data from Firestore
          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            const data = userDoc.data();
            const userData = {
              uid: user.uid,
              email: user.email || '',
              name: data.name,
              role: data.role,
              createdAt: data.createdAt?.toDate() || new Date(),
            };
            
            console.log('✅ User data loaded successfully:', { 
              uid: userData.uid, 
              name: userData.name, 
              role: userData.role 
            });
            
            setUserData(userData);
          } else {
            console.error('❌ User document not found in Firestore for uid:', user.uid);
            setUserData(null);
          }
        } catch (error) {
          console.error('❌ Error fetching user data:', error);
          setUserData(null);
        }
      } else {
        console.log('ℹ️ No user logged in, clearing userData');
        setUserData(null);
      }
      
      setLoading(false);
      console.log('✅ Auth initialization complete');
    });

    return () => {
      console.log('🔐 Cleaning up auth listener');
      unsubscribe();
    };
  }, []);

  const signUp = async (
    email: string,
    password: string,
    name: string,
    role: 'investor' | 'startup'
  ) => {
    try {
      console.log('📝 Creating new user account:', { email, name, role });
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      console.log('✅ Firebase Auth user created with uid:', user.uid);
      console.log('📝 Creating user document in Firestore...');

      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        name,
        email,
        role,
        createdAt: new Date(),
      });
      
      console.log('✅ User document created successfully in Firestore');
      console.log('✅ Sign up complete!');
    } catch (error) {
      console.error('❌ Error during sign up:', error);
      throw error;
    }
  };

  const signIn = async (email: string, password: string): Promise<UserData> => {
    try {
      console.log('🔑 Signing in user:', email);
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      console.log('✅ Firebase Auth sign in successful for uid:', user.uid);
      console.log('📥 Fetching user data from Firestore...');

      // Fetch user data
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        console.error('❌ User document not found in Firestore');
        throw new Error('User data not found');
      }

      const data = userDoc.data();
      const userData = {
        uid: user.uid,
        email: user.email || '',
        name: data.name,
        role: data.role,
        createdAt: data.createdAt?.toDate() || new Date(),
      };
      
      console.log('✅ Sign in complete! User role:', userData.role);
      return userData;
    } catch (error) {
      console.error('❌ Error during sign in:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      console.log('🚪 Logging out user...');
      await signOut(auth);
      setUserData(null);
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('❌ Error during logout:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, signUp, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
