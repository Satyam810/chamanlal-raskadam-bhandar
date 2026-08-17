'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Tag,
  Users,
  Image as ImageIcon,
  Building2,
  Clock,
  PowerOff,
  LogOut,
  ChevronRight,
  Store,
  ShieldCheck,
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
      { label: 'Media Library', href: '/admin/media', icon: ImageIcon },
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
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`admin-sidebar bg-[#160E08] text-white border-r border-amber-950/60${
          mobileOpen ? ' mobile-open' : ''
        }`}
        style={{ zIndex: mobileOpen ? 50 : undefined }}
      >
        {/* Header / Logo */}
        <div className="p-4 border-b border-amber-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-amber-600 flex items-center justify-center text-white shrink-0 shadow-brand">
              <Store size={20} />
            </div>
            <div>
              <div className="font-display text-base font-bold text-white leading-tight">
                Chamanlal Raskadam
              </div>
              <div className="text-[10px] font-semibold text-amber-400/90 tracking-wider uppercase mt-0.5">
                Management Portal
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-5" aria-label="Admin navigation">
          {navSections.map((section) => (
            <div key={section.section} className="space-y-1">
              {/* Section label — High Visibility Saffron/Gold Accent */}
              <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-400 px-2 mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                <span>{section.section}</span>
              </div>

              {/* Nav items */}
              <ul className="space-y-1" role="list">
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
                        <Icon size={17} className="shrink-0" />
                        <span className="flex-1 font-medium">{item.label}</span>
                        {active && <ChevronRight size={14} className="opacity-80" />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Account / Session section */}
        <div className="border-t border-amber-950/70 p-3 bg-black/20">
          {/* Admin user label */}
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/5 border border-white/10 mb-2">
            <div className="w-8 h-8 rounded-lg bg-brand/20 border border-brand/40 flex items-center justify-center text-amber-300 shrink-0 font-bold text-xs">
              <ShieldCheck size={16} />
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-cream-100 truncate">
                Admin Session
              </div>
              <div className="text-[10px] text-amber-400 font-medium truncate">
                Store Administrator
              </div>
            </div>
          </div>

          {/* Sign Out button */}
          <button
            type="button"
            className="admin-nav-item w-full bg-transparent hover:bg-red-500/10 hover:text-red-300 text-warm-300 transition-colors border-0"
            onClick={async () => {
              const { createClient } = await import('@/lib/supabase/client')
              const supabase = createClient()
              await supabase.auth.signOut()
              window.location.href = '/admin/login'
            }}
          >
            <LogOut size={16} className="shrink-0" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
