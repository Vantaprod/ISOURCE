import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_COOKIE = 'isource_session';

export function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const { pathname } = request.nextUrl;
  const session = request.cookies.get(SESSION_COOKIE);

  const isSellerDomain = hostname.includes('sellers.isourcemarket.com');
  const isAdminDomain = hostname.includes('admin.isourcemarket.com');

  // ============================================================
  // SELLER SUBDOMAIN
  // ============================================================
  if (isSellerDomain) {
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/vendor', request.url));
    }

    if (pathname === '/login') {
      return NextResponse.redirect(new URL('/vendor/sign-in', request.url));
    }

    if (pathname.startsWith('/vendor') && !pathname.startsWith('/vendor/sign-in')) {
      if (!session) {
        return NextResponse.redirect(new URL('/vendor/sign-in', request.url));
      }
    }

    if (
      !pathname.startsWith('/vendor') &&
      !pathname.startsWith('/sell') &&
      !pathname.startsWith('/_next') &&
      !pathname.startsWith('/api') &&
      !pathname.includes('.')
    ) {
      return NextResponse.rewrite(new URL(`/vendor${pathname}`, request.url));
    }

    return NextResponse.next();
  }

  // ============================================================
  // ADMIN SUBDOMAIN
  // ============================================================
  if (isAdminDomain) {
    // Always allow the dedicated staff login page
    if (pathname === '/admin-login') {
      return NextResponse.next();
    }

    // Root -> admin dashboard if cookie exists, else staff login
    if (pathname === '/') {
      return NextResponse.redirect(
        new URL(session ? '/admin' : '/admin-login', request.url)
      );
    }

    // Any /login request on admin domain -> staff login
    if (pathname === '/login') {
      return NextResponse.redirect(new URL('/admin-login', request.url));
    }

    // Protect /admin routes
    if (pathname.startsWith('/admin') && !session) {
      return NextResponse.redirect(new URL('/admin-login', request.url));
    }

    // Allow internal/static/API
    if (
      pathname.startsWith('/admin') ||
      pathname.startsWith('/api') ||
      pathname.startsWith('/_next') ||
      pathname.includes('.')
    ) {
      return NextResponse.next();
    }

    // Anything else on admin subdomain -> staff login or admin
    return NextResponse.redirect(
      new URL(session ? '/admin' : '/admin-login', request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};