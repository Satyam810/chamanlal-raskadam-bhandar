'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingBag, Menu, X } from 'lucide-react'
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
      className="flex flex-col items-center leading-none"
      aria-label="Chamanlal Raskadam Bhandar — Home"
    >
      <span
        className="font-display text-2xl md:text-3xl tracking-tight"
        style={{
          fontFamily: 'var(--font-display)',
          color: 'var(--color-warm-dark)',
        }}
      >
        Chamanlal
      </span>
      <span
        className="text-[0.6875rem] font-semibold uppercase mt-0.5"
        style={{
          color: 'var(--color-brand)',
          letterSpacing: '0.12em',
        }}
      >
        Raskadam Bhandar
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
      className="btn btn-ghost btn-icon relative flex items-center justify-center"
      style={{ color: 'var(--color-warm-700)', minWidth: '44px', minHeight: '44px' }}
    >
      <ShoppingBag size={22} strokeWidth={1.75} />
      {displayCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute flex items-center justify-center text-white font-semibold"
          style={{
            top: '2px',
            right: '2px',
            minWidth: '18px',
            height: '18px',
            fontSize: '0.6875rem',
            lineHeight: 1,
            backgroundColor: 'var(--color-brand)',
            borderRadius: 'var(--radius-full)',
            padding: '0 4px',
            boxShadow: '0 0 0 2px white',
          }}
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

        {/* Drawer cart CTA */}
        <div
          className="px-4 py-5 shrink-0"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <Link href="/cart" onClick={onClose} className="btn btn-primary w-full gap-2">
            <ShoppingBag size={18} strokeWidth={2} />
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
    setScrolled(window.scrollY > 8)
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
      {/* Skip to main content – screen reader / keyboard accessibility */}
      <a
        href="#main-content"
        className="skip-link"
        style={{
          position: 'absolute',
          left: '1rem',
          top: '1rem',
          zIndex: 9999,
          padding: '0.75rem 1.5rem',
          backgroundColor: 'var(--color-brand)',
          color: 'white',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600,
          transform: 'translateY(-150%)',
          transition: 'transform var(--transition-fast)',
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
          <div className="flex items-center gap-1">
            <CartButton />

            {/* Hamburger – mobile only */}
            <button
              className="btn btn-ghost btn-icon md:hidden flex items-center justify-center"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              style={{ color: 'var(--color-warm-700)', minWidth: '44px', minHeight: '44px' }}
            >
              <Menu size={24} strokeWidth={1.75} />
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
