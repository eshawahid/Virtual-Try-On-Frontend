'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { apiUrl } from '@/lib/api-client';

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
  emailVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (name: string, email: string, password: string, confirmPassword: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  resendVerification: (email: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    try {
      const storedUser = localStorage.getItem('fitlens_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
        return;
      }

      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          setUser({
            id: payload.user_id || payload.userId || 'user',
            name: payload.name || 'User',
            email: payload.email || '',
            emailVerified: true,
          });
        } catch {
          localStorage.removeItem('auth_token');
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return { isValid: errors.length === 0, errors };
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    confirmPassword: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      // Validate all fields
      if (!name || !email || !password || !confirmPassword) {
        return { success: false, message: 'All fields are required.' };
      }

      // Validate email format
      if (!validateEmail(email)) {
        return { success: false, message: 'Please enter a valid email address.' };
      }

      // Check if user already exists (in real app, this would be server-side)
      // Validate password strength
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.isValid) {
        return { success: false, message: passwordValidation.errors[0] };
      }

      // Check password match
      if (password !== confirmPassword) {
        return { success: false, message: 'Passwords do not match.' };
      }

      const response = await fetch(apiUrl('/api/user/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.success || !data?.token) {
        return { success: false, message: data?.detail || data?.error || 'Signup failed' };
      }

      const newUser: User = {
        id: data?.user_id || data?.id || Date.now().toString(),
        name: name,
        email: email.trim().toLowerCase(),
        emailVerified: true,
      };

      // Auto-login after signup
      setUser(newUser);
      localStorage.setItem('fitlens_user', JSON.stringify(newUser));
      localStorage.setItem('auth_token', data.token);
      setAuthCookie(data.token);

      toast.success('Account created successfully! Welcome to FitLens!', {
        duration: 3000,
      });

      return { 
        success: true, 
        message: 'Account created successfully!' 
      };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: 'Something went wrong. Please try again.' };
    }
  };

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      // Validate fields
      if (!email || !password) {
        return { success: false, message: 'All fields are required.' };
      }

      // Validate email format
      if (!validateEmail(email)) {
        return { success: false, message: 'Please enter a valid email address.' };
      }

      const response = await fetch(apiUrl('/api/user/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.success || !data?.token) {
        return { success: false, message: data?.detail || data?.error || 'Invalid email or password.' };
      }

      let parsedName = 'User';
      let parsedId = 'user';
      try {
        const payload = JSON.parse(atob(data.token.split('.')[1]));
        parsedName = payload.name || 'User';
        parsedId = payload.user_id || payload.userId || 'user';
      } catch {
        parsedName = 'User';
      }

      // Login successful - no email verification check
      const user: User = {
        id: parsedId,
        name: parsedName,
        email: email.trim().toLowerCase(),
        emailVerified: true, // Always true
      };

      setUser(user);
      localStorage.setItem('fitlens_user', JSON.stringify(user));
      localStorage.setItem('auth_token', data.token);
      setAuthCookie(data.token);

      toast.success('You have logged in successfully.', {
        duration: 3000,
      });

      return { success: true, message: 'Login successful' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Something went wrong. Please try again.' };
    }
  };

  const resendVerification = async (email: string): Promise<{ success: boolean; message: string }> => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast.success('Verification email sent! Please check your inbox.', {
        duration: 5000,
      });

      return { success: true, message: 'Verification email sent successfully.' };
    } catch (error) {
      return { success: false, message: 'Failed to send verification email.' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('fitlens_user');
    localStorage.removeItem('auth_token');
    clearAuthCookie();
    toast.success('You have logged out successfully.', {
      duration: 3000,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isEmailVerified: user?.emailVerified || false,
        isLoading,
        login,
        signup,
        logout,
        resendVerification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Helper function to calculate password strength
export function getPasswordStrength(password: string): 'weak' | 'medium' | 'strong' {
  let strength = 0;
  
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

  if (strength <= 2) return 'weak';
  if (strength <= 4) return 'medium';
  return 'strong';
}
