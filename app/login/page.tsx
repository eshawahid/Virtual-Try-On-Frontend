/**
 * Premium Authentication Page
 * Features split-screen layout with smooth animations
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, User, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context-simple';
import { validatePasswordStrength } from '@/lib/auth';
import { GalaxyBackground } from '@/components/galaxy-background';
import { apiUrl } from '@/lib/api-client';
import { toast } from 'sonner';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'medium' | 'strong'>('weak');
  const [demoLoading, setDemoLoading] = useState(false)
  
  const { login, signup, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [authLoading, isAuthenticated, router]);

  // Real-time password strength validation
  useEffect(() => {
    if (formData.password && !isLogin) {
      const validation = validatePasswordStrength(formData.password);
      setPasswordStrength(validation.strength);
    }
  }, [formData.password, isLogin]);

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!isLogin && !formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!isLogin) {
      const validation = validatePasswordStrength(formData.password);
      if (!validation.isValid) {
        newErrors.password = validation.errors[0];
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    console.log('🚀 Form submission started, isLogin:', isLogin);

    try {
      let success = false;
      
      if (isLogin) {
        const result = await login(formData.email, formData.password);
        success = result.success;
        if (!success) {
          toast.error(result.message);
        }
      } else {
        const result = await signup(formData.name, formData.email, formData.password, formData.password);
        success = result.success;
        if (!success) {
          toast.error(result.message);
        }
      }

      console.log('📋 Auth result:', success);

      if (success) {
        // Give a tiny delay to ensure state is updated
        setTimeout(() => {
          console.log('✅ Auth successful, redirecting to /dashboard');
          router.push('/dashboard');
          router.refresh(); // Force a refresh to update the client state
        }, 100);
      } else {
        console.log('❌ Auth failed');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('❌ Form submission error:', error);
      setIsLoading(false);
    }
  };

  // Toggle between login and signup
  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({ name: '', email: '', password: '' });
    setErrors({});
    setShowPassword(false);
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true)
    try {
      const response = await fetch(apiUrl('/api/demo/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'demo@fitlens.com', password: 'demo123' }),
      })

      const data = await response.json()
      if (!response.ok || !data?.success || !data?.token) {
        throw new Error(data?.detail || data?.error || 'Demo login failed')
      }

      localStorage.setItem('auth_token', data.token)
      document.cookie = `fitlens_auth_token=${encodeURIComponent(data.token)}; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax`
      localStorage.setItem(
        'fitlens_user',
        JSON.stringify({ id: 'demo-user-fitlens', name: 'Demo User', email: 'demo@fitlens.com', emailVerified: true })
      )

      toast.success('Demo mode ready. Welcome, Demo User!')
      router.push('/dashboard')
      router.refresh()
    } catch (error: any) {
      toast.error(error?.message || 'Failed to start demo mode')
    } finally {
      setDemoLoading(false)
    }
  }

  // Password strength color
  const getStrengthColor = () => {
    switch (passwordStrength) {
      case 'strong': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-red-500';
    }
  };

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GalaxyBackground />
      
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-0 bg-card/40 backdrop-blur-xl rounded-3xl border border-primary/20 overflow-hidden shadow-2xl shadow-primary/10">
            
            {/* Branding Section */}
            <div className="hidden lg:flex flex-col justify-center p-12 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_50%)]" />
              
              <div className="relative z-10 space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 rounded-full border border-primary/30">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Premium Authentication</span>
                </div>
                
                <h1 className="text-5xl font-bold text-white leading-tight">
                  Welcome to<br />
                  <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
                    FitLens
                  </span>
                </h1>
                
                <p className="text-lg text-white/70 leading-relaxed">
                  Experience the future of virtual try-on with our AI-powered platform. 
                  Join thousands of users who are already transforming their shopping experience.
                </p>
                
                <div className="space-y-4 pt-6">
                  {['AI-Powered Virtual Try-On', 'Instant Style Recommendations', 'Secure & Private'].map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                        <ArrowRight className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-white/80">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Form Section */}
            <div className="p-8 lg:p-12 flex flex-col justify-center">
              <div className="w-full max-w-md mx-auto space-y-8">
                
                {/* Header */}
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-bold text-white">
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                  </h2>
                  <p className="text-white/60">
                    {isLogin 
                      ? 'Enter your credentials to access your account' 
                      : 'Sign up to start your journey with FitLens'}
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* Name Field (Signup only) */}
                  {!isLogin && (
                    <div className="space-y-2">
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Full Name"
                          className={`w-full pl-12 pr-4 py-4 bg-input/50 border ${
                            errors.name ? 'border-destructive' : 'border-border'
                          } rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all`}
                        />
                      </div>
                      {errors.name && (
                        <p className="text-sm text-destructive">{errors.name}</p>
                      )}
                    </div>
                  )}

                  {/* Email Field */}
                  <div className="space-y-2">
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Email Address"
                        className={`w-full pl-12 pr-4 py-4 bg-input/50 border ${
                          errors.email ? 'border-destructive' : 'border-border'
                        } rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email}</p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div className="space-y-2">
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Password"
                        className={`w-full pl-12 pr-12 py-4 bg-input/50 border ${
                          errors.password ? 'border-destructive' : 'border-border'
                        } rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-sm text-destructive">{errors.password}</p>
                    )}
                    
                    {/* Password Strength Indicator (Signup only) */}
                    {!isLogin && formData.password && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${getStrengthColor()} transition-all duration-300`}
                              style={{ 
                                width: passwordStrength === 'strong' ? '100%' 
                                      : passwordStrength === 'medium' ? '60%' 
                                      : '30%' 
                              }}
                            />
                          </div>
                          <span className="text-xs text-white/60 capitalize">{passwordStrength}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-4 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      isLogin ? 'Sign In' : 'Create Account'
                    )}
                  </button>
                </form>

                {/* Toggle Mode */}
                <div className="text-center">
                  <button
                    onClick={handleDemoLogin}
                    disabled={demoLoading || isLoading}
                    className="w-full mb-4 py-3 border border-primary/40 bg-primary/10 text-white font-semibold rounded-xl hover:bg-primary/20 transition-all disabled:opacity-50"
                  >
                    {demoLoading ? 'Starting Demo Mode...' : 'Use Demo User (Panel Mode)'}
                  </button>

                  <button
                    onClick={toggleMode}
                    className="text-white/60 hover:text-primary transition-colors"
                  >
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <span className="text-primary font-semibold">
                      {isLogin ? 'Sign Up' : 'Sign In'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
