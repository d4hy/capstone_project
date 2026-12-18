import { createContext, useContext } from 'react';
import { apiFetch } from '@/lib/api';

export type Role = 'CUSTOMER' | 'EMPLOYEE' | 'ADMIN';
export type CurrentUser = { id: number; username: string; role: Role };

export const dashboardPath: Record<Role, string> = {
  CUSTOMER: '/dashboard',
  EMPLOYEE: '/employeeDashboard',
  ADMIN: '/adminDashboard',
};

export const AuthContext = createContext<{
  user: CurrentUser | null
  loading: boolean
  unavailable: boolean
  signIn: (username: string, password: string) => Promise<CurrentUser | null>
  signOut: () => Promise<void>
  authenticatedFetch: typeof apiFetch
} | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth requires AuthProvider.');
  return auth;
}
