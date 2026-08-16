'use client'

import { Menu, X } from 'lucide-react'
import { mockBusinessSettings } from '@/lib/mock-data'
import { getShopStatusLabel } from '@/lib/utils'

// ----------------------------------------------------------
// AdminHeader component
// ----------------------------------------------------------

interface AdminHeaderProps {
  title: string
  mobileMenuOpen: boolean
  onToggleMobileMenu: () => void
}

export default function AdminHeader({ title, mobileMenuOpen, onToggleMobileMenu }: AdminHeaderProps) {
  const { shop_status } = mockBusinessSettings

  const statusClass =
    shop_status === 'open'
      ? 'shop-open'
      : shop_status === 'temporarily_closed'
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
          {getShopStatusLabel(shop_status)}
        </span>
      </div>
    </header>
  )
}
