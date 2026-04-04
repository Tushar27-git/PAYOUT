import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  increment,
  setDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Conversation, Message } from '@/types';

export const messagingService = {
  // Get or create a conversation between two users
  async getOrCreateConversation(
    currentUserId: string,
    otherUserId: string,
    currentUserName: string,
    otherUserName: string,
    currentUserRole: 'investor' | 'startup',
    otherUserRole: 'investor' | 'startup',
    startupId?: string,
    startupName?: string
  ): Promise<string> {
    try {
      console.log('Getting or creating conversation between:', currentUserId, 'and', otherUserId);

      // Check if conversation already exists
      const conversationsRef = collection(db, 'conversations');
      const q = query(
        conversationsRef,
        where('participants', 'array-contains', currentUserId)
      );

      const querySnapshot = await getDocs(q);
      
      // Find existing conversation with both participants
      for (const docSnap of querySnapshot.docs) {
        const data = docSnap.data();
        if (data.participants.includes(otherUserId)) {
          console.log('✅ Found existing conversation:', docSnap.id);
          return docSnap.id;
        }
      }

      // Create new conversation
      const conversationData = {
        participants: [currentUserId, otherUserId],
        participantDetails: {
          [currentUserId]: {
            name: currentUserName,
            role: currentUserRole,
          },
          [otherUserId]: {
            name: otherUserName,
            role: otherUserRole,
          },
        },
        startupId: startupId || null,
        startupName: startupName || null,
        lastMessage: 'Conversation started',
        lastMessageTime: Timestamp.now(),
        unreadCount: {
          [currentUserId]: 0,
          [otherUserId]: 0,
        },
        createdAt: Timestamp.now(),
      };

      const docRef = await addDoc(conversationsRef, conversationData);
      console.log('✅ Created new conversation:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error getting/creating conversation:', error);
      throw error;
    }
  },

  // Get all conversations for a user
  async getUserConversations(userId: string): Promise<Conversation[]> {
    try {
      console.log('Fetching conversations for user:', userId);

      const q = query(
        collection(db, 'conversations'),
        where('participants', 'array-contains', userId),
        orderBy('lastMessageTime', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const conversations = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastMessageTime: doc.data().lastMessageTime?.toDate() || new Date(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      } as Conversation));

      console.log(`✅ Found ${conversations.length} conversations`);
      return conversations;
    } catch (error) {
      console.error('❌ Error fetching conversations:', error);
      throw error;
    }
  },

  // Send a message
  async sendMessage(
    conversationId: string,
    senderId: string,
    senderName: string,
    text: string,
    recipientId: string
  ): Promise<string> {
    try {
      console.log('Sending message to conversation:', conversationId);

      // Add message to subcollection
      const messagesRef = collection(db, 'conversations', conversationId, 'messages');
      const messageData = {
        conversationId,
        senderId,
        senderName,
        text,
        createdAt: Timestamp.now(),
        read: false,
      };

      const messageDoc = await addDoc(messagesRef, messageData);

      // Update conversation with last message
      const conversationRef = doc(db, 'conversations', conversationId);
      await updateDoc(conversationRef, {
        lastMessage: text.length > 50 ? text.substring(0, 50) + '...' : text,
        lastMessageTime: Timestamp.now(),
        [`unreadCount.${recipientId}`]: increment(1),
      });

      console.log('✅ Message sent successfully');
      return messageDoc.id;
    } catch (error) {
      console.error('❌ Error sending message:', error);
      throw error;
    }
  },

  // Get messages for a conversation
  async getMessages(conversationId: string): Promise<Message[]> {
    try {
      console.log('Fetching messages for conversation:', conversationId);

      const q = query(
        collection(db, 'conversations', conversationId, 'messages'),
        orderBy('createdAt', 'asc')
      );

      const querySnapshot = await getDocs(q);
      const messages = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      } as Message));

      console.log(`✅ Found ${messages.length} messages`);
      return messages;
    } catch (error) {
      console.error('❌ Error fetching messages:', error);
      throw error;
    }
  },

  // Mark messages as read
  async markAsRead(conversationId: string, userId: string): Promise<void> {
    try {
      const conversationRef = doc(db, 'conversations', conversationId);
      await updateDoc(conversationRef, {
        [`unreadCount.${userId}`]: 0,
      });
      console.log('✅ Messages marked as read');
    } catch (error) {
      console.error('❌ Error marking messages as read:', error);
      throw error;
    }
  },

  // Subscribe to messages in real-time
  subscribeToMessages(
    conversationId: string,
    callback: (messages: Message[]) => void
  ): () => void {
    const q = query(
      collection(db, 'conversations', conversationId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      } as Message));

      callback(messages);
    });

    return unsubscribe;
  },

  // Subscribe to conversations in real-time
  subscribeToConversations(
    userId: string,
    callback: (conversations: Conversation[]) => void
  ): () => void {
    const q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', userId),
      orderBy('lastMessageTime', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const conversations = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastMessageTime: doc.data().lastMessageTime?.toDate() || new Date(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      } as Conversation));

      callback(conversations);
    });

    return unsubscribe;
  },

  // Get unread message count
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const conversations = await this.getUserConversations(userId);
      const total = conversations.reduce((sum, conv) => {
        return sum + (conv.unreadCount?.[userId] || 0);
      }, 0);
      return total;
    } catch (error) {
      console.error('❌ Error getting unread count:', error);
      return 0;
    }
  },
};
