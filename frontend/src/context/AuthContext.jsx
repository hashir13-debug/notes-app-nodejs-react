import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('notevault_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('notevault_user');
    return raw ? JSON.parse(raw) : null;
  });

  const saveSession = useCallback((data) => {
    localStorage.setItem('notevault_token', data.token);
    localStorage.setItem('notevault_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }, []);

  const login = useCallback(
    async (creds) => {
      const data = await authService.login(creds);
      saveSession(data);
      return data;
    },
    [saveSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authService.register(payload);
      saveSession(data);
      return data;
    },
    [saveSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('notevault_token');
    localStorage.removeItem('notevault_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await authService.getProfile();
    localStorage.setItem('notevault_user', JSON.stringify(profile));
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      refreshProfile,
    }),
    [token, user, login, register, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
