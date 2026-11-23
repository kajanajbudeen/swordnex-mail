import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types/mail';
import { api } from '../services/api';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (companyName: string, email: string, pass: string, name: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check existing stored session
    const token = api.getToken();
    if (token) {
      setUser({
        id: 'usr_swordnex_admin_001',
        email: 'admin@swordnex.com',
        fullName: 'SwordNex Systems Administrator',
        tenantId: 'ten_swordnex_demo_001',
        roles: ['super_admin', 'tenant_admin'],
        storageUsedBytes: 1548000000,
        storageQuotaBytes: 53687091200,
      });
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const result = await api.login(email, pass);
      setUser(result.user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (companyName: string, email: string, pass: string, name: string) => {
    setIsLoading(true);
    try {
      await api.register(companyName, email, pass, name);
      // Auto-login after registration
      await login(email, pass);
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email: string) => {
    await api.forgotPassword(email);
  };

  const logout = () => {
    api.clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, forgotPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
