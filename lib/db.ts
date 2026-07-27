/**
 * Mock Database
 * In production, replace this with a real database (PostgreSQL, MongoDB, etc.)
 */

import { User } from './auth';

interface StoredUser extends User {
  passwordHash: string;
}

// In-memory storage (for demo purposes only)
// In production, use a real database
let users: StoredUser[] = [];

// Pre-seed test user for testing (password: Test123!)
// This user persists during development
const initializeTestUser = async () => {
  // Only add test user if no users exist
  if (users.length === 0) {
    const testUser: StoredUser = {
      id: 'test-user-001',
      email: 'test@example.com',
      name: 'Test User',
      // Pre-hashed password: Test123!
      // Generated from: await hashPassword('Test123!')
      passwordHash: '06f1fc07c26e61238de23bc088d90e4a24f97f7c36cc50da1dbf4aae44da35e5',
      createdAt: new Date(),
    };
    users.push(testUser);
    console.log('✅ [DB] Test user initialized (test@example.com / Test123!)');
  }
};

// Initialize when module loads
initializeTestUser();

export const db = {
  /**
   * Find user by email
   */
  async findUserByEmail(email: string): Promise<StoredUser | null> {
    console.log('🔍 [DB] Searching for user:', email);
    console.log('📋 [DB] Users in database:', users.map(u => u.email));
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    console.log('📊 [DB] Found user:', user ? `${user.name} (${user.email})` : 'NOT FOUND');
    return user || null;
  },

  /**
   * Find user by ID
   */
  async findUserById(id: string): Promise<StoredUser | null> {
    const user = users.find(u => u.id === id);
    return user || null;
  },

  /**
   * Create new user
   */
  async createUser(email: string, name: string, passwordHash: string): Promise<User> {
    const newUser: StoredUser = {
      id: Date.now().toString() + Math.random().toString(36).substring(2),
      email: email.toLowerCase(),
      name,
      passwordHash,
      createdAt: new Date(),
    };
    
    users.push(newUser);

    // Return user without password hash
    const { passwordHash: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },

  /**
   * Get all users (for admin/debug - remove in production)
   */
  async getAllUsers(): Promise<Omit<StoredUser, 'passwordHash'>[]> {
    return users.map(({ passwordHash, ...user }) => user);
  },

  /**
   * Delete user by ID
   */
  async deleteUser(id: string): Promise<boolean> {
    const initialLength = users.length;
    users = users.filter(u => u.id !== id);
    return users.length < initialLength;
  },

  /**
   * Get password hash for user
   */
  async getPasswordHash(email: string): Promise<string | null> {
    const user = await this.findUserByEmail(email);
    return user?.passwordHash || null;
  },
};
