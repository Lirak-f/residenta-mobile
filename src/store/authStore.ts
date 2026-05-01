import { create } from "zustand";
import { User } from "../types";
import {
  secureStorage,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
} from "../utils/secureStorage";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, token: string) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
  loadAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (user, token) => {
    set({ user, token, isAuthenticated: true, isLoading: false });
    secureStorage.setItem(AUTH_TOKEN_KEY, token);
    secureStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  },

  setUser: (user) => {
    set({ user });
    secureStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  },

  clearAuth: () => {
    set({ user: null, token: null, isAuthenticated: false });
    secureStorage.removeItem(AUTH_TOKEN_KEY);
    secureStorage.removeItem(AUTH_USER_KEY);
  },

  loadAuth: async () => {
    try {
      const [token, userJson] = await Promise.all([
        secureStorage.getItem(AUTH_TOKEN_KEY),
        secureStorage.getItem(AUTH_USER_KEY),
      ]);

      if (token && userJson) {
        const user: User = JSON.parse(userJson);
        set({ user, token, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },
}));
