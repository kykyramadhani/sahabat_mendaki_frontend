'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export type Role = 'CUSTOMER' | 'GUIDE' | 'GEAR_OWNER';

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

interface AuthContextType {
  user: SessionUser | null;
  loading: boolean;
  login: (token: string, user: SessionUser) => void;
  updateUser: (patch: Partial<SessionUser>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const isProvider = (u?: SessionUser | null) => u?.role === 'GUIDE' || u?.role === 'GEAR_OWNER';
export const homeFor = (u: SessionUser) => (isProvider(u) ? '/orders' : '/bookings');

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('user');
      if (localStorage.getItem('jwt') && saved) setUser(JSON.parse(saved));
    } catch {
      // storage blocked: stay logged out
    }
    setLoading(false);
  }, []);

  const persist = (u: SessionUser) => {
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  };

  const login = (token: string, u: SessionUser) => {
    localStorage.setItem('jwt', token);
    persist(u);
  };

  const updateUser = (patch: Partial<SessionUser>) => {
    if (user) persist({ ...user, ...patch });
  };

  const logout = () => {
    localStorage.removeItem('jwt');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, updateUser, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
