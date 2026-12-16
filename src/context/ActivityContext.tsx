import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Activity, ActivityType } from '../types';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';
import { useAuth } from './AuthContext';

interface ActivityCtx {
  /** Current user's activities (for the tourist dashboard) */
  activities: Activity[];
  /** ALL activities across every user (for admin views) */
  allActivities: Activity[];
  /** Get activities for any specific user */
  getUserActivities: (userId: string) => Activity[];
  /** Log a new activity for the current user */
  log: (
    type: ActivityType,
    title: string,
    opts?: {
      description?: string;
      icon?: string;
      link?: string;
      meta?: Record<string, string | number>;
    }
  ) => void;
  /** Clear the current user's history */
  clearHistory: () => void;
  /** Remove a single activity */
  removeActivity: (id: string) => void;
  /** Export the current user's history as JSON */
  exportHistory: () => string;
}

const emptyCtx: ActivityCtx = {
  activities: [],
  allActivities: [],
  getUserActivities: () => [],
  log: () => {},
  clearHistory: () => {},
  removeActivity: () => {},
  exportHistory: () => '[]',
};

const ActivityContext = createContext<ActivityCtx>(emptyCtx);

const MAX_ACTIVITIES = 500;

export function ActivityProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>(() =>
    load<Activity[]>('tx_activities', [])
  );

  useEffect(() => {
    save('tx_activities', activities);
  }, [activities]);

  /* current user's activities (filtered) */
  const userActivities = user
    ? activities.filter((a) => a.userId === user.id)
    : [];

  /* all activities sorted by newest first */
  const allActivities = [...activities].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  /* helper to get any user's activities */
  const getUserActivities = (userId: string) =>
    activities
      .filter((a) => a.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const log: ActivityCtx['log'] = (type, title, opts) => {
    if (!user) return;
    const entry: Activity = {
      id: uid(),
      type,
      title,
      description: opts?.description,
      icon: opts?.icon,
      link: opts?.link,
      meta: opts?.meta,
      createdAt: new Date().toISOString(),
      userId: user.id,
    };
    setActivities((prev) => [entry, ...prev].slice(0, MAX_ACTIVITIES));
  };

  const clearHistory = () => {
    if (!user) return;
    setActivities((prev) => prev.filter((a) => a.userId !== user.id));
  };

  const removeActivity = (id: string) => {
    setActivities((prev) => prev.filter((a) => a.id !== id));
  };

  const exportHistory = (): string => {
    const data = userActivities.map((a) => ({
      date: a.createdAt,
      type: a.type,
      title: a.title,
      description: a.description,
      meta: a.meta,
    }));
    return JSON.stringify(data, null, 2);
  };

  return (
    <ActivityContext.Provider
      value={{
        activities: userActivities,
        allActivities,
        getUserActivities,
        log,
        clearHistory,
        removeActivity,
        exportHistory,
      }}
    >
      {children}
    </ActivityContext.Provider>
  );
}

export const useActivity = () => useContext(ActivityContext);