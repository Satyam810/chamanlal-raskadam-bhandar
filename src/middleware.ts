import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { getSafeRedirectUrl } from '@/lib/auth-utils'

/**
 * Middleware to refresh Supabase sessions on every request.
 * Protects admin routes and customer routes by enforcing server-verified authentication & roles.
 */
export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session if expired
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Protect admin routes (e.g. /admin, /admin/orders, /admin/products...)
  const isAdminRoute = pathname.startsWith('/admin')
  const isAdminAuthRoute = pathname.startsWith('/admin/login')

  if (isAdminRoute && !isAdminAuthRoute) {
    if (!user) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', getSafeRedirectUrl(pathname, null))
      return NextResponse.redirect(loginUrl)
    }

    // Role check from profiles table
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role
    if (role !== 'owner' && role !== 'manager' && role !== 'staff') {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('error', 'unauthorized')
      return NextResponse.redirect(loginUrl)
    }
  }

  // Protect customer account routes (e.g. /account, /account/orders, /account/profile...)
  const isCustomerAccountRoute =
    pathname.startsWith('/account') &&
    !pathname.startsWith('/account/login') &&
    !pathname.startsWith('/account/register')

  if (isCustomerAccountRoute && !user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', getSafeRedirectUrl(pathname, null))
    return NextResponse.redirect(loginUrl)
  }

  // Redirect already-authenticated users away from login / auth pages
  const isAuthPage =
    pathname === '/login' ||
    pathname === '/account/login' ||
    pathname === '/account/register' ||
    pathname === '/admin/login'

  if (isAuthPage && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role
    const targetRedirect = request.nextUrl.searchParams.get('redirect')
    const safeDestination = getSafeRedirectUrl(targetRedirect, role)

    return NextResponse.redirect(new URL(safeDestination, request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files and Next.js internals
     */
    '/((?!_next/static|_next/image|favicon.ico|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
