'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { messagingService } from '@/services/messagingService';
import { Conversation, Message } from '@/types';
import Link from 'next/link';

export default function StartupMessages() {
  const { userData } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // Load conversations
  useEffect(() => {
    if (!userData?.uid) return;

    setLoading(true);
    const unsubscribe = messagingService.subscribeToConversations(
      userData.uid,
      (convs) => {
        setConversations(convs);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userData?.uid]);

  // Load messages when conversation is selected
  useEffect(() => {
    if (!selectedConversation) return;

    const unsubscribe = messagingService.subscribeToMessages(
      selectedConversation.id,
      (msgs) => {
        setMessages(msgs);
      }
    );

    // Mark as read
    if (userData?.uid) {
      messagingService.markAsRead(selectedConversation.id, userData.uid);
    }

    return () => unsubscribe();
  }, [selectedConversation?.id, userData?.uid]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !userData) return;

    setSending(true);
    try {
      const recipientId = selectedConversation.participants.find(
        (id) => id !== userData.uid
      );

      if (!recipientId) {
        throw new Error('Recipient not found');
      }

      await messagingService.sendMessage(
        selectedConversation.id,
        userData.uid,
        userData.name,
        newMessage,
        recipientId
      );

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const getOtherParticipant = (conversation: Conversation) => {
    const otherUserId = conversation.participants.find(
      (id) => id !== userData?.uid
    );
    return otherUserId
      ? conversation.participantDetails[otherUserId]
      : null;
  };

  if (loading) {
    return (
      <DashboardLayout role="startup">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block w-12 h-12 border-4 border-primary-red border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400">Loading messages...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="startup">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">Messages</h1>
        <p className="text-gray-400">Communicate with investors</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
        {/* Conversations List */}
        <div className="lg:col-span-1">
          <div className="card h-full overflow-y-auto">
            <h2 className="text-xl font-display font-semibold text-white mb-4">
              Conversations
            </h2>
            
            {conversations.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-gray-400 mb-4">No conversations yet</p>
                <Link href="/dashboard/startup/my-startups" className="text-primary-red hover:underline">
                  Investors will contact you about your startups
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {conversations.map((conversation) => {
                  const otherUser = getOtherParticipant(conversation);
                  const unread = conversation.unreadCount?.[userData?.uid || ''] || 0;
                  
                  return (
                    <button
                      key={conversation.id}
                      onClick={() => setSelectedConversation(conversation)}
                      className={`w-full text-left p-4 rounded-lg transition-all duration-300 ${
                        selectedConversation?.id === conversation.id
                          ? 'bg-primary-red/20 border-primary-red'
                          : 'bg-dark-700 hover:bg-dark-600'
                      } border border-dark-600`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-red to-secondary-blue rounded-full flex items-center justify-center">
                            <span className="text-white font-display font-bold">
                              {otherUser?.name.charAt(0) || 'S'}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-white">
                              {otherUser?.name || 'Investor'}
                            </h3>
                            {conversation.startupName && (
                              <p className="text-xs text-gray-400">
                                Re: {conversation.startupName}
                              </p>
                            )}
                          </div>
                        </div>
                        {unread > 0 && (
                          <span className="px-2 py-1 bg-primary-red text-white text-xs rounded-full">
                            {unread}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 line-clamp-1">
                        {conversation.lastMessage}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {conversation.lastMessageTime.toLocaleDateString()}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div className="lg:col-span-2">
          {selectedConversation ? (
            <div className="card h-full flex flex-col">
              {/* Header */}
              <div className="pb-4 border-b border-dark-600 mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-red to-secondary-blue rounded-full flex items-center justify-center">
                    <span className="text-white font-display font-bold text-lg">
                      {getOtherParticipant(selectedConversation)?.name.charAt(0) || 'S'}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-semibold text-white">
                      {getOtherParticipant(selectedConversation)?.name || 'Investor'}
                    </h2>
                    {selectedConversation.startupName && (
                      <p className="text-sm text-gray-400">
                        Regarding: {selectedConversation.startupName}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                {messages.map((message) => {
                  const isOwnMessage = message.senderId === userData?.uid;
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-4 ${
                          isOwnMessage
                            ? 'bg-gradient-to-r from-primary-red to-secondary-blue text-white'
                            : 'bg-dark-700 text-white'
                        }`}
                      >
                        <p className="text-sm mb-1">{message.text}</p>
                        <p className="text-xs opacity-70">
                          {message.createdAt.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input */}
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-red focus:border-transparent"
                  disabled={sending}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sending}
                  className="px-6 py-3 bg-gradient-to-r from-primary-red to-secondary-blue text-white rounded-lg hover:shadow-lg hover:shadow-primary-red/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sending ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          ) : (
            <div className="card h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-500/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-gray-400">Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
