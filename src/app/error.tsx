'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Home, RefreshCw } from 'lucide-react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log error to monitoring service in Phase 2
    console.error('Application error:', error)
  }, [error])

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-cream-50)',
        padding: '2rem',
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: '480px' }}>
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'hsl(0, 80%, 94%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
            fontSize: '2rem',
          }}
        >
          ⚠️
        </div>

        <div className="section-tag" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
          Something went wrong
        </div>

        <h1
          className="section-title"
          style={{ marginBottom: '1rem', fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}
        >
          We hit an unexpected error
        </h1>

        <p
          style={{
            color: 'var(--color-text-muted)',
            lineHeight: 1.7,
            marginBottom: '2.5rem',
            fontSize: '0.9375rem',
          }}
        >
          Something went wrong on our end. You can try refreshing the page, or head back to
          browse our sweets.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={reset} className="btn btn-primary">
            <RefreshCw size={16} />
            Try Again
          </button>
          <Link href="/" className="btn btn-secondary">
            <Home size={16} />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
