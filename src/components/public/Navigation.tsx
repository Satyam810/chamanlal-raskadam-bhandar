'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingBag, Menu, X, User } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { cn } from '@/lib/utils'

// ── Nav link definitions ──────────────────────────────────────────────────────
interface NavItem {
  label: string
  href: string
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Menu', href: '/menu' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

// ── Logo ──────────────────────────────────────────────────────────────────────
function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="flex flex-col items-center leading-none group transition-transform duration-200 hover:scale-[1.02]"
      aria-label="Chamanlal Raskadam Bhandar — Since 1960"
    >
      <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-warm-900 leading-none">
        Chamanlal
      </span>
      <div className="flex items-center gap-1.5 mt-1">
        <span className="h-px w-2 sm:w-3 bg-brand/60" />
        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-brand leading-none">
          RASKADAM BHANDAR
        </span>
        <span className="h-px w-2 sm:w-3 bg-brand/60" />
      </div>
      <span className="text-[9px] font-semibold tracking-widest text-warm-400 uppercase mt-0.5 leading-none">
        SINCE 1960
      </span>
    </Link>
  )
}

// ── Cart Button ───────────────────────────────────────────────────────────────
function CartButton({ onClick }: { onClick?: () => void }) {
  const itemCount = useCartStore((s) => s.getItemCount())
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const displayCount = mounted ? itemCount : 0

  return (
    <Link
      href="/cart"
      onClick={onClick}
      aria-label={
        displayCount > 0
          ? `Shopping cart — ${displayCount} item${displayCount === 1 ? '' : 's'}`
          : 'Shopping cart — empty'
      }
      className="relative flex items-center justify-center w-11 h-11 rounded-2xl text-warm-700 hover:text-brand hover:bg-saffron-50/90 transition-all duration-300 group"
    >
      <ShoppingBag size={21} strokeWidth={1.75} className="group-hover:scale-110 group-hover:text-brand transition-all duration-300" />
      {displayCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 flex items-center justify-center text-white font-bold text-[10px] min-w-[18px] h-[18px] bg-brand rounded-full px-1 shadow-xs ring-2 ring-white"
        >
          {displayCount > 99 ? '99+' : displayCount}
        </span>
      )}
    </Link>
  )
}

// ── Desktop Nav Links ─────────────────────────────────────────────────────────
function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
      {NAV_ITEMS.map((item) => {
        const isActive =
          item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn('nav-link', isActive && 'nav-link-active')}
            aria-current={isActive ? 'page' : undefined}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

// ── Mobile Drawer ─────────────────────────────────────────────────────────────
interface MobileDrawerProps {
  isOpen: boolean
  onClose: () => void
  pathname: string
}

function MobileDrawer({ isOpen, onClose, pathname }: MobileDrawerProps) {
  // Lock body scroll while drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <div
      aria-hidden={!isOpen}
      style={{
        visibility: isOpen ? 'visible' : 'hidden',
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 md:hidden"
        style={{
          backgroundColor: 'hsl(20 40% 8% / 0.5)',
          backdropFilter: 'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
          zIndex: 40,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity var(--transition-base)',
        }}
      />

      {/* Drawer panel */}
      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className="fixed top-0 right-0 h-full md:hidden flex flex-col"
        style={{
          width: 'min(300px, 85vw)',
          backgroundColor: 'var(--color-surface)',
          boxShadow: 'var(--shadow-xl)',
          zIndex: 50,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform var(--transition-slow)',
        }}
      >
        {/* Drawer header */}
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <Logo onClick={onClose} />
          <button
            onClick={onClose}
            aria-label="Close navigation menu"
            className="btn btn-ghost btn-icon flex items-center justify-center"
            style={{ color: 'var(--color-warm-600)', minWidth: '44px', minHeight: '44px' }}
          >
            <X size={24} strokeWidth={1.75} />
          </button>
        </div>

        {/* Drawer nav links */}
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col px-4 py-6 gap-1 flex-1 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? 'page' : undefined}
                className="flex items-center px-4 py-3 font-medium transition-all"
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '1rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--color-brand)' : 'var(--color-warm-700)',
                  backgroundColor: isActive ? 'var(--color-saffron-50)' : 'transparent',
                  borderRadius: 'var(--radius-md)',
                  borderLeft: isActive
                    ? '3px solid var(--color-brand)'
                    : '3px solid transparent',
                }}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Drawer cart & account CTAs */}
        <div
          className="px-4 py-4 shrink-0 space-y-2"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <Link href="/account" onClick={onClose} className="btn btn-secondary w-full gap-2 text-sm">
            <User size={16} strokeWidth={2} />
            My Account & Orders
          </Link>
          <Link href="/cart" onClick={onClose} className="btn btn-primary w-full gap-2 text-sm shadow-brand">
            <ShoppingBag size={16} strokeWidth={2} />
            View Cart
          </Link>
        </div>
      </div>
    </div>
  )
}

// ── Main Navigation Component ─────────────────────────────────────────────────
export default function Navigation() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  // Detect scroll for sticky header styling
  const handleScroll = useCallback(() => {
    const isScrolled = window.scrollY > 20
    setScrolled(isScrolled)
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // Close drawer on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && drawerOpen) setDrawerOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [drawerOpen])

  return (
    <>
      {/* ── Accessibility: Skip to main content link ── */}
      <a
        href="#main-content"
        className="skip-link sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-brand focus:font-semibold focus:rounded-md focus:shadow-lg"
        style={{
          backgroundColor: 'var(--color-surface)',
          color: 'var(--color-brand)',
          border: '2px solid var(--color-brand)',
          zIndex: 9999,
        }}
      >
        Skip to main content
      </a>
      <style>{`
        .skip-link:focus-visible {
          transform: translateY(0) !important;
          outline: 4px solid var(--color-saffron-200);
        }
      `}</style>

      {/* ── Sticky header ── */}
      <header
        role="banner"
        className="fixed top-0 left-0 right-0 z-30"
        style={{
          height: 'clamp(64px, 8vw, 72px)',
          backgroundColor: scrolled
            ? 'hsl(38 50% 98% / 0.92)'
            : 'var(--color-cream-50)',
          backdropFilter: scrolled ? 'blur(16px) saturate(1.6)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(16px) saturate(1.6)' : 'none',
          borderBottom: scrolled
            ? '1px solid var(--color-cream-200)'
            : '1px solid transparent',
          boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
          transition: [
            'background-color var(--transition-base)',
            'box-shadow var(--transition-base)',
            'border-color var(--transition-base)',
          ].join(', '),
        }}
      >
        <div className="container-main h-full flex items-center justify-between gap-4">
          {/* Logo */}
          <Logo />

          {/* Desktop nav — hidden on mobile */}
          <DesktopNav pathname={pathname} />

          {/* Right-side actions */}
          <div className="flex items-center gap-1.5">
            <Link
              href="/account"
              aria-label="My Account"
              className={cn(
                'relative hidden sm:flex items-center justify-center w-11 h-11 rounded-2xl text-warm-700 hover:text-brand hover:bg-saffron-50/90 transition-all duration-300 group',
                pathname.startsWith('/account') && 'text-brand bg-saffron-50'
              )}
            >
              <User size={20} strokeWidth={1.75} className="group-hover:scale-110 group-hover:text-brand transition-all duration-300" />
            </Link>

            <CartButton />

            {/* Hamburger – mobile only */}
            <button
              className="md:hidden flex items-center justify-center w-11 h-11 rounded-2xl text-warm-700 hover:text-brand hover:bg-saffron-50/90 transition-all duration-300 group"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
            >
              <Menu size={22} strokeWidth={1.75} className="group-hover:scale-110 group-hover:text-brand transition-all duration-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Push page content below fixed header */}
      <div aria-hidden="true" style={{ height: 'clamp(64px, 8vw, 72px)' }} />

      {/* Mobile slide-in drawer */}
      <MobileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        pathname={pathname}
      />
    </>
  )
}
