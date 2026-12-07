import { useState, useEffect } from 'react';
import { authService } from '../services';
import { registerSessionHandlers, refreshAccessToken, setAccessToken, getAccessToken } from '../services/api';
import { AuthContext } from './useAuth';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getAccessToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    registerSessionHandlers({
      onRefreshed: (refreshedUser, nextToken) => {
        setToken(nextToken);
        if (refreshedUser) setUser(refreshedUser);
      },
      onExpired: () => {
        setToken(null);
        setUser(null);
      },
    });

    // Clear any legacy localStorage token from Phase 1
    localStorage.removeItem('token');

    let active = true;
    refreshAccessToken()
      .then((nextToken) => {
        if (!active) return;
        setToken(nextToken);
      })
      .catch(() => {
        if (!active) return;
        setAccessToken(null);
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      registerSessionHandlers({});
    };
  }, []);

  const login = async (email, password) => {
    const { data } = await authService.login(email, password);
    const nextToken = data.accessToken || data.token;
    setAccessToken(nextToken);
    setToken(nextToken);
    setUser(data.user);
    return data;
  };

  const signup = async (formData) => {
    const { data } = await authService.signup(formData);
    const nextToken = data.accessToken || data.token;
    setAccessToken(nextToken);
    setToken(nextToken);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
  };

  const logoutAll = async () => {
    await authService.logoutAll();
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, logoutAll, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
