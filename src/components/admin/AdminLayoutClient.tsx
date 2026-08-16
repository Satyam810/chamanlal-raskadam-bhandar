'use client'

import { useState } from 'react'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminHeader from '@/components/admin/AdminHeader'
import { usePathname } from 'next/navigation'
import { ToastProvider } from '@/components/ui/Toast'

// ----------------------------------------------------------
// Route title map
// ----------------------------------------------------------

function getPageTitle(pathname: string): string {
  if (pathname === '/admin') return 'Dashboard'
  if (pathname === '/admin/orders') return 'All Orders'
  if (pathname.startsWith('/admin/orders/')) return 'Order Details'
  if (pathname === '/admin/products') return 'Products'
  if (pathname === '/admin/products/new') return 'Add Product'
  if (pathname.endsWith('/edit')) return 'Edit Product'
  if (pathname === '/admin/categories') return 'Categories'
  if (pathname === '/admin/media') return 'Media Library'
  if (pathname === '/admin/settings') return 'Business Information'
  if (pathname === '/admin/settings/hours') return 'Opening Hours'
  if (pathname === '/admin/settings/status') return 'Shop Status'
  if (pathname === '/admin/login') return 'Admin Login'
  return 'Admin'
}

// ----------------------------------------------------------
// AdminLayoutClient: handles mobile sidebar toggle
// ----------------------------------------------------------

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const title = getPageTitle(pathname)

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
          />
          <main>{children}</main>
        </ToastProvider>
      </div>
    </div>
  )
}

