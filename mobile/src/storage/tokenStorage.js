import * as SecureStore from 'expo-secure-store';

const KEY = 'todo_auth_token';

// The Sanctum bearer token is kept in the device's encrypted storage,
// so the user stays logged in after the app is closed and reopened.
export const tokenStorage = {
  async get() {
    try {
      return await SecureStore.getItemAsync(KEY);
    } catch {
      return null;
    }
  },
  async save(token) {
    await SecureStore.setItemAsync(KEY, token);
  },
  async clear() {
    try {
      await SecureStore.deleteItemAsync(KEY);
    } catch {
      // nothing to delete
    }
  },
};
