import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';

export interface ChatMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string; // ISO
}

export interface ChatThread {
  id: string;               // e.g. `booking:${bookingId}` or `guide:${guideId}`
  title: string;            // display name (guest or guide)
  avatar?: string;
  messages: ChatMessage[];
  unread?: number;
  updatedAt: string;
}

interface ChatCtx {
  threads: ChatThread[];
  getThread: (id: string) => ChatThread | undefined;
  ensureThread: (id: string, title: string, avatar?: string) => ChatThread;
  sendMessage: (threadId: string, text: string, from: 'me' | 'them') => void;
  markRead: (threadId: string) => void;
  deleteThread: (id: string) => void;
}

const ChatContext = createContext<ChatCtx>({} as ChatCtx);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [threads, setThreads] = useState<ChatThread[]>(() =>
    load('tx_chats', [])
  );

  useEffect(() => save('tx_chats', threads), [threads]);

  const getThread = (id: string) => threads.find((t) => t.id === id);

  const ensureThread = (id: string, title: string, avatar?: string): ChatThread => {
    const existing = threads.find((t) => t.id === id);
    if (existing) return existing;
    const created: ChatThread = {
      id,
      title,
      avatar,
      messages: [],
      unread: 0,
      updatedAt: new Date().toISOString(),
    };
    setThreads((prev) => [created, ...prev]);
    return created;
  };

  const sendMessage = (threadId: string, text: string, from: 'me' | 'them') => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: uid(),
                  from,
                  text,
                  time: new Date().toISOString(),
                },
              ],
              updatedAt: new Date().toISOString(),
              unread: from === 'them' ? (t.unread ?? 0) + 1 : t.unread,
            }
          : t
      )
    );
  };

  const markRead = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t))
    );
  };

  const deleteThread = (id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ChatContext.Provider
      value={{ threads, getThread, ensureThread, sendMessage, markRead, deleteThread }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => useContext(ChatContext);