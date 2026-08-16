'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Shield, ArrowRight } from 'lucide-react'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Phase 1 Demo: Just redirect to admin dashboard
    // Phase 2 will implement actual Supabase authentication
    setTimeout(() => {
      router.push('/admin')
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-warm-dark flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-brand-dark blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl text-saffron-50 mb-2">Chamanlal</h1>
          <p className="text-saffron-300 text-sm tracking-widest uppercase font-semibold">Raskadam Bhandar</p>
        </div>

        <div className="bg-surface rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-brand/10 border-b border-brand/20 p-6 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 bg-brand rounded-full flex items-center justify-center text-white mb-4 shadow-brand">
              <Shield size={24} />
            </div>
            <h2 className="text-xl font-bold text-warm-900 mb-1">Admin Portal</h2>
            <p className="text-warm-500 text-sm">Sign in to manage your shop</p>
          </div>

          <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-6">
            
            <div className="bg-blue-50 border-l-4 border-blue-500 p-3 text-xs text-blue-800 rounded-r">
              <strong>Phase 1 Note:</strong> Authentication is bypassed for demo purposes. Any credentials will log you in.
            </div>

            <div className="space-y-4">
              <div>
                <label className="form-label" htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input bg-cream-50 focus:bg-white"
                  placeholder="admin@example.com"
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
                  className="form-input bg-cream-50 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full h-12 shadow-brand flex items-center justify-center gap-2 group"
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
          
          <div className="border-t border-border bg-cream-50 p-4 text-center">
            <Link href="/" className="text-sm font-medium text-warm-500 hover:text-brand transition-colors">
              &larr; Return to public website
            </Link>
          </div>
        </div>
        
        <p className="text-center text-warm-500/50 text-xs mt-8">
          Secure Access Portal • V1.0 (Phase 1)
        </p>
      </div>
    </div>
  )
}
