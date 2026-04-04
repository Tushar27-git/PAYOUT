import {
  collection,
  addDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Boost } from '@/types';

export const boostService = {
  // Create a new boost record
  async createBoost(boostData: Omit<Boost, 'id' | 'createdAt' | 'expiresAt'>): Promise<string> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + boostData.duration);

    const docRef = await addDoc(collection(db, 'boosts'), {
      ...boostData,
      createdAt: Timestamp.now(),
      expiresAt: Timestamp.fromDate(expiresAt),
    });
    return docRef.id;
  },
};
