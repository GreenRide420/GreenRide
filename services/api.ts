import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE_URL = 'https://greenride-backend.onrender.com/api';
const TOKEN_KEY = '@greenride:token';
const ROLE_KEY = '@greenride:role';

// ─── TypeScript Types ────────────────────────────────────────────────────────

export type UserRole = 'customer' | 'driver';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  dateOfBirth?: string;
  phone?: string;
  createdAt: string;
}

export interface Driver extends User {
  role: 'driver';
  isOnline: boolean;
  vehicle?: {
    make: string;
    model: string;
    year: string;
    color: string;
    licensePlate: string;
  };
  earnings?: {
    today: number;
    week: number;
    allTime: number;
  };
}

export interface AuthResponse {
  token: string;
  user: User | Driver;
}

export interface Dispensary {
  _id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  description?: string;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  hours: {
    open: string;
    close: string;
  };
  image?: string;
  distance?: number;
}

export interface Product {
  _id: string;
  dispensaryId: string;
  name: string;
  description: string;
  category: 'flower' | 'edibles' | 'concentrates' | 'vapes' | 'tinctures' | 'topicals' | 'accessories';
  thc?: number;
  cbd?: number;
  price: number;
  unit: string;
  image?: string;
  inStock: boolean;
  strain?: 'indica' | 'sativa' | 'hybrid';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  _id: string;
  customerId: string;
  dispensaryId: string;
  dispensary?: Dispensary;
  driverId?: string;
  driver?: Partial<Driver>;
  items: Array<{
    productId: string;
    product?: Product;
    name: string;
    price: number;
    quantity: number;
  }>;
  deliveryAddress: string;
  deliveryInstructions?: string;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  estimatedDelivery?: string;
}

export interface AvailableOrder {
  _id: string;
  dispensaryName: string;
  dispensaryAddress: string;
  deliveryAddress: string;
  total: number;
  itemCount: number;
  estimatedDistance?: number;
  estimatedEarnings?: number;
  createdAt: string;
}

export interface DriverEarnings {
  today: number;
  week: number;
  allTime: number;
  todayOrders: number;
  weekOrders: number;
  allTimeOrders: number;
}

export interface ApiError {
  message: string;
  status?: number;
}

// ─── Axios Instance ──────────────────────────────────────────────────────────

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error responses
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<{ message?: string }>) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED' ? 'Request timed out. Check your connection.' : null) ||
      (error.message === 'Network Error' ? 'Unable to reach server. Check your connection.' : null) ||
      'Something went wrong. Please try again.';
    return Promise.reject({ message, status: error.response?.status } as ApiError);
  }
);

// ─── Token Helpers ───────────────────────────────────────────────────────────

export const tokenStorage = {
  save: (token: string) => AsyncStorage.setItem(TOKEN_KEY, token),
  get: () => AsyncStorage.getItem(TOKEN_KEY),
  remove: () => AsyncStorage.removeItem(TOKEN_KEY),
};

export const roleStorage = {
  save: (role: UserRole) => AsyncStorage.setItem(ROLE_KEY, role),
  get: () => AsyncStorage.getItem(ROLE_KEY) as Promise<UserRole | null>,
  remove: () => AsyncStorage.removeItem(ROLE_KEY),
};

// ─── Auth Endpoints ──────────────────────────────────────────────────────────

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    await tokenStorage.save(data.token);
    await roleStorage.save(data.user.role);
    return data;
  },

  register: async (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    dateOfBirth?: string;
    phone?: string;
  }): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    await tokenStorage.save(data.token);
    await roleStorage.save(data.user.role);
    return data;
  },

  logout: async (): Promise<void> => {
    await tokenStorage.remove();
    await roleStorage.remove();
    await AsyncStorage.removeItem('@greenride:age_verified');
  },

  me: async (): Promise<User | Driver> => {
    const { data } = await api.get<{ user: User | Driver }>('/auth/me');
    return data.user;
  },

  setDriverStatus: async (isOnline: boolean): Promise<void> => {
    await api.put('/auth/driver/status', { isOnline });
  },
};

// ─── Dispensary Endpoints ────────────────────────────────────────────────────

export const dispensaryApi = {
  list: async (): Promise<Dispensary[]> => {
    const { data } = await api.get<{ dispensaries: Dispensary[] }>('/dispensaries');
    return data.dispensaries ?? (data as unknown as Dispensary[]);
  },

  get: async (id: string): Promise<Dispensary> => {
    const { data } = await api.get<{ dispensary: Dispensary }>(`/dispensaries/${id}`);
    return data.dispensary ?? (data as unknown as Dispensary);
  },

  products: async (id: string): Promise<Product[]> => {
    const { data } = await api.get<{ products: Product[] }>(`/dispensaries/${id}/products`);
    return data.products ?? (data as unknown as Product[]);
  },
};

// ─── Order Endpoints ──────────────────────────────────────────────────────────

export const orderApi = {
  create: async (payload: {
    dispensaryId: string;
    items: Array<{ productId: string; quantity: number }>;
    deliveryAddress: string;
    deliveryInstructions?: string;
  }): Promise<Order> => {
    const { data } = await api.post<{ order: Order }>('/orders', payload);
    return data.order ?? (data as unknown as Order);
  },

  get: async (id: string): Promise<Order> => {
    const { data } = await api.get<{ order: Order }>(`/orders/${id}`);
    return data.order ?? (data as unknown as Order);
  },

  history: async (): Promise<Order[]> => {
    const { data } = await api.get<{ orders: Order[] }>('/orders');
    return data.orders ?? (data as unknown as Order[]);
  },
};

// ─── Driver Endpoints ─────────────────────────────────────────────────────────

export const driverApi = {
  availableOrders: async (): Promise<AvailableOrder[]> => {
    const { data } = await api.get<{ orders: AvailableOrder[] }>('/driver/available');
    return data.orders ?? (data as unknown as AvailableOrder[]);
  },

  acceptOrder: async (orderId: string): Promise<Order> => {
    const { data } = await api.post<{ order: Order }>(`/driver/accept/${orderId}`);
    return data.order ?? (data as unknown as Order);
  },

  updateLocation: async (latitude: number, longitude: number): Promise<void> => {
    await api.put('/driver/location', { latitude, longitude });
  },

  earnings: async (): Promise<DriverEarnings> => {
    const { data } = await api.get<DriverEarnings>('/driver/earnings');
    return data;
  },

  updateOrderStatus: async (orderId: string, status: Order['status']): Promise<Order> => {
    const { data } = await api.put<{ order: Order }>(`/driver/orders/${orderId}/status`, { status });
    return data.order ?? (data as unknown as Order);
  },

  activeOrder: async (): Promise<Order | null> => {
    try {
      const { data } = await api.get<{ order: Order | null }>('/driver/active-order');
      return data.order ?? null;
    } catch {
      return null;
    }
  },
};
