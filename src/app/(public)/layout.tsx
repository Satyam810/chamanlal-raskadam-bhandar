import React from 'react'
import type { Metadata } from 'next'
import Navigation from '@/components/public/Navigation'
import Footer from '@/components/public/Footer'
import { ToastProvider } from '@/components/ui/Toast'
import { mockBusinessSettings } from '@/lib/mock-data'

export const metadata: Metadata = {
  title: {
    default: 'Chamanlal Raskadam Bhandar — Dalsingsarai',
    template: '%s | Chamanlal Raskadam Bhandar',
  },
  description:
    'Chamanlal Raskadam Bhandar — A legendary sweet shop in Dalsingsarai, Bihar. Famous for our signature fresh-daily Raskadam and traditional sweets crafted with care.',
}

interface PublicLayoutProps {
  children: React.ReactNode
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  // Phase 1: use mock data. Phase 2: replace with Supabase fetch.
  const businessSettings = mockBusinessSettings

  return (
    <ToastProvider>
      <Navigation />
      <main id="main-content">{children}</main>
      <Footer businessSettings={businessSettings} />
    </ToastProvider>
  )
}
