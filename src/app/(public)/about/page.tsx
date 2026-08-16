import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

export const metadata: Metadata = {
  title: 'About Us — 60+ Years of Heritage | Chamanlal Raskadam Bhandar',
  description:
    'Discover the legacy of Chamanlal Raskadam Bhandar. For over 60 years, we have been crafting traditional Indian sweets in Dalsingsarai, Bihar.',
}

export default function AboutPage() {
  return (
    <main className="page-enter" id="main-content">
      {/* Hero Section */}
      <section
        className="relative section-padding"
        style={{
          backgroundColor: 'var(--color-cream-100)',
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <div className="container-main relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <div>
            <div
              className="mb-4"
              style={{
                fontSize: '0.8125rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--color-brand)',
              }}
            >
              Our Story
            </div>
            <h1
              className="leading-tight tracking-tight mb-6"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                color: 'var(--color-warm-dark)',
              }}
            >
              Over 60 Years of{' '}
              <span style={{ color: 'var(--color-brand)' }}>Sweet Tradition</span>
            </h1>
            <p
              style={{
                fontSize: 'clamp(1.125rem, 1.5vw, 1.25rem)',
                color: 'var(--color-text-muted)',
                lineHeight: 1.7,
                maxWidth: '42ch',
                marginBottom: '2rem',
              }}
            >
              A legacy of taste rooted in Dalsingsarai, Bihar. We have been a part of your celebrations and daily joys for more than six decades.
            </p>
          </div>
        </div>
        
        {/* Subtle decorative background element */}
        <div
          className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 pointer-events-none hidden lg:block"
          style={{
            background: 'linear-gradient(to right, transparent, var(--color-brand))',
            maskImage: 'linear-gradient(to bottom, transparent, black, transparent)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent, black, transparent)',
          }}
        />
      </section>

      {/* Content Section */}
      <section className="section-padding bg-white">
        <div className="container-main">
          <div className="max-w-3xl mx-auto space-y-12">
            
            <div className="space-y-6 text-[1.0625rem] leading-relaxed text-warm-700 max-w-prose animate-slide-up delay-100">
              <h2 className="text-[clamp(2rem,4vw,2.5rem)] font-display text-warm-900 mb-8 leading-tight">
                A Part of Dalsingsarai's Legacy
              </h2>
              <p>
                Located on the bustling Dalsingsarai-Samastipur Road, Chamanlal Raskadam Bhandar is more than just a sweet shop — it is an enduring part of the local community. For over 60 years, generations of families have walked through our doors, making our sweets a staple for festivals, weddings, and everyday moments of joy.
              </p>
              <p>
                Our philosophy is simple: respect the traditional methods, use quality ingredients, and serve our customers with warmth. Every morning begins with the same dedication to craft that defined our earliest days.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-16 animate-slide-up delay-200">
              <div className="card p-8 bg-white card-hover group">
                <div className="w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand mb-6 group-hover:scale-110 group-hover:bg-brand group-hover:text-white transition-all duration-300">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="text-2xl font-display text-warm-900 mb-4">The Signature Raskadam</h3>
                <p className="text-warm-700 leading-relaxed text-[0.9375rem]">
                  We are best known for our signature Raskadam. Prepared fresh daily, it embodies the perfect balance of texture and sweetness that our customers have loved for decades.
                </p>
              </div>
              
              <div className="card p-8 bg-white card-hover group">
                <div className="w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand mb-6 group-hover:scale-110 group-hover:bg-brand group-hover:text-white transition-all duration-300">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="text-2xl font-display text-warm-900 mb-4">Fresh Daily</h3>
                <p className="text-warm-700 leading-relaxed text-[0.9375rem]">
                  We believe in freshness above all. Our sweets are prepared fresh every single day, ensuring you receive the highest quality and taste with every order.
                </p>
              </div>
            </div>

            <div className="text-center pt-8 border-t border-border">
              <h3 className="text-2xl font-display text-warm-900 mb-6">
                Taste the Tradition
              </h3>
              <p className="text-warm-600 mb-8 max-w-lg mx-auto">
                Explore our full selection of traditional sweets, ready to be enjoyed or gifted to loved ones.
              </p>
              <Link href="/menu" className="btn btn-primary btn-lg inline-flex items-center gap-2">
                Browse Our Menu <ArrowRight size={18} />
              </Link>
            </div>

          </div>
        </div>
      </section>
    </main>
  )
}
