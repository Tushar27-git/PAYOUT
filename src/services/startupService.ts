import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  increment,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Startup } from '@/types';

export const startupService = {
  // Create a new startup
  async createStartup(startupData: Omit<Startup, 'id' | 'views' | 'createdAt'>): Promise<string> {
    try {
      console.log('Creating startup with data:', { ...startupData, ownerId: startupData.ownerId });
      
      const docRef = await addDoc(collection(db, 'startups'), {
        ...startupData,
        views: 0,
        fundingRaised: 0,
        createdAt: Timestamp.now(),
      });
      
      console.log('✅ Startup created successfully with ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error creating startup:', error);
      throw error;
    }
  },

  // Get all startups (for investors)
  async getAllStartups(): Promise<Startup[]> {
    try {
      console.log('Fetching all startups from Firestore...');
      
      const q = query(
        collection(db, 'startups'),
        orderBy('isBoosted', 'desc'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const startups = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        boostExpiry: doc.data().boostExpiry?.toDate(),
      } as Startup));
      
      console.log(`✅ Successfully loaded ${startups.length} startups from Firestore`);
      return startups;
    } catch (error) {
      console.error('❌ Error fetching all startups:', error);
      // If composite index is missing, log helpful message
      if (error instanceof Error && error.message.includes('index')) {
        console.error('⚠️ FIRESTORE INDEX REQUIRED: Click the link in the error above to create it');
      }
      throw error;
    }
  },

  // Get startups by owner (for startup dashboard)
  async getStartupsByOwner(ownerId: string): Promise<Startup[]> {
    try {
      console.log('Fetching startups for ownerId:', ownerId);
      
      if (!ownerId) {
        console.warn('⚠️ No ownerId provided, returning empty array');
        return [];
      }
      
      const q = query(
        collection(db, 'startups'),
        where('ownerId', '==', ownerId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const startups = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        boostExpiry: doc.data().boostExpiry?.toDate(),
      } as Startup));
      
      console.log(`✅ Successfully loaded ${startups.length} startups for owner ${ownerId}`);
      
      if (startups.length === 0) {
        console.log('ℹ️ No startups found for this owner. This is normal for new users.');
      }
      
      return startups;
    } catch (error) {
      console.error('❌ Error fetching startups by owner:', error);
      // If composite index is missing, log helpful message
      if (error instanceof Error && error.message.includes('index')) {
        console.error('⚠️ FIRESTORE INDEX REQUIRED: Click the link in the error above to create it');
      }
      throw error;
    }
  },

  // Get a single startup by ID
  async getStartupById(id: string): Promise<Startup | null> {
    try {
      console.log('Fetching startup with ID:', id);
      
      const docRef = doc(db, 'startups', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        // Increment views
        await updateDoc(docRef, {
          views: increment(1),
        });

        console.log('✅ Startup found and view count incremented');
        return {
          id: docSnap.id,
          ...docSnap.data(),
          createdAt: docSnap.data().createdAt?.toDate() || new Date(),
          boostExpiry: docSnap.data().boostExpiry?.toDate(),
        } as Startup;
      }
      
      console.log('⚠️ Startup not found with ID:', id);
      return null;
    } catch (error) {
      console.error('❌ Error fetching startup by ID:', error);
      throw error;
    }
  },

  // Update a startup
  async updateStartup(id: string, updates: Partial<Startup>): Promise<void> {
    try {
      console.log('Updating startup:', id, 'with data:', updates);
      
      const docRef = doc(db, 'startups', id);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
      
      console.log('✅ Startup updated successfully');
    } catch (error) {
      console.error('❌ Error updating startup:', error);
      throw error;
    }
  },

  // Delete a startup
  async deleteStartup(id: string): Promise<void> {
    try {
      console.log('Deleting startup with ID:', id);
      
      await deleteDoc(doc(db, 'startups', id));
      
      console.log('✅ Startup deleted successfully');
    } catch (error) {
      console.error('❌ Error deleting startup:', error);
      throw error;
    }
  },

  // Boost a startup
  async boostStartup(
    id: string,
    plan: 'Basic' | 'Pro' | 'Premium',
    duration: number
  ): Promise<void> {
    try {
      console.log('Boosting startup:', id, 'with plan:', plan, 'for', duration, 'days');
      
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + duration);

      await updateDoc(doc(db, 'startups', id), {
        isBoosted: true,
        boostPlan: plan,
        boostExpiry: Timestamp.fromDate(expiryDate),
      });
      
      console.log('✅ Startup boosted successfully until:', expiryDate.toLocaleDateString());
    } catch (error) {
      console.error('❌ Error boosting startup:', error);
      throw error;
    }
  },
};
