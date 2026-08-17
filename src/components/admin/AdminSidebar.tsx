'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Tag,
  Users,
  Image,
  Building2,
  Clock,
  PowerOff,
  LogOut,
  ChevronRight,
  Store,
} from 'lucide-react'

// ----------------------------------------------------------
// Navigation config
// ----------------------------------------------------------

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

interface NavSection {
  section: string
  items: NavItem[]
}

const navSections: NavSection[] = [
  {
    section: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    ],
  },
  {
    section: 'Orders',
    items: [
      { label: 'All Orders', href: '/admin/orders', icon: ShoppingBag },
    ],
  },
  {
    section: 'Catalog',
    items: [
      { label: 'Products', href: '/admin/products', icon: Package },
      { label: 'Categories', href: '/admin/categories', icon: Tag },
    ],
  },
  {
    section: 'Customers',
    items: [
      { label: 'All Customers', href: '/admin/customers', icon: Users },
    ],
  },
  {
    section: 'Media',
    items: [
      { label: 'Media Library', href: '/admin/media', icon: Image },
    ],
  },
  {
    section: 'Settings',
    items: [
      { label: 'Business Info', href: '/admin/settings', icon: Building2 },
      { label: 'Opening Hours', href: '/admin/settings/hours', icon: Clock },
      { label: 'Shop Status', href: '/admin/settings/status', icon: PowerOff },
    ],
  },
]

// ----------------------------------------------------------
// AdminSidebar component
// ----------------------------------------------------------

interface AdminSidebarProps {
  mobileOpen?: boolean
  onClose?: () => void
}

export default function AdminSidebar({ mobileOpen = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname()

  function isActive(href: string): boolean {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`admin-sidebar${mobileOpen ? ' mobile-open' : ''}`}
        style={{ zIndex: mobileOpen ? 50 : undefined }}
      >
        {/* Logo */}
        <div
          style={{
            padding: '1.25rem 1.25rem 1rem',
            borderBottom: '1px solid hsl(20 30% 15%)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-brand)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
              }}
            >
              <Store size={20} color="white" />
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: 'white',
                  lineHeight: 1.2,
                }}
              >
                Chamanlal Raskadam
              </div>
              <div
                style={{
                  fontSize: '0.6875rem',
                  color: 'hsl(36 30% 65%)',
                  letterSpacing: '0.04em',
                  marginTop: 2,
                  fontWeight: 500,
                }}
              >
                Management Portal
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto" style={{ padding: '0.75rem 0.75rem' }}>
          {navSections.map((section) => (
            <div key={section.section} style={{ marginBottom: '1.25rem' }}>
              {/* Section label */}
              <div
                style={{
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'hsl(36 15% 42%)',
                  padding: '0 0.25rem',
                  marginBottom: '0.375rem',
                }}
              >
                {section.section}
              </div>

              {/* Nav items */}
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                {section.items.map((item) => {
                  const active = isActive(item.href)
                  const Icon = item.icon
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`admin-nav-item${active ? ' active' : ''}`}
                        onClick={onClose}
                      >
                        <Icon size={16} style={{ flexShrink: 0 }} />
                        <span style={{ flex: 1 }}>{item.label}</span>
                        {active && <ChevronRight size={14} style={{ opacity: 0.6 }} />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Account section */}
        <div
          style={{
            borderTop: '1px solid hsl(20 30% 15%)',
            padding: '0.875rem 0.875rem',
          }}
        >
          {/* Admin user label */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.625rem',
              padding: '0.5rem 0.375rem',
              marginBottom: '0.5rem',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-full)',
                background: 'hsl(20 30% 20%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: 'hsl(36 20% 65%)',
              }}
            >
              A
            </div>
            <div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'hsl(36 20% 80%)' }}>
                Admin User
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'hsl(36 15% 42%)' }}>
                Phase 2: real auth
              </div>
            </div>
          </div>

          {/* Sign Out button */}
          <button
            className="admin-nav-item"
            style={{ width: '100%', background: 'none', border: 'none' }}
            onClick={async () => {
              const { createClient } = await import('@/lib/supabase/client')
              const supabase = createClient()
              await supabase.auth.signOut()
              window.location.href = '/admin/login'
            }}
          >
            <LogOut size={16} style={{ flexShrink: 0 }} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
