import { create } from 'zustand';
import { UserProfile } from '../types/mail';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  forcePasswordChange: boolean;
  setAuth: (user: UserProfile, token: string, forcePasswordChange?: boolean) => void;
  clearAuth: () => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  clearForcePasswordChange: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  const savedToken = localStorage.getItem('swordnex_auth_token');
  const savedUserStr = localStorage.getItem('swordnex_auth_user');
  let initialUser: UserProfile | null = null;
  let initialForcePw = false;

  if (savedToken && savedUserStr) {
    try {
      initialUser = JSON.parse(savedUserStr);
      initialForcePw = Boolean((initialUser as any)?.forcePasswordChange);
    } catch {
      initialUser = null;
    }
  }

  return {
    user: initialUser,
    token: savedToken,
    isAuthenticated: Boolean(savedToken && initialUser),
    forcePasswordChange: initialForcePw,

    setAuth: (user, token, forcePasswordChange = false) => {
      localStorage.setItem('swordnex_auth_token', token);
      localStorage.setItem('swordnex_auth_user', JSON.stringify(user));
      set({
        user,
        token,
        isAuthenticated: true,
        forcePasswordChange,
      });
    },

    clearAuth: () => {
      localStorage.removeItem('swordnex_auth_token');
      localStorage.removeItem('swordnex_auth_user');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        forcePasswordChange: false,
      });
    },

    updateUser: (updates) => {
      set((state) => {
        if (!state.user) return state;
        const updated = { ...state.user, ...updates };
        localStorage.setItem('swordnex_auth_user', JSON.stringify(updated));
        return { user: updated };
      });
    },

    clearForcePasswordChange: () => {
      set({ forcePasswordChange: false });
    },
  };
});
