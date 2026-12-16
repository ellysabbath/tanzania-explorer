import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User, UserDevice } from '../types';
import { load, save } from '../lib/storage';
import { uid } from '../lib/utils';

interface UsersCtx {
  users: User[];
  devices: UserDevice[];
  addUser: (u: User) => void;
  updateUser: (u: User) => void;
  removeUser: (id: string) => void;
  getUserDevices: (userId: string) => UserDevice[];
  addDevice: (device: Omit<UserDevice, 'id'>) => UserDevice;
  detectAndSaveDevice: (userId: string) => UserDevice;
  getUserById: (id: string) => User | undefined;
}

const emptyCtx: UsersCtx = {
  users: [],
  devices: [],
  addUser: () => {},
  updateUser: () => {},
  removeUser: () => {},
  getUserDevices: () => [],
  addDevice: () => {
    throw new Error('UsersProvider missing');
  },
  detectAndSaveDevice: () => {
    throw new Error('UsersProvider missing');
  },
  getUserById: () => undefined,
};

const UsersContext = createContext<UsersCtx>(emptyCtx);

/* ================================================================== */
/*  DEMO USERS                                                         */
/* ================================================================== */

const demoUsers: User[] = [
  {
    id: 'host1',
    name: 'Kilimanjaro Hospitality Group',
    email: 'host@tx.com',
    role: 'host',
    language: 'English',
    currency: 'USD',
    budgetType: 'high',
    interests: ['Safari', 'Culture'],
    travelStyle: 'Couple',
  },
  {
    id: 'admin1',
    name: 'Admin',
    email: 'admin@tx.com',
    role: 'admin',
    language: 'English',
    currency: 'USD',
    budgetType: 'mid',
    interests: [],
    travelStyle: 'Solo',
  },
  {
    id: 'guide1',
    name: 'Joseph Mwangi',
    email: 'guide@tx.com',
    role: 'guide',
    language: 'English',
    currency: 'USD',
    budgetType: 'mid',
    interests: ['Safari', 'Adventure'],
    travelStyle: 'Solo',
  },
  {
    id: 'tourist1',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'tourist',
    language: 'English',
    currency: 'USD',
    budgetType: 'mid',
    interests: ['Beach', 'Safari'],
    travelStyle: 'Couple',
  },
  {
    id: 'tourist2',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    role: 'tourist',
    language: 'Kiswahili',
    currency: 'TZS',
    budgetType: 'low',
    interests: ['Mountain'],
    travelStyle: 'Solo',
  },
  {
    id: 'tourist3',
    name: 'Michael Chen',
    email: 'mike@example.com',
    role: 'tourist',
    language: 'Chinese',
    currency: 'USD',
    budgetType: 'high',
    interests: ['Adventure', 'Culture'],
    travelStyle: 'Family',
  },
];

/* ================================================================== */
/*  DEVICE DETECTION                                                   */
/* ================================================================== */

function detectDeviceInfo(): {
  name: string;
  type: UserDevice['type'];
  os: string;
  browser: string;
} {
  const ua = navigator.userAgent;

  /* OS */
  let os = 'Unknown OS';
  if (/Windows NT 10/.test(ua)) os = 'Windows 10/11';
  else if (/Windows NT/.test(ua)) os = 'Windows';
  else if (/Mac OS X/.test(ua)) os = 'macOS';
  else if (/Android/.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
  else if (/Linux/.test(ua)) os = 'Linux';

  /* Browser */
  let browser = 'Unknown Browser';
  if (/Edg\//.test(ua)) browser = 'Microsoft Edge';
  else if (/Chrome\//.test(ua) && !/Edg|OPR/.test(ua)) browser = 'Chrome';
  else if (/Firefox\//.test(ua)) browser = 'Firefox';
  else if (/Safari\//.test(ua) && !/Chrome/.test(ua)) browser = 'Safari';
  else if (/OPR\//.test(ua)) browser = 'Opera';

  /* Type */
  let type: UserDevice['type'] = 'desktop';
  if (/Mobi|Android|iPhone/i.test(ua)) type = 'mobile';
  else if (/iPad|Tablet/i.test(ua)) type = 'tablet';

  const name = `${browser} on ${os}`;

  return { name, type, os, browser };
}

function makeDeviceId(): string {
  const k = 'tx_device_id';
  let id = localStorage.getItem(k);
  if (!id) {
    id = uid() + '-' + uid();
    localStorage.setItem(k, id);
  }
  return id;
}

/* ================================================================== */
/*  DEMO DEVICES                                                       */
/* ================================================================== */

const now = Date.now();
const demoDevices: UserDevice[] = [
  {
    id: 'dev1',
    userId: 'host1',
    name: 'Chrome on Windows 10/11',
    type: 'desktop',
    os: 'Windows 10/11',
    browser: 'Chrome 120',
    ip: '41.59.102.44',
    location: 'Arusha, Tanzania',
    firstSeen: new Date(now - 1000 * 60 * 60 * 24 * 30).toISOString(),
    lastSeen: new Date(now - 1000 * 60 * 45).toISOString(),
    deviceId: 'fp-host-desktop-1',
  },
  {
    id: 'dev2',
    userId: 'host1',
    name: 'Safari on iOS',
    type: 'mobile',
    os: 'iOS 17',
    browser: 'Safari 17',
    ip: '41.59.102.44',
    location: 'Arusha, Tanzania',
    firstSeen: new Date(now - 1000 * 60 * 60 * 24 * 7).toISOString(),
    lastSeen: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
    deviceId: 'fp-host-mobile-1',
  },
  {
    id: 'dev3',
    userId: 'admin1',
    name: 'Chrome on macOS',
    type: 'desktop',
    os: 'macOS 14',
    browser: 'Chrome 120',
    ip: '192.168.1.100',
    location: 'Dar es Salaam, Tanzania',
    firstSeen: new Date(now - 1000 * 60 * 60 * 24 * 60).toISOString(),
    lastSeen: new Date(now - 1000 * 60 * 2).toISOString(),
    deviceId: 'fp-admin-desktop-1',
  },
  {
    id: 'dev4',
    userId: 'guide1',
    name: 'Chrome on Android',
    type: 'mobile',
    os: 'Android 14',
    browser: 'Chrome 120',
    ip: '41.59.35.128',
    location: 'Moshi, Tanzania',
    firstSeen: new Date(now - 1000 * 60 * 60 * 24 * 15).toISOString(),
    lastSeen: new Date(now - 1000 * 60 * 60 * 8).toISOString(),
    deviceId: 'fp-guide-mobile-1',
  },
  {
    id: 'dev5',
    userId: 'tourist1',
    name: 'Chrome on Windows 10/11',
    type: 'desktop',
    os: 'Windows 10/11',
    browser: 'Chrome 120',
    ip: '74.12.33.98',
    location: 'New York, USA',
    firstSeen: new Date(now - 1000 * 60 * 60 * 24 * 4).toISOString(),
    lastSeen: new Date(now - 1000 * 60 * 30).toISOString(),
    deviceId: 'fp-tourist1-desktop',
  },
  {
    id: 'dev6',
    userId: 'tourist2',
    name: 'Safari on iOS',
    type: 'mobile',
    os: 'iOS 17',
    browser: 'Safari 17',
    ip: '196.192.72.10',
    location: 'Arusha, Tanzania',
    firstSeen: new Date(now - 1000 * 60 * 60 * 24 * 3).toISOString(),
    lastSeen: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
    deviceId: 'fp-tourist2-mobile',
  },
  {
    id: 'dev7',
    userId: 'tourist3',
    name: 'Firefox on Linux',
    type: 'desktop',
    os: 'Linux',
    browser: 'Firefox 121',
    ip: '113.22.44.167',
    location: 'Beijing, China',
    firstSeen: new Date(now - 1000 * 60 * 60 * 24 * 2).toISOString(),
    lastSeen: new Date(now - 1000 * 60 * 15).toISOString(),
    deviceId: 'fp-tourist3-desktop',
  },
];

/* ================================================================== */
/*  PROVIDER                                                           */
/* ================================================================== */

export function UsersProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(() =>
    load<User[]>('tx_users', demoUsers)
  );
  const [devices, setDevices] = useState<UserDevice[]>(() =>
    load<UserDevice[]>('tx_devices', demoDevices)
  );

  useEffect(() => {
    save('tx_users', users);
  }, [users]);

  useEffect(() => {
    save('tx_devices', devices);
  }, [devices]);

  const addUser = (u: User) => {
    setUsers((prev) => [...prev, u]);
  };

  const updateUser = (u: User) => {
    setUsers((prev) => prev.map((x) => (x.id === u.id ? u : x)));
  };

  const removeUser = (id: string) => {
    setUsers((prev) => prev.filter((x) => x.id !== id));
    setDevices((prev) => prev.filter((d) => d.userId !== id));
  };

  const getUserDevices = (userId: string) =>
    devices
      .filter((d) => d.userId === userId)
      .sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));

  const addDevice = (device: Omit<UserDevice, 'id'>): UserDevice => {
    const existing = devices.find(
      (d) => d.deviceId === device.deviceId && d.userId === device.userId
    );
    if (existing) {
      /* update last seen */
      const updated: UserDevice = {
        ...existing,
        lastSeen: new Date().toISOString(),
        ip: device.ip,
        location: device.location,
      };
      setDevices((prev) => prev.map((d) => (d.id === existing.id ? updated : d)));
      return updated;
    }

    const newDevice: UserDevice = { ...device, id: uid() };
    setDevices((prev) => [newDevice, ...prev]);
    return newDevice;
  };

  const detectAndSaveDevice = (userId: string): UserDevice => {
    const { name, type, os, browser } = detectDeviceInfo();
    const deviceId = makeDeviceId();

    /* pseudo IP + location (demo only — real apps would use an API) */
    const ip = '127.0.0.1';
    const location = 'Local Device';

    const device: Omit<UserDevice, 'id'> = {
      userId,
      name,
      type,
      os,
      browser,
      ip,
      location,
      firstSeen: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      deviceId,
      isCurrent: true,
    };

    return addDevice(device);
  };

  const getUserById = (id: string) => users.find((u) => u.id === id);

  return (
    <UsersContext.Provider
      value={{
        users,
        devices,
        addUser,
        updateUser,
        removeUser,
        getUserDevices,
        addDevice,
        detectAndSaveDevice,
        getUserById,
      }}
    >
      {children}
    </UsersContext.Provider>
  );
}

export const useUsers = () => useContext(UsersContext);