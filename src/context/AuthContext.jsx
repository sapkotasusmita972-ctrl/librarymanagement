import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_ADMIN } from '../data/mockData';

const AuthContext = createContext(null);

const SESSION_KEY = 'lms_auth_session';
const ADMIN_KEY = 'lms_admin_profile';

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem(ADMIN_KEY);
      return saved ? JSON.parse(saved) : INITIAL_ADMIN;
    } catch {
      return INITIAL_ADMIN;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return (
      localStorage.getItem(SESSION_KEY) === 'true' ||
      sessionStorage.getItem(SESSION_KEY) === 'true'
    );
  });

  useEffect(() => {
    localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
  }, [admin]);

  const login = async (identifier, password, rememberMe = true) => {
    await new Promise((resolve) => setTimeout(resolve, 650));

    const normalized = identifier.trim().toLowerCase();
    const matchesUser =
      normalized === admin.email.toLowerCase() ||
      normalized === admin.username.toLowerCase();
    const matchesPass = password === admin.password;

    if (!matchesUser || !matchesPass) {
      return {
        success: false,
        error: 'Invalid email/username or password. Try admin@library.com / Admin@123.',
      };
    }

    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, 'true');
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, 'true');
      localStorage.removeItem(SESSION_KEY);
    }
    setIsAuthenticated(true);
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    setIsAuthenticated(false);
  };

  const updateAdminProfile = (updates) => {
    setAdmin((prev) => ({ ...prev, ...updates }));
  };

  const changePassword = (currentPassword, newPassword) => {
    if (currentPassword !== admin.password) {
      return { success: false, error: 'Current password is incorrect.' };
    }
    setAdmin((prev) => ({ ...prev, password: newPassword }));
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated,
        login,
        logout,
        updateAdminProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
