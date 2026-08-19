'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, UserPlus, Mail, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/Toast'
import GoogleAuthButton from '@/components/public/GoogleAuthButton'

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/account'
  const { toast } = useToast()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [existingAccountError, setExistingAccountError] = useState<string | null>(null)

  // Email confirmation state
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [isResending, setIsResending] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    document.title = 'Create Account | Chamanlal Raskadam Bhandar'
  }, [])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [resendCooldown])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setExistingAccountError(null)

    if (!fullName.trim()) {
      toast({
        title: 'Full Name Required',
        description: 'Please enter your full name.',
        type: 'error',
      })
      return
    }

    const cleanPhone = phone.trim()
    if (!cleanPhone || cleanPhone.length < 10) {
      toast({
        title: 'Mobile Number Required',
        description: 'Please enter a valid 10-digit mobile number.',
        type: 'error',
      })
      return
    }

    if (password.length < 6) {
      toast({
        title: 'Password Too Short',
        description: 'Password must be at least 6 characters.',
        type: 'error',
      })
      return
    }

    const normalizedEmail = email.trim().toLowerCase()

    setIsLoading(true)

    try {
      const origin =
        typeof window !== 'undefined'
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

      const emailRedirectTo = `${origin}/api/auth/callback?next=${encodeURIComponent(redirect)}`

      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim() || undefined,
          },
          emailRedirectTo,
        },
      })

      setIsLoading(false)

      if (error) {
        let friendlyMessage = error.message
        const raw = (error.message || '').toLowerCase()
        if (
          raw.includes('already registered') ||
          raw.includes('already exists') ||
          raw.includes('user already registered')
        ) {
          friendlyMessage = 'An account with this email already exists. Please sign in instead.'
          setExistingAccountError(friendlyMessage)
        }

        toast({
          title: 'Registration Notice',
          description: friendlyMessage,
          type: 'error',
        })
        return
      }

      // Check if user exists (Supabase Auth returns identities: [] when email already registered)
      if (data.user) {
        if (data.user.identities && data.user.identities.length === 0) {
          const msg = 'An account with this email already exists. Please sign in instead.'
          setExistingAccountError(msg)
          toast({
            title: 'Account Exists',
            description: msg,
            type: 'error',
          })
          return
        }

        // If session exists immediately (e.g. email confirmation disabled in local supabase), redirect
        if (data.session) {
          toast({
            title: 'Account Created',
            description: 'Welcome to Chamanlal Raskadam Bhandar!',
            type: 'success',
          })
          router.push(redirect)
          router.refresh()
          return
        }

        // Standard flow: Show check email confirmation state
        setIsSubmitted(true)
        setResendCooldown(60)
      }
    } catch (err: any) {
      setIsLoading(false)
      toast({
        title: 'Registration Error',
        description: err?.message || 'Unable to complete registration. Please try again.',
        type: 'error',
      })
    }
  }

  const handleResendVerification = async () => {
    if (resendCooldown > 0 || isResending) return
    setIsResending(true)

    try {
      const origin =
        typeof window !== 'undefined'
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

      const emailRedirectTo = `${origin}/api/auth/callback?next=${encodeURIComponent(redirect)}`

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo,
        },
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
          description: 'A new verification link has been sent to your email.',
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

  // Verification Pending Screen
  if (isSubmitted) {
    return (
      <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-sm overflow-hidden animate-slide-up">
        <div className="p-6 sm:p-8 text-center border-b border-border bg-cream-50/50">
          <div className="w-14 h-14 bg-amber-100/90 rounded-full flex items-center justify-center text-amber-700 mx-auto mb-3 shadow-inner">
            <Mail size={28} />
          </div>
          <h1 className="font-display text-2xl text-warm-900 font-bold mb-1">
            Check Your Email
          </h1>
          <p className="text-warm-500 text-sm">
            We&apos;ve sent a verification link to activate your account.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-5 text-center">
          <div className="bg-cream-50 border border-amber-200/60 rounded-xl p-4 text-left space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
              <CheckCircle2 size={15} className="text-emerald-600" />
              <span>Confirmation Email Sent To</span>
            </div>
            <p className="font-mono text-sm font-semibold text-warm-900 break-all">{email}</p>
            <p className="text-xs text-warm-600 leading-relaxed pt-1">
              Please click the confirmation link inside the email to verify your address and start ordering.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resendCooldown > 0 || isResending}
              className="btn btn-secondary w-full h-11 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              {isResending ? (
                <div className="w-4 h-4 border-2 border-warm-400 border-t-warm-800 rounded-full animate-spin" />
              ) : (
                <>
                  <RefreshCw size={15} className={resendCooldown > 0 ? '' : 'text-brand'} />
                  {resendCooldown > 0
                    ? `Resend available in ${resendCooldown}s`
                    : 'Resend Verification Email'}
                </>
              )}
            </button>

            <Link
              href={`/account/login${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
              className="btn btn-ghost w-full h-11 text-sm text-warm-600 hover:text-brand"
            >
              Back to Sign In
            </Link>
          </div>
        </div>

        <div className="p-4 border-t border-border bg-cream-50/30 text-center text-xs text-warm-500">
          Didn&apos;t receive the email? Check your spam folder or click resend above.
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-sm overflow-hidden animate-slide-up">
      <div className="p-6 sm:p-8 text-center border-b border-border bg-cream-50/50">
        <div className="w-12 h-12 bg-saffron-100 rounded-full flex items-center justify-center text-brand mx-auto mb-3 shadow-sm">
          <UserPlus size={24} />
        </div>
        <h1 className="font-display text-2xl text-warm-900 font-bold mb-1">Create Account</h1>
        <p className="text-warm-500 text-sm">Save your details for faster checkout and order tracking</p>
      </div>

      <div className="p-6 sm:p-8">
        <GoogleAuthButton mode="signup" redirect={redirect} />

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-surface px-3 text-warm-400 font-medium">Or register with email</span>
          </div>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          {existingAccountError && (
            <div className="p-4 bg-amber-50/90 border border-amber-300 rounded-xl text-amber-900 text-sm flex items-start gap-3 animate-fade-in shadow-xs">
              <AlertCircle size={19} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-amber-950">{existingAccountError}</p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Your email is already registered with us. You can sign in directly with your password or use Google sign-in.
                </p>
                <div className="pt-1.5">
                  <Link
                    href={`/login${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-brand-dark bg-white px-3 py-1.5 rounded-lg border border-amber-200 shadow-2xs transition-colors"
                  >
                    <span>Sign In to your account</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="form-label" htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="form-input bg-cream-50 focus:bg-white"
              placeholder="e.g. Ramesh Kumar"
              autoComplete="name"
            />
          </div>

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
            <label className="form-label" htmlFor="phone">
              Mobile Number <span className="text-brand">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="form-input bg-cream-50 focus:bg-white"
              placeholder="10-digit mobile number"
              autoComplete="tel"
            />
          </div>

          <div>
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input bg-cream-50 focus:bg-white"
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full h-12 shadow-brand flex items-center justify-center gap-2 group font-semibold text-base mt-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Create Account
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="p-4 sm:p-6 border-t border-border bg-cream-50/30 text-center">
        <p className="text-sm text-warm-600">
          Already have an account?{' '}
          <Link
            href={`/login${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
            className="text-brand font-semibold hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function CustomerRegisterPage() {
  return (
    <div className="container-main section-padding min-h-[75vh] flex items-center justify-center">
      <Suspense fallback={<div className="skeleton w-full max-w-md h-96 rounded-2xl" />}>
        <RegisterForm />
      </Suspense>
    </div>
  )
}
