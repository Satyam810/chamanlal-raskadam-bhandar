'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, UserPlus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/Toast'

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
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) {
      toast({
        title: 'Password too short',
        description: 'Password must be at least 6 characters.',
        type: 'error',
      })
      return
    }

    setIsLoading(true)

    const { error, data } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone.trim() || undefined,
        },
      },
    })

    if (error) {
      let friendlyMessage = 'Unable to complete registration. Please try again.'
      const rawMsg = (error.message || '').toLowerCase()

      if (rawMsg.includes('rate limit') || (error as any).status === 429) {
        friendlyMessage = 'Too many signup attempts. Please wait a while and try again.'
      } else if (rawMsg.includes('already registered') || rawMsg.includes('already exists') || rawMsg.includes('unique constraint')) {
        friendlyMessage = 'An account with this email already exists. Please sign in instead.'
      } else if (rawMsg.includes('valid email')) {
        friendlyMessage = 'Please enter a valid email address.'
      } else if (rawMsg.includes('password') && rawMsg.includes('weak')) {
        friendlyMessage = 'Password must be at least 6 characters.'
      } else if (error.message) {
        friendlyMessage = error.message
      }

      toast({
        title: 'Registration Notice',
        description: friendlyMessage,
        type: 'error',
      })
      setIsLoading(false)
    } else {
      toast({
        title: 'Account Created',
        description: 'Welcome to Chamanlal Raskadam Bhandar!',
        type: 'success',
      })

      // If user session is created immediately
      if (data?.session) {
        router.push(redirect)
        router.refresh()
      } else {
        router.push('/account/login')
      }
    }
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

      <form onSubmit={handleRegister} className="p-6 sm:p-8 space-y-4">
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
          <label className="form-label" htmlFor="phone">Phone Number (optional)</label>
          <input
            id="phone"
            type="tel"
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
              Register
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="p-4 sm:p-6 border-t border-border bg-cream-50/30 text-center">
        <p className="text-sm text-warm-600">
          Already have an account?{' '}
          <Link
            href={`/account/login${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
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
