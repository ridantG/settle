import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/middleware';

const protectedUserRoutes = ['/dashboard', '/preferences', '/chat', '/forum', '/likes-you', '/seeker-results', '/roommate-results'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Auth and API routes handle their own sessions.
  if (pathname.startsWith('/auth') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  try {
    const { supabase, getResponse } = createClient(request);
    // Also refreshes an expired session; the new cookies land on getResponse().
    const { data: { user } } = await supabase.auth.getUser();

    const isAdminRoute = pathname.startsWith('/admin') && pathname !== '/admin/login';
    const isUserRoute = protectedUserRoutes.some(prefix => pathname.startsWith(prefix));

    // --- Logged out: only public pages ---
    if (!user) {
      if (isUserRoute || isAdminRoute) {
        return NextResponse.redirect(new URL('/', request.url));
      }
      return getResponse();
    }

    // --- Logged in ---
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Only admin pages need the admin flag, so only they pay for the lookup.
    // Admins can use the regular site too; the admin panel is linked from the account menu.
    if (isAdminRoute || pathname === '/admin/login') {
      const isAdminByEmail = !!process.env.SUPABASE_ADMIN_EMAIL && user.email === process.env.SUPABASE_ADMIN_EMAIL;
      let isAdmin = isAdminByEmail;
      if (!isAdmin) {
        const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
        isAdmin = !!profile?.is_admin;
      }
      if (!isAdmin) return NextResponse.redirect(new URL('/dashboard', request.url));
      if (pathname === '/admin/login') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }

    return getResponse();
  } catch (error) {
    // If Supabase is unreachable, let the request through rather than
    // crashing the whole site with MIDDLEWARE_INVOCATION_FAILED.
    console.error('Middleware error:', error);
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    // Skip Next internals and static files (images, icons, fonts) so they never wait on Supabase.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff2?)$).*)',
  ],
};
