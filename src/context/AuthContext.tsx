import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState } from '../types.js';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUserRole: (userId: string, newRole: 'admin' | 'user') => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: localStorage.getItem('s_tok'),
    isAuthenticated: false,
    isLoading: true,
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  // Dark Node toggling
  useEffect(() => {
    const body = window.document.body;
    const html = window.document.documentElement;
    if (darkMode) {
      body.classList.add('dark', 'dark-mode');
      html.classList.add('dark', 'dark-mode');
      localStorage.setItem('theme', 'dark');
    } else {
      body.classList.remove('dark', 'dark-mode');
      html.classList.remove('dark', 'dark-mode');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  // Auto-verify token on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('s_tok');
      if (!token) {
        setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setState({
            user: data.user,
            token: token,
            isAuthenticated: true,
            isLoading: false
          });
        } else {
          // Token is dead, remove it
          localStorage.removeItem('s_tok');
          setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
        }
      } catch (err) {
        console.error('Error verifying auth token:', err);
        // Serve offline/fallback check or load last state if API is temporarily loading
        setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: data.error || 'Identity verification failed.' };
      }

      localStorage.setItem('s_tok', data.token);
      setState({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false
      });

      return { success: true };
    } catch (err: any) {
      setState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: 'Network failure. Unable to contact server.' };
    }
  };

  const register = async (name: string, email: string, password: string, confirmPassword: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        setState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: data.error || 'Registration failed.' };
      }

      localStorage.setItem('s_tok', data.token);
      setState({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false
      });

      return { success: true };
    } catch (err: any) {
      setState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: 'Network failure. Unable to contact server.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('s_tok');
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false
    });
  };

  const updateUserRole = (userId: string, newRole: 'admin' | 'user') => {
    if (state.user && (state.user.id === userId || (state.user as any)._id === userId)) {
      setState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, role: newRole } : null
      }));
    }
  };

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, updateUserRole, darkMode, toggleDarkMode }}>
      {children}
    </AuthContext.Provider>
  );
};
