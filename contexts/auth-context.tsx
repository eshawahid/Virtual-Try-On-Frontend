/**
 * Authentication Context Provider
 * Manages global authentication state and provides auth methods
 */

'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const AUTH_COOKIE_NAME = 'fitlens_auth_token';

function setAuthCookie(token: string) {
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

function clearAuthCookie() {
  document.cookie = `${AUTH_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  // Check if user is authenticated
  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      const response = await fetch('/api/auth/verify', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          setUser(data.user);
        } else {
          localStorage.removeItem('auth_token');
        }
      } else {
        localStorage.removeItem('auth_token');
      }
    } catch (error) {
      console.error('Auth check error:', error);
      localStorage.removeItem('auth_token');
    } finally {
      setIsLoading(false);
    }
  };

  // Login user
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      console.log('🔐 Attempting login with:', { email });
      
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('📨 Login response:', { status: response.status, data });

      if (response.ok && data.success) {
        // Save token first
        localStorage.setItem('auth_token', data.token);
        setAuthCookie(data.token);
        
        // Update user state synchronously
        setUser(data.user);
        
        // Show success message
        toast.success('Welcome back! Login successful');
        
        console.log('✅ Login successful, user state updated:', data.user);
        return true;
      } else {
        toast.error(data.error || 'Login failed');
        return false;
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      toast.error('Network error. Please try again.');
      return false;
    }
  };

  // Signup user
  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      console.log('🔐 Attempting signup with:', { name, email });
      
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      console.log('📨 Signup response:', { status: response.status, data });

      if (response.ok && data.success) {
        // Save token first
        localStorage.setItem('auth_token', data.token);
        setAuthCookie(data.token);
        
        // Update user state synchronously
        setUser(data.user);
        
        // Show success message
        toast.success(`Welcome ${data.user.name}! Account created successfully`);
        
        console.log('✅ Signup successful, user state updated:', data.user);
        return true;
      } else {
        if (data.details && Array.isArray(data.details)) {
          data.details.forEach((error: string) => toast.error(error));
        } else {
          toast.error(data.error || 'Signup failed');
        }
        return false;
      }
    } catch (error) {
      console.error('❌ Signup error:', error);
      toast.error('Network error. Please try again.');
      return false;
    }
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem('auth_token');
    clearAuthCookie();
    setUser(null);
    toast.success('Logged out successfully');
    router.push('/login');
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    signup,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
