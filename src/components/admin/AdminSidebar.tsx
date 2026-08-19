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
  Shield,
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
    section: 'OVERVIEW',
    items: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    ],
  },
  {
    section: 'ORDERS',
    items: [
      { label: 'All Orders', href: '/admin/orders', icon: ShoppingBag },
    ],
  },
  {
    section: 'CATALOG',
    items: [
      { label: 'Products', href: '/admin/products', icon: Package },
      { label: 'Categories', href: '/admin/categories', icon: Tag },
    ],
  },
  {
    section: 'CUSTOMERS',
    items: [
      { label: 'All Customers', href: '/admin/customers', icon: Users },
    ],
  },
  {
    section: 'MEDIA',
    items: [
      { label: 'Media Library', href: '/admin/media', icon: ImageIcon },
    ],
  },
  {
    section: 'SETTINGS',
    items: [
      { label: 'Business Info', href: '/admin/settings', icon: Building2 },
      { label: 'Opening Hours', href: '/admin/settings/hours', icon: Clock },
      { label: 'Shop Status', href: '/admin/settings/status', icon: PowerOff },
    ],
  },
]

// ----------------------------------------------------------
// Stylized "C" Ornamental Crest Brand Mark (Reference Recreated)
// ----------------------------------------------------------

function BrandCrestLogo({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 select-none"
      aria-label="Chamanlal Raskadam Crest"
      role="img"
    >
      <defs>
        {/* Dark warm chocolate/espresso gradient */}
        <linearGradient id="crestDarkBg" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#2A1C14" />
          <stop offset="50%" stopColor="#1A100B" />
          <stop offset="100%" stopColor="#0F0906" />
        </linearGradient>

        {/* Outer antique gold outline gradient */}
        <linearGradient id="crestGoldOuter" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6AE6A" />
          <stop offset="30%" stopColor="#CA8E41" />
          <stop offset="70%" stopColor="#F7D196" />
          <stop offset="100%" stopColor="#9A6428" />
        </linearGradient>

        {/* Inner fine filigree gold stroke */}
        <linearGradient id="crestGoldInner" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#DCA158" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#F5D096" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#8A551E" stopOpacity="0.6" />
        </linearGradient>

        {/* Calligraphic lettermark 'C' gradient */}
        <linearGradient id="letterCGold" x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" stopColor="#FFF5DC" />
          <stop offset="25%" stopColor="#FAD898" />
          <stop offset="60%" stopColor="#E1A148" />
          <stop offset="90%" stopColor="#B97524" />
          <stop offset="100%" stopColor="#884E0E" />
        </linearGradient>

        {/* Drop shadow filter */}
        <filter id="crestShadow" x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.6" />
        </filter>
      </defs>

      <g filter="url(#crestShadow)">
        {/* Outer Baroque Scalloped Cartouche Outline */}
        <path
          d="M 50,4 C 56,4 63,6 68,11 C 71,9 75,9 78,12 C 81,15 81,19 79,22 C 84,27 86,34 86,40 C 91,44 94,47 94,50 C 94,53 91,56 86,60 C 86,66 84,73 79,78 C 81,81 81,85 78,88 C 75,91 71,91 68,89 C 63,94 56,96 50,96 C 44,96 37,94 32,89 C 29,91 25,91 22,88 C 19,85 19,81 21,78 C 16,73 14,66 14,60 C 9,56 6,53 6,50 C 6,47 9,44 14,40 C 14,34 16,27 21,22 C 19,19 19,15 22,12 C 25,9 29,9 32,11 C 37,6 44,4 50,4 Z"
          fill="url(#crestDarkBg)"
          stroke="url(#crestGoldOuter)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Inner Concentric Fine Filigree Border */}
        <path
          d="M 50,10 C 55,10 61,12 65,16 C 68,14 71,14 73,16 C 75,18 75,21 73,24 C 77,28 79,34 79,40 C 84,43 86,46 86,50 C 86,54 84,57 79,60 C 79,66 77,72 73,76 C 75,79 75,82 73,84 C 71,86 68,86 65,84 C 61,88 55,90 50,90 C 45,90 39,88 35,84 C 32,86 29,86 27,84 C 25,82 25,79 27,76 C 23,72 21,66 21,60 C 16,57 14,54 14,50 C 14,46 16,43 21,40 C 21,34 23,28 27,24 C 25,21 25,18 27,16 C 29,14 32,14 35,16 C 39,12 45,10 50,10 Z"
          fill="none"
          stroke="url(#crestGoldInner)"
          strokeWidth="1.2"
          opacity="0.85"
        />

        {/* Stylized Calligraphic Lettermark 'C' */}
        <path
          d="M 64.5,31.5 C 62.5,27.5 58,25 51.5,25 C 41,25 33.5,33.5 33.5,47.5 C 33.5,61.5 41.5,71.5 53.5,71.5 C 60.5,71.5 65.5,67.5 67.5,62.5 C 68.2,60.8 67.2,59.2 65.4,59.2 C 64.2,59.2 63.2,59.9 62.6,60.9 C 60.5,64.2 57.2,66.2 52.8,66.2 C 43.8,66.2 38.5,58.5 38.5,47.5 C 38.5,37.2 43.5,30.2 51.8,30.2 C 55.8,30.2 59.2,32.2 61.2,35.5 C 61.8,36.5 63,37 64,36.5 C 65.2,35.8 65.4,33.2 64.5,31.5 Z"
          fill="url(#letterCGold)"
        />

        {/* Flourish Top Loop & Swash Accent */}
        <circle cx="63.5" cy="30.5" r="2.2" fill="url(#letterCGold)" />
        <path
          d="M 47,27.5 C 53,23 61,22.5 67,26.5 C 69,28 67.5,30 65,29.5 C 60,28 53,28 47,27.5 Z"
          fill="url(#letterCGold)"
          opacity="0.85"
        />

        {/* Flourish Bottom Tail Accent */}
        <path
          d="M 54.5,69 C 61,71.5 68.5,69 71,65 C 71.8,63.5 70,63 68.5,64.2 C 65,67 59.5,68 54.5,69 Z"
          fill="url(#letterCGold)"
          opacity="0.85"
        />
      </g>
    </svg>
  )
}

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
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`admin-sidebar bg-[#160E08] text-white border-r border-[#2A1D15] select-none ${
          mobileOpen ? 'mobile-open' : ''
        }`}
      >
        {/* Header / Logo Section */}
        <div className="px-4 py-3.5 border-b border-[#251810]">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
            onClick={onClose}
          >
            <BrandCrestLogo size={38} />
            <div className="min-w-0 flex-1">
              <div className="font-display text-[0.9375rem] font-bold text-white tracking-tight leading-tight whitespace-nowrap group-hover:text-amber-100 transition-colors">
                Chamanlal Raskadam
              </div>
              <div className="text-[9.5px] font-bold text-[#E08736] tracking-[0.14em] uppercase mt-0.5">
                MANAGEMENT PORTAL
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation Sections */}
        <nav
          className="flex-1 overflow-y-auto px-3 py-2.5 space-y-3 scrollbar-thin scrollbar-thumb-amber-950/40"
          aria-label="Admin navigation"
        >
          {navSections.map((section) => (
            <div key={section.section} className="space-y-0.5">
              {/* Clean Section Label — Reference-Inspired Gold/Tan Typography */}
              <div className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#B89B7B] px-2.5 mb-1">
                {section.section}
              </div>

              {/* Navigation Items */}
              <ul className="space-y-1" role="list">
                {section.items.map((item) => {
                  const active = isActive(item.href)
                  const Icon = item.icon
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg transition-all duration-150 group ${
                          active
                            ? 'bg-gradient-to-r from-[#DF5914] via-[#E8681B] to-[#D94F0D] text-white font-semibold shadow-[0_3px_12px_rgba(222,89,20,0.35)] ring-1 ring-white/15'
                            : 'text-[#DCD4CB] hover:bg-[#231812] hover:text-white font-medium'
                        }`}
                      >
                        {/* Icon Frame Box */}
                        <div
                          className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                            active
                              ? 'bg-white/20 text-white shadow-2xs'
                              : 'bg-[#221711] border border-[#2F1F17] text-[#C2B7AC] group-hover:text-white group-hover:bg-[#2C1D15] group-hover:border-[#3E291C]'
                          }`}
                        >
                          <Icon size={14.5} strokeWidth={active ? 2.2 : 1.8} />
                        </div>

                        {/* Item Label */}
                        <span className="flex-1 text-[13px] tracking-wide">
                          {item.label}
                        </span>

                        {/* Active Right Chevron */}
                        {active && (
                          <ChevronRight
                            size={14}
                            strokeWidth={2.5}
                            className="text-white/90 shrink-0"
                          />
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Session / Account Area */}
        <div className="p-3 border-t border-[#251810] bg-[#120B06]/80 space-y-1.5">
          {/* Admin User Capsule Card */}
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#221812] border border-[#33241B] shadow-2xs">
            {/* Shield Icon Badge */}
            <div className="w-7.5 h-7.5 rounded-full bg-[#3D2513] border border-[#B36824]/60 flex items-center justify-center text-[#E58A2B] shrink-0 shadow-2xs">
              <Shield size={14.5} strokeWidth={2.2} />
            </div>

            {/* Session Info */}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white tracking-wide truncate">
                Admin Session
              </div>
              <div className="text-[10.5px] font-medium text-[#E58A2B] tracking-wide truncate">
                Store Administrator
              </div>
            </div>
          </div>

          {/* Sign Out Button */}
          <button
            type="button"
            className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C8BCB0] hover:text-red-300 hover:bg-red-950/30 transition-colors cursor-pointer group"
            onClick={async () => {
              const { createClient } = await import('@/lib/supabase/client')
              const supabase = createClient()
              await supabase.auth.signOut()
              window.location.href = '/login'
            }}
          >
            <LogOut
              size={14}
              className="text-[#9E8E81] group-hover:text-red-300 transition-colors shrink-0"
            />
            <span className="text-[12.5px] font-medium tracking-wide">Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
