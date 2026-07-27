import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const DASHBOARD_ROUTES = ['/dashboard'];
const LOGIN_ROUTE = '/login';

function isProtectedPath(pathname: string): boolean {
  return DASHBOARD_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function hasLikelyJwt(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  return parts.length === 3 && parts.every((part) => part.length > 0);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get('fitlens_auth_token')?.value;
  if (!hasLikelyJwt(token)) {
    const loginUrl = new URL(LOGIN_ROUTE, request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};


