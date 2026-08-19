'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminHeader from '@/components/admin/AdminHeader'
import { usePathname } from 'next/navigation'
import { ToastProvider } from '@/components/ui/Toast'
import { createClient } from '@/lib/supabase/client'
import {
  playOrderNotificationSound,
  enableAudioOnUserInteraction,
  unlockAudioAndPlayTestChime,
  getAudioState,
} from '@/lib/utils'

// ----------------------------------------------------------
// Route title map
// ----------------------------------------------------------

function getPageTitle(pathname: string): string {
  if (pathname === '/admin') return 'Dashboard'
  if (pathname === '/admin/orders') return 'Orders'
  if (pathname.startsWith('/admin/orders/')) return 'Order Details'
  if (pathname === '/admin/products') return 'Products'
  if (pathname === '/admin/products/new') return 'Add Product'
  if (pathname.endsWith('/edit')) return 'Edit Product'
  if (pathname === '/admin/categories') return 'Categories'
  if (pathname === '/admin/customers') return 'Customers'
  if (pathname.startsWith('/admin/customers/')) return 'Customer Details'
  if (pathname === '/admin/media') return 'Media Library'
  if (pathname === '/admin/settings') return 'Business Info'
  if (pathname === '/admin/settings/hours') return 'Opening Hours'
  if (pathname === '/admin/settings/status') return 'Shop Status'
  if (pathname === '/admin/login') return 'Admin Login'
  return 'Dashboard'
}

// ----------------------------------------------------------
// AdminLayoutClient: handles mobile sidebar, tab title & global sound
// ----------------------------------------------------------

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isAudioUnlocked, setIsAudioUnlocked] = useState(false)
  const pathname = usePathname()
  const title = getPageTitle(pathname)
  const seenOrderIdsRef = useRef<Set<string>>(new Set())

  // Dynamic tab title sync
  useEffect(() => {
    document.title = `${title} | Chamanlal Raskadam Bhandar`
  }, [title])

  const handleToggleSound = useCallback(async () => {
    const running = await unlockAudioAndPlayTestChime()
    if (running) {
      setIsAudioUnlocked(true)
    }
  }, [])

  // Single authoritative global Realtime new-order audible alert mounted ONCE for the layout
  useEffect(() => {
    if (pathname === '/admin/login') return

    // Auto-unlock upon first user interaction
    enableAudioOnUserInteraction(() => {
      setIsAudioUnlocked(true)
    })

    if (getAudioState() === 'running') {
      setIsAudioUnlocked(true)
    }

    const supabase = createClient()

    // Pre-populate seenOrderIds with existing historical orders so initial mount never triggers sound
    supabase
      .from('orders')
      .select('id')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (data) {
          data.forEach((o) => seenOrderIdsRef.current.add(o.id))
        }
      })

    const channel = supabase
      .channel('admin-global-order-sound')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          const newOrder = payload.new as { id?: string }
          if (newOrder?.id && !seenOrderIdsRef.current.has(newOrder.id)) {
            seenOrderIdsRef.current.add(newOrder.id)
            playOrderNotificationSound()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  if (pathname === '/admin/login') {
    return (
      <ToastProvider>
        <main className="min-h-screen bg-cream-50 flex items-center justify-center p-4">
          {children}
        </main>
      </ToastProvider>
    )
  }

  return (
    <div className="admin-layout">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="admin-main">
        <ToastProvider>
          <AdminHeader
            title={title}
            mobileMenuOpen={mobileOpen}
            onToggleMobileMenu={() => setMobileOpen((v) => !v)}
            isAudioUnlocked={isAudioUnlocked}
            onToggleSound={handleToggleSound}
          />
          <main>{children}</main>
        </ToastProvider>
      </div>
    </div>
  )
}

