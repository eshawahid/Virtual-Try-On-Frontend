/**
 * Protected Route Component
 * Wraps pages that require authentication
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context-simple';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    console.log('🔒 ProtectedRoute check - isLoading:', isLoading, 'isAuthenticated:', isAuthenticated);
    
    if (!isLoading) {
      if (!isAuthenticated) {
        console.log('⚠️ Not authenticated, redirecting to /login');
        router.push('/login');
        setShouldRender(false);
      } else {
        console.log('✅ Authenticated, rendering protected content');
        setShouldRender(true);
      }
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-white/70">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Don't render children until authenticated and ready
  if (!isAuthenticated || !shouldRender) {
    return null;
  }

  return <>{children}</>;
}
