import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../api/auth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = localStorage.getItem('pdp-token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await fetchCurrentUser();
        setUser(data.user);
      } catch (err) {
        localStorage.removeItem('pdp-token');
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const authenticate = async (mode, payload) => {
    setError(null);
    try {
      const fn = mode === 'register' ? registerUser : loginUser;
      const { data } = await fn(payload);
      if (data.token) {
        localStorage.setItem('pdp-token', data.token);
      }
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
      throw err;
    }
  };

  const performLogout = async () => {
    await logoutUser();
    localStorage.removeItem('pdp-token');
    setUser(null);
  };

  const refreshUser = async () => {
    const { data } = await fetchCurrentUser();
    setUser(data.user);
    return data.user;
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      authenticate,
      logout: performLogout,
      refreshUser,
      setUser,
      isAuthed: Boolean(user)
    }),
    [user, loading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
};
