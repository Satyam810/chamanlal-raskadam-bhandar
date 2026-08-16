import Link from 'next/link'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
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
        {/* Ornamental number */}
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(6rem, 15vw, 10rem)',
            lineHeight: 1,
            color: 'var(--color-saffron-100)',
            userSelect: 'none',
            marginBottom: '1rem',
          }}
        >
          404
        </div>

        <div className="section-tag" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
          Page Not Found
        </div>

        <h1
          className="section-title"
          style={{ marginBottom: '1rem', fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}
        >
          This page seems to have wandered off
        </h1>

        <p
          style={{
            color: 'var(--color-text-muted)',
            lineHeight: 1.7,
            marginBottom: '2.5rem',
            fontSize: '0.9375rem',
          }}
        >
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
          Head back to our sweet collection.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-primary">
            <Home size={16} />
            Back to Home
          </Link>
          <Link href="/menu" className="btn btn-secondary">
            <ArrowLeft size={16} />
            Browse Sweets
          </Link>
        </div>
      </div>
    </div>
  )
}
