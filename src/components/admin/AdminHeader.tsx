'use client'

import { Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getShopStatusLabel } from '@/lib/utils'
import type { ShopStatus } from '@/types'
import { getAdminBusinessSettings } from '@/lib/supabase/admin-actions'

// ----------------------------------------------------------
// AdminHeader component
// ----------------------------------------------------------

interface AdminHeaderProps {
  title: string
  mobileMenuOpen: boolean
  onToggleMobileMenu: () => void
}

export default function AdminHeader({ title, mobileMenuOpen, onToggleMobileMenu }: AdminHeaderProps) {
  const router = useRouter()
  const supabase = createClient()
  const [shopStatus, setShopStatus] = useState<ShopStatus>('open')

  useEffect(() => {
    async function loadStatus() {
      const data = await getAdminBusinessSettings()
      if (data?.shop_status) {
        setShopStatus(data.shop_status)
      }
    }
    loadStatus()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  const statusClass =
    shopStatus === 'open'
      ? 'shop-open'
      : shopStatus === 'temporarily_closed'
      ? 'shop-temporarily-closed'
      : 'shop-closed'

  return (
    <header
      style={{
        height: 64,
        background: 'white',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        paddingInline: '1.25rem',
        gap: '1rem',
        position: 'sticky',
        top: 0,
        zIndex: 30,
      }}
    >
      {/* Mobile hamburger */}
      <button
        className="btn btn-ghost btn-icon lg:hidden"
        onClick={onToggleMobileMenu}
        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        style={{ flexShrink: 0 }}
      >
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Page title */}
      <h1
        style={{
          flex: 1,
          fontFamily: 'var(--font-body)',
          fontSize: '1.0625rem',
          fontWeight: 600,
          color: 'var(--color-warm-dark)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {title}
      </h1>

      {/* Shop status badge */}
      <div className="flex items-center gap-2" style={{ flexShrink: 0 }}>
        <span
          style={{
            fontSize: '0.6875rem',
            color: 'var(--color-text-muted)',
            display: 'none',
          }}
          className="sm:inline"
        >
          Shop:
        </span>
        <span className={`badge ${statusClass}`}>
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'currentColor',
              flexShrink: 0,
            }}
          />
          {getShopStatusLabel(shopStatus)}
        </span>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="ml-2 text-xs font-medium text-warm-500 hover:text-brand transition-colors flex items-center gap-1 bg-cream-50 px-2 py-1.5 rounded-md border border-border"
        >
          Logout
        </button>
      </div>
    </header>
  )
}
