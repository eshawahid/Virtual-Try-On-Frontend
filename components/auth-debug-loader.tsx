'use client';

/**
 * Auth Debug Loader
 * Loads auth debugging utility in browser
 */

import { useEffect } from 'react';
import '@/lib/auth-debug';

export function AuthDebugLoader() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('🔧 Auth Debug Utility available. Type "authDebug.help()" in console for commands.');
    }
  }, []);

  return null;
}
