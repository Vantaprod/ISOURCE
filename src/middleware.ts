import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const { pathname } = request.nextUrl;
  const session = request.cookies.get('session');

  const isSellerDomain = hostname.includes('sellers.isourcemarket.com');

  if (isSellerDomain) {
    // 1. Root → vendor dashboard
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/vendor', request.url));
    }
    
    // 2. Login → seller-specific login
    if (pathname === '/login') {
      return NextResponse.redirect(new URL('/vendor/sign-in', request.url));
    }

    // 3. Sell → redirect to dashboard
    if (pathname === '/sell') {
      return NextResponse.redirect(new URL('/vendor', request.url));
    }
    
    // 4. Protect vendor routes, but ALLOW the sign-in page
    if (pathname.startsWith('/vendor') && !pathname.startsWith('/vendor/sign-in')) {
      if (!session) {
        // Only redirect to sign-in if we aren't already going there
        return NextResponse.redirect(new URL('/vendor/sign-in', request.url));
      }
    }
    
    // 5. Rewrite other paths (e.g., /orders -> /vendor/orders)
    if (
      !pathname.startsWith('/vendor') && 
      !pathname.startsWith('/_next') && 
      !pathname.startsWith('/api') &&
      !pathname.includes('.')
    ) {
      return NextResponse.rewrite(new URL(`/vendor${pathname}`, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};