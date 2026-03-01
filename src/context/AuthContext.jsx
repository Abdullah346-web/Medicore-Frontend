import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getMeRequest, loginRequest } from '../services/authService';
import { TOKEN_KEY, USER_KEY } from '../services/storage';

const AuthContext = createContext(null);

const getStoredUser = () => {
  const rawUser = localStorage.getItem(USER_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser);
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(getStoredUser());
  const [isInitializing, setIsInitializing] = useState(true);

  const isAuthenticated = Boolean(token);
  const role = user?.role || null;
  const mustChangePassword = Boolean(user?.mustChangePassword);

  const persistSession = ({ nextToken, nextUser }) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
    }

    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
    }
  };

  const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  const login = async ({ email, password }) => {
    const data = await loginRequest({ email, password });
    persistSession({ nextToken: data.token, nextUser: data.user });
    return data;
  };

  const setMustChangePassword = (value) => {
    setUser((prevUser) => {
      if (!prevUser) {
        return prevUser;
      }

      const updatedUser = { ...prevUser, mustChangePassword: value };
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      return updatedUser;
    });
  };

  useEffect(() => {
    const bootstrapAuth = async () => {
      if (!token) {
        setIsInitializing(false);
        return;
      }

      try {
        const me = await getMeRequest();
        localStorage.setItem(USER_KEY, JSON.stringify(me));
        setUser(me);
      } catch {
        clearSession();
      } finally {
        setIsInitializing(false);
      }
    };

    bootstrapAuth();
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      role,
      isAuthenticated,
      isInitializing,
      mustChangePassword,
      login,
      logout: clearSession,
      setMustChangePassword,
    }),
    [token, user, role, isAuthenticated, isInitializing, mustChangePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
