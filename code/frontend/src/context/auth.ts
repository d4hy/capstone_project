import { createContext, useContext } from 'react';

export const dashboards = {
  CUSTOMER: '/dashboard',
  EMPLOYEE: '/employeeDashboard',
  ADMIN: '/adminDashboard',
};

export type Role = keyof typeof dashboards;
export type User = { username: string; role: Role };

type Auth = {
  user: User | null;
  signIn: (username: string, password: string, signal: AbortSignal) => Promise<boolean>;
  signOut: () => void;
  authenticatedFetch: (path: string, options?: RequestInit) => Promise<Response>;
};

export const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth requires AuthProvider');
  return auth;
}
