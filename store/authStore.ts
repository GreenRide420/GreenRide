import { create } from 'zustand';
import { User, Driver, UserRole, authApi, tokenStorage, roleStorage } from '../services/api';

interface AuthState {
  user: User | Driver | null;
  token: string | null;
  role: UserRole | null;
  isLoading: boolean;
  isHydrated: boolean;

  setUser: (user: User | Driver, token: string) => void;
  clearUser: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  role: null,
  isLoading: false,
  isHydrated: false,

  setUser: (user, token) => {
    set({ user, token, role: user.role });
  },

  clearUser: async () => {
    await authApi.logout();
    set({ user: null, token: null, role: null });
  },

  hydrate: async () => {
    try {
      const [token, role] = await Promise.all([tokenStorage.get(), roleStorage.get()]);
      if (token && role) {
        const user = await authApi.me();
        set({ user, token, role, isHydrated: true });
      } else {
        set({ isHydrated: true });
      }
    } catch {
      await tokenStorage.remove();
      await roleStorage.remove();
      set({ user: null, token: null, role: null, isHydrated: true });
    }
  },
}));
