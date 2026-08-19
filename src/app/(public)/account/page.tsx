import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCustomerProfile, getCustomerOrders } from '@/lib/supabase/customer-actions'
import AccountDashboardClient from './AccountDashboardClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My Account',
}

export default async function CustomerAccountPage() {
  const { user, profile } = await getCustomerProfile()

  if (!user) {
    redirect('/account/login')
  }

  const orders = await getCustomerOrders()

  return (
    <main className="page-enter bg-cream-50/50 min-h-[calc(100vh-72px)]" id="main-content">
      <AccountDashboardClient
        user={user}
        profile={profile}
        orders={orders}
      />
    </main>
  )
}
