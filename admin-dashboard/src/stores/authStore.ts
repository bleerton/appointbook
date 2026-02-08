import { create } from 'zustand';
import type { AuthUser, Owner, User } from '@/types';
import * as authApi from '@/api/auth.api';

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isOwner: boolean;
  businessId: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

// Helper to check if user is owner
function isOwnerUser(user: AuthUser | null): user is Owner {
  if (!user) return false;
  return user.role === 'OWNER' || (user as unknown as Owner)?.isOwner === true;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isOwner: false,
  businessId: null,

  // Unified login - automatically detects owner vs business user
  login: async (email: string, password: string) => {
    const { user } = await authApi.login(email, password);
    // Token is automatically set as httpOnly cookie by server
    // No need to store in localStorage

    const userIsOwner = isOwnerUser(user);
    const businessUser = user as User;

    set({
      user,
      isAuthenticated: true,
      isOwner: userIsOwner,
      businessId: userIsOwner ? null : businessUser.businessId || null,
    });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Logout failed on server, but clear local state anyway
    }

    // Cookies are cleared by server, local state is cleared here
    set({
      user: null,
      isAuthenticated: false,
      isOwner: false,
      businessId: null,
    });
  },

  refreshToken: async () => {
    try {
      await authApi.refreshToken();
      // Token is automatically set as httpOnly cookie by server
    } catch (error) {
      // Refresh failed, clear auth state
      set({
        user: null,
        isAuthenticated: false,
        isOwner: false,
        businessId: null,
      });
      throw error;
    }
  },

  checkAuth: async () => {
    try {
      const user = await authApi.getCurrentUser();
      const userIsOwner = isOwnerUser(user);
      const businessUser = user as User;

      set({
        user,
        isAuthenticated: true,
        isOwner: userIsOwner,
        isLoading: false,
        businessId: userIsOwner ? null : businessUser.businessId || null,
      });
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        isOwner: false,
        isLoading: false,
        businessId: null,
      });
    }
  },
}));
