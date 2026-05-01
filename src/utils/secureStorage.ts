import * as SecureStore from "expo-secure-store";

export const AUTH_TOKEN_KEY = "residenta_auth_token";
export const AUTH_USER_KEY = "residenta_auth_user";

export const secureStorage = {
  async setItem(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value);
  },

  async getItem(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(key);
  },

  async removeItem(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  },
};
