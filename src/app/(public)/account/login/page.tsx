'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/Toast'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/account'
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      let friendlyMessage = error.message
      const rawMsg = (error.message || '').toLowerCase()
      if (rawMsg.includes('invalid login credentials') || rawMsg.includes('invalid credentials')) {
        friendlyMessage = 'Invalid email or password. Please check your credentials.'
      } else if (rawMsg.includes('rate limit') || (error as any).status === 429) {
        friendlyMessage = 'Too many sign in attempts. Please wait a moment and try again.'
      }

      toast({
        title: 'Sign In Failed',
        description: friendlyMessage,
        type: 'error',
      })
      setIsLoading(false)
    } else {
      toast({
        title: 'Welcome Back',
        description: 'Successfully signed in to your account.',
        type: 'success',
      })
      router.push(redirect)
      router.refresh()
    }
  }

  return (
    <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-sm overflow-hidden animate-slide-up">
      <div className="p-6 sm:p-8 text-center border-b border-border bg-cream-50/50">
        <div className="w-12 h-12 bg-saffron-100 rounded-full flex items-center justify-center text-brand mx-auto mb-3 shadow-sm">
          <User size={24} />
        </div>
        <h1 className="font-display text-2xl text-warm-900 font-bold mb-1">Customer Sign In</h1>
        <p className="text-warm-500 text-sm">Access your order history and profile</p>
      </div>

      <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-5">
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

      <div className="p-4 sm:p-6 border-t border-border bg-cream-50/30 text-center space-y-2">
        <p className="text-sm text-warm-600">
          Don&apos;t have an account yet?{' '}
          <Link
            href={`/account/register${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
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

export default function CustomerLoginPage() {
  return (
    <div className="container-main section-padding min-h-[75vh] flex items-center justify-center">
      <Suspense fallback={<div className="skeleton w-full max-w-md h-96 rounded-2xl" />}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
