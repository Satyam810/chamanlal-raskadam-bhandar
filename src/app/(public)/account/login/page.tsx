import { redirect } from 'next/navigation'
import { getSafeRedirectUrl } from '@/lib/auth-utils'

interface CustomerLoginPageProps {
  searchParams: Promise<{ redirect?: string; error?: string }>
}

export default async function CustomerLoginPage({ searchParams }: CustomerLoginPageProps) {
  const params = await searchParams
  const rawTarget = params.redirect || '/account'
  const safeTarget = getSafeRedirectUrl(rawTarget, 'customer')
  const errorQuery = params.error ? `&error=${encodeURIComponent(params.error)}` : ''

  redirect(`/login?redirect=${encodeURIComponent(safeTarget)}${errorQuery}`)
}
