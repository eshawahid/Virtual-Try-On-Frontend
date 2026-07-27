/**
 * Login API Route
 * Handles user authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword, isValidEmail, sanitizeInput, generateToken } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('🔐 [API] Login request received');
    
    const body = await request.json();
    const { email, password } = body;

    console.log('📧 [API] Login credentials:', { email });

    // Validate required fields
    if (!email || !password) {
      console.log('❌ [API] Missing credentials');
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Sanitize email
    const sanitizedEmail = sanitizeInput(email).toLowerCase();
    console.log('✅ [API] Email sanitized:', sanitizedEmail);

    // Validate email format
    if (!isValidEmail(sanitizedEmail)) {
      console.log('❌ [API] Invalid email format');
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Find user
    console.log('🔍 [API] Finding user by email...');
    const user = await db.findUserByEmail(sanitizedEmail);
    if (!user) {
      console.log('❌ [API] User not found:', sanitizedEmail);
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }
    console.log('✅ [API] User found:', user.name);

    // Get password hash
    console.log('🔑 [API] Getting password hash...');
    const passwordHash = await db.getPasswordHash(sanitizedEmail);
    if (!passwordHash) {
      console.log('❌ [API] Password hash not found');
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }
    console.log('✅ [API] Password hash retrieved');

    // Verify password
    console.log('🔐 [API] Verifying password...');
    const isPasswordValid = await verifyPassword(password, passwordHash);
    console.log('🔐 [API] Password verification result:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('❌ [API] Password verification failed');
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }
    console.log('✅ [API] Password verified successfully');

    // Generate JWT token
    console.log('🎫 [API] Generating JWT token...');
    const token = await generateToken({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
    console.log('✅ [API] JWT token generated');

    // Return success response
    console.log('📤 [API] Sending success response');
    return NextResponse.json(
      {
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        token,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('❌ [API] Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error', details: String(error) },
      { status: 500 }
    );
  }
}
