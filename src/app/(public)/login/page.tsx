'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, User, AlertCircle, RefreshCw } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/Toast'
import GoogleAuthButton from '@/components/public/GoogleAuthButton'
import { getSafeRedirectUrl } from '@/lib/auth-utils'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawRedirect = searchParams.get('redirect')
  const errorParam = searchParams.get('error')
  const messageParam = searchParams.get('message')
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isUnconfirmed, setIsUnconfirmed] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [isResending, setIsResending] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    document.title = 'Sign In | Chamanlal Raskadam Bhandar'
  }, [])

  useEffect(() => {
    if (messageParam) {
      toast({
        title: 'Email Verified',
        description: messageParam,
        type: 'success',
      })
    }
  }, [messageParam, toast])

  useEffect(() => {
    if (errorParam) {
      toast({
        title: 'Authentication Notice',
        description: errorParam.replace(/_/g, ' '),
        type: 'error',
      })
    }
  }, [errorParam, toast])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [resendCooldown])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setIsUnconfirmed(false)

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      let friendlyMessage = error.message
      const rawMsg = (error.message || '').toLowerCase()

      if (rawMsg.includes('email not confirmed') || rawMsg.includes('email not verified')) {
        friendlyMessage = 'Your email address is not yet verified. Please verify your email to continue.'
        setIsUnconfirmed(true)
      } else if (rawMsg.includes('invalid login credentials') || rawMsg.includes('invalid credentials')) {
        friendlyMessage = 'Invalid email or password. Please check your credentials.'
      } else if (rawMsg.includes('rate limit') || (error as any).status === 429) {
        friendlyMessage = 'Too many sign in attempts. Please wait a moment and try again.'
      }

      toast({
        title: 'Sign In Notice',
        description: friendlyMessage,
        type: 'error',
      })
      setIsLoading(false)
    } else {
      // Determine destination strictly via server-backed profiles.role
      let userRole = 'customer'
      if (authData?.user?.id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .maybeSingle()
        userRole = profile?.role || 'customer'
      }

      const destination = getSafeRedirectUrl(rawRedirect, userRole)

      toast({
        title: 'Welcome Back',
        description: 'Successfully signed in to your account.',
        type: 'success',
      })
      router.push(destination)
      router.refresh()
    }
  }

  const handleResendFromLogin = async () => {
    if (!email.trim() || resendCooldown > 0 || isResending) return
    setIsResending(true)

    try {
      const origin =
        typeof window !== 'undefined'
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

      const emailRedirectTo = `${origin}/api/auth/callback?next=${encodeURIComponent(getSafeRedirectUrl(rawRedirect, null))}`

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo },
      })

      setIsResending(false)

      if (error) {
        toast({
          title: 'Resend Notice',
          description: error.message || 'Could not resend email. Please try again in a moment.',
          type: 'error',
        })
      } else {
        toast({
          title: 'Verification Sent',
          description: 'A new confirmation email has been sent to your address.',
          type: 'success',
        })
        setResendCooldown(60)
      }
    } catch (err: any) {
      setIsResending(false)
      toast({
        title: 'Error',
        description: err?.message || 'Failed to resend verification email.',
        type: 'error',
      })
    }
  }

  return (
    <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-sm overflow-hidden animate-slide-up">
      <div className="p-6 sm:p-8 text-center border-b border-border bg-cream-50/50">
        <div className="w-12 h-12 bg-saffron-100 rounded-full flex items-center justify-center text-brand mx-auto mb-3 shadow-sm">
          <User size={24} />
        </div>
        <h1 className="font-display text-2xl text-warm-900 font-bold mb-1">Sign In</h1>
        <p className="text-warm-500 text-sm">Access your orders and account</p>
      </div>

      <div className="p-6 sm:p-8">
        <GoogleAuthButton mode="signin" redirect={getSafeRedirectUrl(rawRedirect, null)} />

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-surface px-3 text-warm-400 font-medium">Or sign in with email</span>
          </div>
        </div>

        {isUnconfirmed && (
          <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
            <div className="flex items-start gap-2.5 text-amber-800">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-amber-600" />
              <div className="text-xs space-y-1">
                <p className="font-semibold">Email Verification Required</p>
                <p className="text-warm-600">
                  Please click the link sent to your email. Didn&apos;t receive it?
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleResendFromLogin}
              disabled={resendCooldown > 0 || isResending}
              className="btn btn-secondary w-full h-9 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer mt-1"
            >
              {isResending ? (
                <div className="w-3.5 h-3.5 border-2 border-warm-400 border-t-warm-800 rounded-full animate-spin" />
              ) : (
                <>
                  <RefreshCw size={13} className={resendCooldown > 0 ? '' : 'text-brand'} />
                  {resendCooldown > 0
                    ? `Resend available in ${resendCooldown}s`
                    : 'Resend Verification Email'}
                </>
              )}
            </button>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input bg-cream-50 focus:bg-white"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input bg-cream-50 focus:bg-white"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full h-12 shadow-brand flex items-center justify-center gap-2 group font-semibold text-base"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="p-4 sm:p-6 border-t border-border bg-cream-50/30 text-center space-y-2">
        <p className="text-sm text-warm-600">
          Don&apos;t have an account yet?{' '}
          <Link
            href={`/account/register${rawRedirect ? `?redirect=${encodeURIComponent(rawRedirect)}` : ''}`}
            className="text-brand font-semibold hover:underline"
          >
            Create Account
          </Link>
        </p>
        <p className="text-xs text-warm-400">
          Placing an order as guest? You can still track your order with your order token.
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="container-main section-padding min-h-[75vh] flex items-center justify-center">
      <Suspense fallback={<div className="skeleton w-full max-w-md h-96 rounded-2xl" />}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
