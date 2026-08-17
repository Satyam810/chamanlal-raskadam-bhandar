'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/Toast'

export default function CustomerLogoutButton() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleLogout = async () => {
    setIsLoading(true)
    await supabase.auth.signOut()
    toast({
      title: 'Signed Out',
      description: 'You have been signed out successfully.',
      type: 'info',
    })
    router.push('/account/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
      className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50 hover:text-red-700"
      aria-label="Sign out of account"
    >
      <LogOut size={16} />
      <span>{isLoading ? 'Signing out...' : 'Sign Out'}</span>
    </button>
  )
}
