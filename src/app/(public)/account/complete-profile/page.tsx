import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCustomerProfile } from '@/lib/supabase/customer-actions'
import CompleteProfileForm from './CompleteProfileForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Complete Profile',
}

interface CompleteProfilePageProps {
  searchParams: Promise<{ redirect?: string }>
}

export default async function CompleteProfilePage({ searchParams }: CompleteProfilePageProps) {
  const { redirect: targetRedirect } = await searchParams
  const redirectUrl = targetRedirect || '/account'
  const { user, profile } = await getCustomerProfile()

  if (!user) {
    redirect(`/account/login?redirect=${encodeURIComponent('/account/complete-profile')}`)
  }

  // If user already has both full_name and phone completed, proceed directly to destination
  if (profile?.phone && profile?.full_name) {
    redirect(redirectUrl)
  }

  return (
    <div className="container-main section-padding min-h-[75vh] flex items-center justify-center">
      <CompleteProfileForm
        initialName={profile?.full_name || ''}
        initialPhone={profile?.phone || ''}
        email={user.email}
        redirect={redirectUrl}
      />
    </div>
  )
}