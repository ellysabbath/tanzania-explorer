import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';

export interface Notification {
  id: string;
  title: string;
  message?: string;
  type: 'booking' | 'review' | 'trip' | 'system' | 'promo';
  link?: string;
  read: boolean;
  createdAt: string;
}

interface NotifCtx {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotifCtx>({} as NotifCtx);

const demoNotifications: Notification[] = [
  {
    id: 'n1',
    title: 'Welcome to Tanzania Explorer! 🎉',
    message: 'Start exploring exotic places and plan your trip.',
    type: 'system',
    link: '/discover',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: 'n2',
    title: 'Serengeti is trending 🔥',
    message: 'See why travelers love the Serengeti this season.',
    type: 'promo',
    link: '/place/serengeti',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: 'n3',
    title: 'Your trip was saved',
    message: 'You can continue planning anytime.',
    type: 'trip',
    link: '/itinerary',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(() =>
    load('tx_notifications', demoNotifications)
  );

  useEffect(() => save('tx_notifications', notifications), [notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const addNotification: NotifCtx['addNotification'] = (n) => {
    setNotifications((prev) => [
      {
        ...n,
        id: uid(),
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const markAsRead = (id: string) =>
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const removeNotification = (id: string) =>
    setNotifications((prev) => prev.filter((n) => n.id !== id));

  const clearAll = () => setNotifications([]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllRead,
        removeNotification,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => useContext(NotificationContext);