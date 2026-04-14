import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const { user, token, role, isHydrated, hydrate, setUser, clearUser } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) {
      hydrate();
    }
  }, [isHydrated]);

  return {
    user,
    token,
    role,
    isHydrated,
    isAuthenticated: !!token && !!user,
    isCustomer: role === 'customer',
    isDriver: role === 'driver',
    setUser,
    logout: clearUser,
  };
}
