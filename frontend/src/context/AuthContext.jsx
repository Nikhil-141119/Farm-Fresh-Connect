import { createContext, useContext, useState, useEffect } from 'react';
import { authApi, setStoredToken, getStoredToken } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal controls
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalConfig, setAuthModalConfig] = useState({
    mode: 'login', // 'login' | 'register'
    role: 'user',  // 'user' | 'farmer'
  });

  // Check existing session on boot
  useEffect(() => {
    async function checkSession() {
      const token = getStoredToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.getMe();
        if (res.account) {
          setCurrentUser(res.account);
          setCurrentRole(res.account.role === 'admin' ? 'admin' : res.role);
        }
      } catch (err) {
        console.warn('Session expired or invalid:', err.message);
        setStoredToken(null);
        setCurrentUser(null);
        setCurrentRole(null);
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  const login = async (email, password, role = 'user') => {
    let res;
    if (role === 'farmer') {
      res = await authApi.loginFarmer(email, password);
    } else {
      res = await authApi.loginUser(email, password);
    }

    if (res.token) {
      setStoredToken(res.token);
    }
    const account = res.farmer || res.user || res.account;
    setCurrentUser(account);
    const resolvedRole = account?.role === 'admin' ? 'admin' : (res.role || role);
    setCurrentRole(resolvedRole);
    setIsAuthModalOpen(false);
    return res;
  };

  const register = async (formData, role = 'user') => {
    let res;
    if (role === 'farmer') {
      res = await authApi.registerFarmer(formData);
    } else {
      res = await authApi.registerUser(formData);
    }

    if (res.token) {
      setStoredToken(res.token);
    }
    const account = res.farmer || res.user || res.account;
    setCurrentUser(account);
    const resolvedRole = account?.role === 'admin' ? 'admin' : (res.role || role);
    setCurrentRole(resolvedRole);
    setIsAuthModalOpen(false);
    return res;
  };

  const logout = async () => {
    try {
      await authApi.logout(currentRole || 'user');
    } catch (err) {
      console.warn('Logout error:', err.message);
    }
    setStoredToken(null);
    setCurrentUser(null);
    setCurrentRole(null);
  };

  const openAuthModal = (mode = 'login', role = 'user') => {
    setAuthModalConfig({ mode, role });
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole,
        isAuthenticated: !!currentUser,
        isFarmer: currentRole === 'farmer',
        isUser: currentRole === 'user',
        isAdmin: currentUser?.role === 'admin' || currentRole === 'admin',
        loading,
        login,
        register,
        logout,
        isAuthModalOpen,
        authModalConfig,
        openAuthModal,
        closeAuthModal,
        setCurrentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
