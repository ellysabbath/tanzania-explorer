import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '../types';
import { load, save } from '../lib/storage';

interface AuthCtx {
  user: User | null;
  login: (u: User) => void;
  logout: () => void;
  updateUser: (u: Partial<User>) => void;
}

const AuthContext = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => load('tx_user', null));

  useEffect(() => {
    if (user) save('tx_user', user);
    else localStorage.removeItem('tx_user');
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        login: setUser,
        logout: () => setUser(null),
        updateUser: (patch) => setUser((u) => (u ? { ...u, ...patch } : u)),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);