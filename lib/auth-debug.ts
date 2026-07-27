/**
 * Authentication Debug Utility
 * Helper functions to debug and verify authentication flow
 * Use in browser console: window.authDebug
 */

export const authDebug = {
  // Check current auth state
  checkAuthState: () => {
    const token = localStorage.getItem('auth_token');
    console.log('🔍 Auth State Check:');
    console.log('  Token exists:', !!token);
    console.log('  Token value:', token ? `${token.substring(0, 20)}...` : 'null');
    console.log('  Token length:', token ? token.length : 0);
    
    return {
      hasToken: !!token,
      token: token,
      tokenPreview: token ? `${token.substring(0, 20)}...` : null,
    };
  },

  // Clear auth state
  clearAuth: () => {
    localStorage.removeItem('auth_token');
    console.log('🧹 Auth cleared from localStorage');
    console.log('⚠️ Refresh page to see changes');
  },

  // Set test token
  setTestToken: (token: string = 'test-token-12345') => {
    localStorage.setItem('auth_token', token);
    console.log('✅ Test token set:', token);
    console.log('⚠️ Refresh page to see changes');
  },

  // Verify API endpoints
  verifyEndpoints: async () => {
    console.log('🔍 Verifying API endpoints...');
    
    const endpoints = [
      { name: 'Login', path: '/api/auth/login', method: 'POST' },
      { name: 'Signup', path: '/api/auth/signup', method: 'POST' },
      { name: 'Verify', path: '/api/auth/verify', method: 'GET' },
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint.path, {
          method: endpoint.method,
          headers: {
            'Content-Type': 'application/json',
          },
          body: endpoint.method === 'POST' ? JSON.stringify({}) : undefined,
        });

        console.log(`  ${endpoint.name}: ${response.status} ${response.statusText}`);
      } catch (error) {
        console.error(`  ${endpoint.name}: Error -`, error);
      }
    }
  },

  // Test login flow
  testLogin: async (email: string = 'test@example.com', password: string = 'Test123!@#') => {
    console.log('🧪 Testing login flow...');
    console.log('  Email:', email);
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('  Response:', response.status, data);

      if (data.success) {
        console.log('✅ Login successful!');
        console.log('  Token:', data.token ? `${data.token.substring(0, 20)}...` : 'missing');
        console.log('  User:', data.user);
      } else {
        console.log('❌ Login failed:', data.error);
      }

      return data;
    } catch (error) {
      console.error('❌ Login error:', error);
      return null;
    }
  },

  // Test signup flow
  testSignup: async (
    name: string = 'Test User',
    email: string = `test${Date.now()}@example.com`,
    password: string = 'Test123!@#'
  ) => {
    console.log('🧪 Testing signup flow...');
    console.log('  Name:', name);
    console.log('  Email:', email);
    
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      console.log('  Response:', response.status, data);

      if (data.success) {
        console.log('✅ Signup successful!');
        console.log('  Token:', data.token ? `${data.token.substring(0, 20)}...` : 'missing');
        console.log('  User:', data.user);
      } else {
        console.log('❌ Signup failed:', data.error);
        if (data.details) {
          console.log('  Details:', data.details);
        }
      }

      return data;
    } catch (error) {
      console.error('❌ Signup error:', error);
      return null;
    }
  },

  // Show help
  help: () => {
    console.log('🔧 Auth Debug Utility Commands:');
    console.log('');
    console.log('  authDebug.checkAuthState() - Check current auth state');
    console.log('  authDebug.clearAuth() - Clear authentication');
    console.log('  authDebug.setTestToken(token) - Set test token');
    console.log('  authDebug.verifyEndpoints() - Check API endpoints');
    console.log('  authDebug.testLogin(email, password) - Test login');
    console.log('  authDebug.testSignup(name, email, password) - Test signup');
    console.log('');
    console.log('Examples:');
    console.log('  authDebug.testLogin("user@example.com", "password123")');
    console.log('  authDebug.testSignup("John Doe", "john@example.com", "Pass123!@#")');
  },
};

// Make available globally in browser
if (typeof window !== 'undefined') {
  (window as any).authDebug = authDebug;
  console.log('🔧 Auth Debug Utility loaded. Type "authDebug.help()" for commands.');
}

export default authDebug;
