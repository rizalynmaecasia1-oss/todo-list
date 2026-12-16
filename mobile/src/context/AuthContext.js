import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth';
import { setAuthToken, setUnauthorizedHandler } from '../api/client';
import { tokenStorage } from '../storage/tokenStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true); // checking the saved session

  const clearSession = useCallback(async () => {
    setAuthToken(null);
    await tokenStorage.clear();
    setUser(null);
  }, []);

  // Restore the session when the app starts.
  useEffect(() => {
    setUnauthorizedHandler(clearSession);

    (async () => {
      try {
        const saved = await tokenStorage.get();
        if (saved) {
          setAuthToken(saved);
          const res = await authApi.me();
          setUser(res.data);
        }
      } catch (error) {
        // 401 is handled by clearSession; on a network error show the login screen
        // but keep the saved token for the next launch.
        setAuthToken(null);
      } finally {
        setBooting(false);
      }
    })();
  }, [clearSession]);

  const signIn = useCallback(async (email, password) => {
    const res = await authApi.login(email, password);
    await tokenStorage.save(res.data.token);
    setAuthToken(res.data.token);
    setUser(res.data.user);
  }, []);

  const signUp = useCallback(async (name, email, password, confirmation) => {
    const res = await authApi.register(name, email, password, confirmation);
    await tokenStorage.save(res.data.token);
    setAuthToken(res.data.token);
    setUser(res.data.user);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout(); // revoke the token on the server
    } catch {
      // even if the request fails, log out locally
    }
    await clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, booting, signIn, signUp, signOut }),
    [user, booting, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
