import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Investment } from '@/types';

export const investmentService = {
  // Create a new investment
  async createInvestment(investmentData: Omit<Investment, 'id' | 'createdAt'>): Promise<string> {
    try {
      console.log('Creating investment:', investmentData);
      
      const docRef = await addDoc(collection(db, 'investments'), {
        ...investmentData,
        createdAt: Timestamp.now(),
      });
      
      console.log('✅ Investment created successfully with ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error creating investment:', error);
      throw error;
    }
  },

  // Get investments by investor
  async getInvestmentsByInvestor(investorId: string): Promise<Investment[]> {
    try {
      console.log('Fetching investments for investorId:', investorId);
      
      if (!investorId) {
        console.warn('⚠️ No investorId provided, returning empty array');
        return [];
      }
      
      const q = query(
        collection(db, 'investments'),
        where('investorId', '==', investorId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const investments = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      } as Investment));
      
      console.log(`✅ Successfully loaded ${investments.length} investments for investor ${investorId}`);
      
      if (investments.length === 0) {
        console.log('ℹ️ No investments found for this investor. This is normal for new users.');
      }
      
      return investments;
    } catch (error) {
      console.error('❌ Error fetching investments by investor:', error);
      if (error instanceof Error && error.message.includes('index')) {
        console.error('⚠️ FIRESTORE INDEX REQUIRED: Click the link in the error above to create it');
      }
      throw error;
    }
  },

  // Get investments by startup
  async getInvestmentsByStartup(startupId: string): Promise<Investment[]> {
    try {
      console.log('Fetching investments for startupId:', startupId);
      
      if (!startupId) {
        console.warn('⚠️ No startupId provided, returning empty array');
        return [];
      }
      
      const q = query(
        collection(db, 'investments'),
        where('startupId', '==', startupId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const investments = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      } as Investment));
      
      console.log(`✅ Successfully loaded ${investments.length} investments for startup ${startupId}`);
      return investments;
    } catch (error) {
      console.error('❌ Error fetching investments by startup:', error);
      if (error instanceof Error && error.message.includes('index')) {
        console.error('⚠️ FIRESTORE INDEX REQUIRED: Click the link in the error above to create it');
      }
      throw error;
    }
  },

  // Get total investment amount for a startup
  async getTotalInvestmentForStartup(startupId: string): Promise<number> {
    try {
      const investments = await this.getInvestmentsByStartup(startupId);
      const total = investments.reduce((total, inv) => total + inv.amount, 0);
      console.log(`Total investment for startup ${startupId}: $${total}`);
      return total;
    } catch (error) {
      console.error('❌ Error calculating total investment:', error);
      throw error;
    }
  },
};
