import { redirect } from 'next/navigation'
import { getSafeRedirectUrl } from '@/lib/auth-utils'

interface AdminLoginPageProps {
  searchParams: Promise<{ redirect?: string; error?: string }>
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const params = await searchParams
  const rawTarget = params.redirect || '/admin'
  const safeTarget = getSafeRedirectUrl(rawTarget, 'owner')
  const errorQuery = params.error ? `&error=${encodeURIComponent(params.error)}` : ''

  redirect(`/login?redirect=${encodeURIComponent(safeTarget)}${errorQuery}`)
}
