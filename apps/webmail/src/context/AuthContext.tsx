import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, PortalView } from '../types/mail';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  currentPortal: PortalView;
  setCurrentPortal: (portal: PortalView) => void;
  login: (email: string, pass: string, totpCode?: string) => Promise<void>;
  register: (
    companyName: string,
    email: string,
    pass: string,
    name: string,
    domain?: string,
    plan?: string,
    contactPhone?: string
  ) => Promise<any>;
  forgotPassword: (email: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentPortal, setCurrentPortal] = useState<PortalView>('webmail');

  useEffect(() => {
    // Restore stored user session
    const token = api.getToken();
    const savedUser = localStorage.getItem('swordnex_auth_user');
    if (token && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        useAuthStore.getState().setAuth(parsed, token, Boolean(parsed.forcePasswordChange));
        if (parsed.role === 'SUPERADMIN' || parsed.roles?.includes('super_admin')) {
          setCurrentPortal('super_admin');
        } else if (parsed.role === 'ADMIN' || parsed.roles?.includes('tenant_admin')) {
          setCurrentPortal('tenant_admin');
        } else {
          setCurrentPortal('webmail');
        }
      } catch {
        setUser(null);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, pass: string, totpCode?: string) => {
    setIsLoading(true);
    try {
      const result = await api.login(email, pass, totpCode);
      setUser(result.user);
      localStorage.setItem('swordnex_auth_user', JSON.stringify(result.user));
      useAuthStore.getState().setAuth(result.user, result.token, Boolean(result.user?.forcePasswordChange));

      // Route to appropriate initial portal view based on role
      if (result.user?.role === 'SUPERADMIN' || result.user?.roles?.includes('super_admin')) {
        setCurrentPortal('super_admin');
      } else if (result.user?.role === 'ADMIN' || result.user?.roles?.includes('tenant_admin')) {
        setCurrentPortal('tenant_admin');
      } else {
        setCurrentPortal('webmail');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    companyName: string,
    email: string,
    pass: string,
    name: string,
    domain?: string,
    plan?: string,
    contactPhone?: string
  ) => {
    setIsLoading(true);
    try {
      const res = await api.register(companyName, email, pass, name, domain, plan, contactPhone);
      // Auto-login after registration
      await login(email, pass);
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email: string) => {
    await api.forgotPassword(email);
  };

  const logout = () => {
    api.clearToken();
    localStorage.removeItem('swordnex_auth_user');
    useAuthStore.getState().clearAuth();
    setUser(null);
    setCurrentPortal('webmail');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        currentPortal,
        setCurrentPortal,
        login,
        register,
        forgotPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
