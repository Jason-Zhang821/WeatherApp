import { create } from 'zustand';

import type { ChatMessage, ChatThread, Listing } from '../types';

type ChatState = {
  messages: ChatMessage[];
  threads: ChatThread[];
  createThreadForListing: (listing: Listing, buyerName: string, buyerId: string) => ChatThread;
  createThreadForSeller: (
    sellerId: string,
    sellerName: string,
    buyerName: string,
    buyerId: string,
    listing?: Listing,
  ) => ChatThread;
  getMessagesForThread: (threadId: string) => ChatMessage[];
  getThreadById: (threadId: string) => ChatThread | undefined;
  sendMessage: (threadId: string, senderId: string, senderName: string, body: string) => void;
};

const now = Date.now();

const seededThreads: ChatThread[] = [
  {
    buyerName: 'Aina',
    id: 'thread-1',
    lastMessage: 'Can meet near the library after 4 pm?',
    listingId: '1',
    listingTitle: 'Calculus Early Transcendentals',
    sellerName: 'Aina',
    unreadCount: 2,
    updatedAt: new Date(now - 1000 * 60 * 16).toISOString(),
  },
  {
    buyerName: 'Wei Ming',
    id: 'thread-2',
    lastMessage: 'Keyboard is still available.',
    listingId: '2',
    listingTitle: 'Logitech Bluetooth Keyboard',
    sellerName: 'Wei Ming',
    unreadCount: 0,
    updatedAt: new Date(now - 1000 * 60 * 90).toISOString(),
  },
];

const seededMessages: ChatMessage[] = [
  {
    body: 'Hi, is the calculus book still available?',
    createdAt: new Date(now - 1000 * 60 * 24).toISOString(),
    id: 'message-1',
    senderId: 'guest',
    senderName: 'Guest Seller',
    threadId: 'thread-1',
  },
  {
    body: 'Yes, still available. It has a few highlights.',
    createdAt: new Date(now - 1000 * 60 * 20).toISOString(),
    id: 'message-2',
    senderId: 'seller-1',
    senderName: 'Aina',
    threadId: 'thread-1',
  },
  {
    body: 'Can meet near the library after 4 pm?',
    createdAt: new Date(now - 1000 * 60 * 16).toISOString(),
    id: 'message-3',
    senderId: 'seller-1',
    senderName: 'Aina',
    threadId: 'thread-1',
  },
  {
    body: 'Is the keyboard still available?',
    createdAt: new Date(now - 1000 * 60 * 120).toISOString(),
    id: 'message-4',
    senderId: 'guest',
    senderName: 'Guest Seller',
    threadId: 'thread-2',
  },
  {
    body: 'Keyboard is still available.',
    createdAt: new Date(now - 1000 * 60 * 90).toISOString(),
    id: 'message-5',
    senderId: 'seller-2',
    senderName: 'Wei Ming',
    threadId: 'thread-2',
  },
];

export const useChatStore = create<ChatState>((set, get) => ({
  messages: seededMessages,
  threads: seededThreads,
  createThreadForListing: (listing, buyerName, buyerId) => {
    const existingThread = get().threads.find((thread) => thread.listingId === listing.id);
    if (existingThread) {
      const hydratedThread = {
        ...existingThread,
        listingTitle: existingThread.listingTitle || listing.title,
        sellerName: existingThread.sellerName || listing.sellerName,
      };

      if (hydratedThread !== existingThread) {
        set((state) => ({
          threads: state.threads.map((thread) => (thread.id === hydratedThread.id ? hydratedThread : thread)),
        }));
      }

      return hydratedThread;
    }

    const thread: ChatThread = {
      buyerName,
      id: `thread-${Date.now()}`,
      lastMessage: `Hi, is ${listing.title} still available?`,
      listingId: listing.id,
      listingTitle: listing.title,
      sellerName: listing.sellerName,
      unreadCount: 0,
      updatedAt: new Date().toISOString(),
    };

    const message: ChatMessage = {
      body: thread.lastMessage,
      createdAt: thread.updatedAt,
      id: `message-${Date.now()}`,
      senderId: buyerId,
      senderName: buyerName,
      threadId: thread.id,
    };

    set((state) => ({
      messages: [...state.messages, message],
      threads: [thread, ...state.threads],
    }));

    return thread;
  },
  createThreadForSeller: (sellerId, sellerName, buyerName, buyerId, listing) => {
    const threadKey = listing?.id ?? `seller-${sellerId}`;
    const existingThread = get().threads.find((thread) => thread.listingId === threadKey);
    if (existingThread) {
      return existingThread;
    }

    const createdAt = new Date().toISOString();
    const thread: ChatThread = {
      buyerName,
      id: `thread-${Date.now()}`,
      lastMessage: `Hi ${sellerName}, I saw your seller profile.`,
      listingId: threadKey,
      listingTitle: listing?.title ?? `${sellerName}'s seller profile`,
      sellerName,
      unreadCount: 0,
      updatedAt: createdAt,
    };

    const message: ChatMessage = {
      body: thread.lastMessage,
      createdAt,
      id: `message-${Date.now()}`,
      senderId: buyerId,
      senderName: buyerName,
      threadId: thread.id,
    };

    set((state) => ({
      messages: [...state.messages, message],
      threads: [thread, ...state.threads],
    }));

    return thread;
  },
  getMessagesForThread: (threadId) => get().messages.filter((message) => message.threadId === threadId),
  getThreadById: (threadId) => get().threads.find((thread) => thread.id === threadId),
  sendMessage: (threadId, senderId, senderName, body) => {
    const trimmedBody = body.trim();
    if (!trimmedBody) {
      return;
    }

    const createdAt = new Date().toISOString();
    const message: ChatMessage = {
      body: trimmedBody,
      createdAt,
      id: `message-${Date.now()}`,
      senderId,
      senderName,
      threadId,
    };

    set((state) => ({
      messages: [...state.messages, message],
      threads: state.threads
        .map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                lastMessage: trimmedBody,
                unreadCount: 0,
                updatedAt: createdAt,
              }
            : thread,
        )
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    }));
  },
}));
