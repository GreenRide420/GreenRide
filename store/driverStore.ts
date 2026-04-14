import { create } from 'zustand';
import { Order, DriverEarnings, driverApi, authApi } from '../services/api';

interface DriverState {
  isOnline: boolean;
  activeOrder: Order | null;
  earnings: DriverEarnings | null;
  isTogglingStatus: boolean;

  setOnlineStatus: (isOnline: boolean) => Promise<void>;
  setActiveOrder: (order: Order | null) => void;
  setEarnings: (earnings: DriverEarnings) => void;
  fetchEarnings: () => Promise<void>;
}

export const useDriverStore = create<DriverState>((set) => ({
  isOnline: false,
  activeOrder: null,
  earnings: null,
  isTogglingStatus: false,

  setOnlineStatus: async (isOnline) => {
    set({ isTogglingStatus: true });
    try {
      await authApi.setDriverStatus(isOnline);
      set({ isOnline });
    } finally {
      set({ isTogglingStatus: false });
    }
  },

  setActiveOrder: (order) => set({ activeOrder: order }),

  setEarnings: (earnings) => set({ earnings }),

  fetchEarnings: async () => {
    try {
      const earnings = await driverApi.earnings();
      set({ earnings });
    } catch {
      // silently fail — stale data is OK
    }
  },
}));
