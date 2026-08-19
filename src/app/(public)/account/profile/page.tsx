import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, User, ShieldCheck } from 'lucide-react'
import { getCustomerProfile } from '@/lib/supabase/customer-actions'
import ProfileForm from './ProfileForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My Profile',
}

export default async function CustomerProfilePage() {
  const { user, profile } = await getCustomerProfile()

  if (!user) {
    redirect('/account/login?redirect=/account/profile')
  }

  return (
    <div className="container-main section-padding page-enter max-w-3xl">
      {/* Breadcrumb / Back */}
      <div className="mb-6">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-warm-600 hover:text-brand transition-colors"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      <div className="bg-surface rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="p-6 sm:p-8 border-b border-border bg-cream-50/50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-saffron-100 rounded-full flex items-center justify-center text-brand shrink-0">
              <User size={24} />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl text-warm-900 font-bold">
                Profile & Saved Details
              </h1>
              <p className="text-warm-500 text-xs sm:text-sm">
                Manage your name, phone number, and delivery address
              </p>
            </div>
          </div>
        </div>

        <ProfileForm initialProfile={profile} email={user.email} />
      </div>
    </div>
  )
}
