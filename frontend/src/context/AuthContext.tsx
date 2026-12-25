import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { CurrentUser } from '@peoplepay360/shared';
import { fetchApi } from '../lib/api';

interface DemoAccount {
  email: string;
  label: string;
}

interface AuthContextType {
  demoAccounts: DemoAccount[];
  user: CurrentUser | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password?: string) => Promise<CurrentUser | null>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>([]);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const response = await fetchApi<CurrentUser>('/auth/me');
      if (response.data) {
        setUser(response.data);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCurrentUser();
    void fetchApi<DemoAccount[]>('/auth/demo').then(({ data }) => setDemoAccounts(data ?? []));
  }, [fetchCurrentUser]);

  const login = async (email: string, password?: string): Promise<CurrentUser | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchApi<CurrentUser>(password === undefined ? '/auth/demo' : '/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (response.data) {
        queryClient.clear();
        setUser(response.data);
        setError(null);
        setIsLoading(false);
        return response.data;
      } else {
        setError(response.error?.message || 'Failed to sign in. Please check your credentials.');
        setUser(null);
        setIsLoading(false);
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during sign in.');
      setUser(null);
      setIsLoading(false);
      return null;
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await fetchApi<{ success: boolean }>('/auth/logout', { method: 'POST' });
    } finally {
      queryClient.clear();
      setUser(null);
      setError(null);
      setIsLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{ demoAccounts, user, isLoading, error, login, logout, clearError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
