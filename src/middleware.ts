import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const url = request.nextUrl.clone();

  // Redirect admin, seller, and logistics subdomains to their respective dashboards
  if (host.startsWith('admin.') && !url.pathname.startsWith('/admin')) {
    url.pathname = '/admin' + url.pathname;
    return NextResponse.rewrite(url);
  }

  if (host.startsWith('sellers.') && !url.pathname.startsWith('/vendor')) {
    url.pathname = '/vendor' + url.pathname;
    return NextResponse.rewrite(url);
  }

  // Allow explicit access to login/register without forcing a redirect
  if (url.pathname === '/login' || url.pathname === '/register') {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};