import { Metadata } from 'next'
import { MapPin, Phone, MessageCircle, Clock, ChevronRight } from 'lucide-react'
import { getBusinessSettings, getBusinessHours } from '@/lib/supabase/queries'
import { getWhatsAppUrl, getDayName } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Contact Us | Chamanlal Raskadam Bhandar',
  description: 'Find our location in Dalsingsarai, Bihar, or get in touch with us to place an order.',
}

export default async function ContactPage() {
  const [businessSettings, businessHours] = await Promise.all([
    getBusinessSettings(),
    getBusinessHours(),
  ])

  const address = businessSettings.address
  const mapsUrl = businessSettings.google_maps_url
  const phone = businessSettings.mobile
  const whatsapp = businessSettings.whatsapp

  return (
    <main className="page-enter" id="main-content">
      <section className="section-padding bg-cream-50 min-h-[50vh] flex flex-col justify-center">
        <div className="container-main">
          <div className="max-w-4xl mx-auto">
            <h1 className="section-title mb-6">Get in Touch</h1>
            <p className="text-warm-600 text-lg mb-12 max-w-2xl">
              Whether you want to place a large order, have a question about our sweets, or just want to drop by our shop in Dalsingsarai, we'd love to hear from you.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              
              {/* Contact Information */}
              <div className="space-y-8">
                <div className="card bg-white p-8 space-y-8">
                  
                  {/* Address */}
                  <div className="flex gap-4">
                    <div className="w-10 h-10 shrink-0 bg-brand/10 text-brand rounded-full flex items-center justify-center mt-1">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-warm-900 mb-2">Our Location</h3>
                      <p className="text-warm-700 leading-relaxed mb-3">
                        {address || 'Dalsingsarai-Samastipur Road, Dalsingsarai, Bihar'}
                      </p>
                      {mapsUrl && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark transition-colors"
                        >
                          Open in Google Maps <ChevronRight size={14} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex gap-4">
                    <div className="w-10 h-10 shrink-0 bg-brand/10 text-brand rounded-full flex items-center justify-center mt-1">
                      <Phone size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-warm-900 mb-2">Call Us</h3>
                      {phone ? (
                        <a href={`tel:${phone}`} className="text-warm-700 hover:text-brand transition-colors block">
                          +91 {phone}
                        </a>
                      ) : (
                        <p className="text-warm-500 italic text-sm">Phone number coming soon</p>
                      )}
                    </div>
                  </div>

                  {/* WhatsApp */}
                  <div className="flex gap-4">
                    <div className="w-10 h-10 shrink-0 bg-[#25D366]/10 text-[#25D366] rounded-full flex items-center justify-center mt-1">
                      <MessageCircle size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-warm-900 mb-2">WhatsApp</h3>
                      {whatsapp ? (
                        <a
                          href={getWhatsAppUrl(whatsapp, 'Hello! I have an inquiry.')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-warm-700 hover:text-[#25D366] transition-colors block"
                        >
                          Message on WhatsApp
                        </a>
                      ) : (
                        <p className="text-warm-500 italic text-sm">WhatsApp coming soon</p>
                      )}
                    </div>
                  </div>

                </div>
              </div>

              {/* Opening Hours */}
              <div className="card bg-white p-8 animate-slide-up delay-200">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 shrink-0 bg-brand/10 text-brand rounded-full flex items-center justify-center">
                    <Clock size={20} />
                  </div>
                  <h2 className="text-2xl font-display text-warm-900">Opening Hours</h2>
                </div>
                
                <ul className="space-y-4">
                  {businessHours.map((hour) => {
                    const isToday = new Date().getDay() === hour.day_of_week
                    return (
                      <li
                        key={hour.id}
                        className={`flex justify-between items-center py-2 border-b border-border last:border-0 ${
                          isToday ? 'text-brand font-semibold' : 'text-warm-700'
                        }`}
                      >
                        <span>{getDayName(hour.day_of_week)}</span>
                        <span>
                          {hour.is_open && hour.open_time && hour.close_time
                            ? `${hour.open_time} - ${hour.close_time}`
                            : 'Closed'}
                        </span>
                      </li>
                    )
                  })}
                </ul>

                {businessSettings.shop_status !== 'open' && (
                  <div className="mt-8 p-4 bg-orange-50 rounded-lg border border-brand/30 text-sm leading-relaxed">
                    <span className="text-brand font-semibold block mb-1">Store Notice:</span>
                    <span className="text-warm-800">{businessSettings.closure_message || 'We are currently not accepting new orders.'}</span>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

