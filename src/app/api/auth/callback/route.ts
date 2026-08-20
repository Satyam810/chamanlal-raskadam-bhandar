import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getSafeRedirectUrl } from '@/lib/auth-utils'
import type { EmailOtpType } from '@supabase/supabase-js'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const rawType = searchParams.get('type')
  const type: EmailOtpType = (rawType as EmailOtpType) || 'email'
  const code = searchParams.get('code')
  const rawNext = searchParams.get('next')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  if (error) {
    const rawError = (errorDescription || error).toLowerCase()
    if (
      rawError.includes('otp_expired') ||
      rawError.includes('invalid or has expired') ||
      rawError.includes('already been used') ||
      rawError.includes('pkce')
    ) {
      // The single-use link was pre-fetched/consumed by email scanner or PKCE verifier was in another browser.
      return NextResponse.redirect(
        `${origin}/login?message=${encodeURIComponent(
          'Your email has already been verified. Please sign in to continue.'
        )}`
      )
    }

    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(errorDescription || error)}`
    )
  }

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Ignore in route handlers
          }
        },
      },
    }
  )

  let authUser = null

  if (token_hash) {
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      token_hash,
      type: type || 'email',
    })

    if (!verifyError && data?.user) {
      authUser = data.user
    } else if (verifyError) {
      const errMsg = verifyError.message.toLowerCase()
      if (
        errMsg.includes('expired') ||
        errMsg.includes('invalid') ||
        errMsg.includes('already')
      ) {
        return NextResponse.redirect(
          `${origin}/login?message=${encodeURIComponent(
            'Your email has already been verified. Please sign in to continue.'
          )}`
        )
      }
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(verifyError.message)}`
      )
    }
  } else if (code) {
    // OAuth / PKCE code exchange branch
    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (!exchangeError && data?.user) {
      authUser = data.user
    } else if (exchangeError) {
      const errMsg = exchangeError.message.toLowerCase()
      if (errMsg.includes('pkce') || errMsg.includes('verifier')) {
        return NextResponse.redirect(
          `${origin}/login?message=${encodeURIComponent(
            'Your email has been verified. Please sign in with your password to continue.'
          )}`
        )
      }
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(exchangeError.message)}`
      )
    }
  }

  if (authUser) {
    // Ensure profile exists and check completeness
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, phone, role')
      .eq('id', authUser.id)
      .maybeSingle()

    let currentRole = profile?.role || 'customer'

    if (!profile) {
      const metaName =
        authUser.user_metadata?.full_name ||
        authUser.user_metadata?.name ||
        authUser.email?.split('@')[0] ||
        ''
      const avatarUrl = authUser.user_metadata?.avatar_url || null
      const phone = authUser.user_metadata?.phone || null

      // New signups ALWAYS strictly default to 'customer'
      await supabase.from('profiles').insert({
        id: authUser.id,
        role: 'customer',
        full_name: metaName,
        avatar_url: avatarUrl,
        phone: phone,
      })
      currentRole = 'customer'
    }

    const isPrivileged =
      currentRole === 'owner' || currentRole === 'manager' || currentRole === 'staff'

    const safeDestination = getSafeRedirectUrl(rawNext, currentRole)

    // If user is a customer, check if mobile or full name is missing
    if (!isPrivileged) {
      const currentPhone = profile?.phone || authUser.user_metadata?.phone
      const currentName =
        profile?.full_name ||
        authUser.user_metadata?.full_name ||
        authUser.user_metadata?.name

      if (!currentPhone || !currentName) {
        return NextResponse.redirect(
          `${origin}/account/complete-profile?redirect=${encodeURIComponent(safeDestination)}`
        )
      }
    }

    return NextResponse.redirect(`${origin}${safeDestination}`)
  }

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent('Authentication could not be completed. Please try signing in again.')}`
  )
}

