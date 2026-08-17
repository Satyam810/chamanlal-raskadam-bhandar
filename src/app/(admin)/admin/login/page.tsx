'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Shield, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/Toast'

export default function AdminLoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      toast({
        title: 'Login Failed',
        description: error.message,
        type: 'error',
      })
      setIsLoading(false)
    } else {
      router.push('/admin')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen bg-warm-dark flex items-center justify-center p-4 sm:p-6 md:p-8 lg:p-12 relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-brand blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-brand-dark blur-[140px]" />
      </div>

      <div className="w-full max-w-md sm:max-w-lg lg:max-w-[480px] relative z-10 my-auto">
        <div className="text-center mb-8 sm:mb-10">
          <h1 className="font-display text-3xl sm:text-4xl text-saffron-50 mb-2 tracking-tight">Chamanlal</h1>
          <p className="text-saffron-300 text-xs sm:text-sm tracking-[0.2em] uppercase font-semibold">Raskadam Bhandar</p>
        </div>

        <div className="bg-surface rounded-2xl shadow-2xl border border-white/10 overflow-hidden backdrop-blur-sm">
          <div className="bg-brand/10 border-b border-brand/15 p-6 sm:p-8 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 bg-brand rounded-2xl flex items-center justify-center text-white mb-4 shadow-brand transition-transform hover:scale-105">
              <Shield size={28} />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-warm-900 mb-1 tracking-tight">Admin Portal</h2>
            <p className="text-warm-500 text-sm">Sign in with your credentials to manage your store</p>
          </div>

          <form onSubmit={handleLogin} className="p-6 sm:p-8 md:p-9 space-y-6">
            <div className="space-y-4">
              <div>
                <label className="form-label" htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input bg-cream-50 focus:bg-white text-base h-11"
                  placeholder="admin@example.com"
                  autoComplete="email"
                />
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="form-label !mb-0" htmlFor="password">Password</label>
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input bg-cream-50 focus:bg-white text-base h-11"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full h-12 shadow-brand flex items-center justify-center gap-2 group text-base font-semibold"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
          
          <div className="border-t border-border bg-cream-50/70 p-4 sm:p-5 text-center">
            <Link href="/" className="text-sm font-medium text-warm-600 hover:text-brand transition-colors inline-flex items-center gap-1">
              &larr; Return to public website
            </Link>
          </div>
        </div>
        
        <p className="text-center text-warm-400/60 text-xs mt-6 sm:mt-8 tracking-wider uppercase font-medium">
          Protected Management Portal
        </p>
      </div>
    </div>
  )
}
