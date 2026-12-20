import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  // Fetch current authenticated user
  const checkAuth = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.success) {
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Logout handler
  const logout = useCallback(async (isAuto = false) => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // Ignore
    } finally {
      setUser(null);
      if (isAuto) {
        toast('Session expired due to 30 minutes of inactivity.', { icon: '⏰' });
      }
    }
  }, []);

  // Inactivity timeout handler
  const resetInactivityTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (user) {
      timerRef.current = setTimeout(() => {
        logout(true);
      }, INACTIVITY_TIMEOUT_MS);
    }
  }, [user, logout]);

  useEffect(() => {
    if (!user) return;
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, resetInactivityTimer));
    resetInactivityTimer();

    return () => {
      events.forEach((e) => window.removeEventListener(e, resetInactivityTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [user, resetInactivityTimer]);

  // Police Portal Login
  const loginPolice = async (username, password) => {
    try {
      const res = await api.post('/auth/police/login', { username, password });
      if (res.data.success) {
        setUser(res.data.user);
        toast.success(`Welcome, ${res.data.user.fullName}`);
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      const msg = err.response?.data?.message || 'Authentication failed. Please verify credentials.';
      return { success: false, message: msg };
    }
  };

  // Shop Portal Login
  const loginShop = async (username, password) => {
    try {
      const res = await api.post('/auth/shop/login', { username, password });
      if (res.data.success) {
        setUser(res.data.user);
        toast.success(`Welcome, ${res.data.user.fullName}`);
        return {
          success: true,
          user: res.data.user,
          mustChangePassword: res.data.mustChangePassword
        };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      const msg = err.response?.data?.message || 'Shop authentication failed. Check credentials.';
      return { success: false, message: msg };
    }
  };

  const isPolice = user && (user.role === 'SUPER_ADMIN' || user.role === 'POLICE_OFFICER');
  const isShop = user && (user.role === 'SHOP_OWNER' || user.role === 'SHOP_EMPLOYEE');
  const isShopOwner = user && user.role === 'SHOP_OWNER';
  const isSuperAdmin = user && user.role === 'SUPER_ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        loginPolice,
        loginShop,
        logout,
        checkAuth,
        isPolice,
        isShop,
        isShopOwner,
        isSuperAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
