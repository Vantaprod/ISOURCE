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
  // SELLER SUBDOMAIN (existing behavior preserved)
  // ============================================================
  if (isSellerDomain) {
    // 1. Root -> vendor dashboard
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/vendor', request.url));
    }

    // 2. Login -> seller-specific login
    if (pathname === '/login') {
      return NextResponse.redirect(new URL('/vendor/sign-in', request.url));
    }

    // 3. Protect vendor routes, but allow sign-in
    if (pathname.startsWith('/vendor') && !pathname.startsWith('/vendor/sign-in')) {
      if (!session) {
        return NextResponse.redirect(new URL('/vendor/sign-in', request.url));
      }
    }

    // 4. Rewrite other paths (e.g. /orders -> /vendor/orders)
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
    // 1. Root -> admin dashboard if session exists, otherwise admin login page
    if (pathname === '/') {
      return NextResponse.redirect(
        new URL(session ? '/admin' : '/login', request.url)
      );
    }

    // 2. Protect /admin routes
    if (pathname.startsWith('/admin') && !session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // 3. Allow login, admin pages, API, Next internals, and static files
    if (
      pathname === '/login' ||
      pathname.startsWith('/admin') ||
      pathname.startsWith('/api') ||
      pathname.startsWith('/_next') ||
      pathname.includes('.')
    ) {
      return NextResponse.next();
    }

    // 4. Everything else on admin domain -> redirect to admin or login
    return NextResponse.redirect(
      new URL(session ? '/admin' : '/login', request.url)
    );
  }

  // Main storefront domain
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};