// Type definitions for the application

export interface Startup {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  industry: string;
  stage: string;
  fundingGoal: number;
  fundingRaised?: number;
  views: number;
  isBoosted: boolean;
  boostPlan?: 'Basic' | 'Pro' | 'Premium';
  boostExpiry?: Date;
  createdAt: Date;
  updatedAt?: Date;
}

export interface Investment {
  id: string;
  investorId: string;
  investorName: string;
  startupId: string;
  startupName: string;
  amount: number;
  createdAt: Date;
}

export interface Boost {
  id: string;
  startupId: string;
  plan: 'Basic' | 'Pro' | 'Premium';
  amount: number;
  duration: number; // in days
  createdAt: Date;
  expiresAt: Date;
}

export interface UserData {
  uid: string;
  email: string;
  name: string;
  role: 'investor' | 'startup';
  createdAt: Date;
}

export interface Conversation {
  id: string;
  participants: string[]; // Array of user IDs
  participantDetails: {
    [userId: string]: {
      name: string;
      role: 'investor' | 'startup';
    };
  };
  startupId?: string; // Optional: if conversation is about a specific startup
  startupName?: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount?: {
    [userId: string]: number;
  };
  createdAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Date;
  read: boolean;
}

export const industries = [
  'AI & Machine Learning',
  'Biotechnology',
  'Blockchain',
  'HealthTech',
  'CleanTech',
  'FinTech',
  'EdTech',
  'E-Commerce',
  'SaaS',
  'Hardware',
  'Gaming',
  'Real Estate',
];

export const fundingStages = [
  'Pre-Seed',
  'Seed',
  'Series A',
  'Series B',
  'Series C+',
];

export const boostPlans = [
  {
    name: 'Basic' as const,
    price: 99,
    duration: 7,
    features: [
      'Featured placement',
      'Priority in search',
      'Basic analytics',
      '2x visibility boost',
    ],
  },
  {
    name: 'Pro' as const,
    price: 249,
    duration: 14,
    features: [
      'Premium featured placement',
      'Top of search results',
      'Advanced analytics',
      '5x visibility boost',
      'Investor recommendations',
    ],
    popular: true,
  },
  {
    name: 'Premium' as const,
    price: 499,
    duration: 30,
    features: [
      'Ultimate featured placement',
      'Guaranteed top position',
      'Full analytics suite',
      '10x visibility boost',
      'Direct investor matching',
      'Dedicated support',
    ],
  },
];
