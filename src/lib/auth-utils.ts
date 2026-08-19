/**
 * Sanitizes untrusted redirect/next parameters and strictly enforces role boundaries.
 * 
 * Rules:
 * 1. Prohibits absolute URLs (e.g. "https://attacker.com")
 * 2. Prohibits protocol-relative URLs (e.g. "//attacker.com")
 * 3. Prohibits backslash escapes (e.g. "/\attacker.com")
 * 4. Prohibits scheme injection (e.g. "javascript:", "data:")
 * 5. Privileged roles (owner/manager/staff) -> Allowed target admin path if requested, otherwise default to /admin
 * 6. Customers -> NEVER allowed to redirect to /admin/* (forced to /account or valid public route like /checkout)
 */
export function getSafeRedirectUrl(
  rawTarget: string | null | undefined,
  role?: string | null
): string {
  const isPrivileged = role === 'owner' || role === 'manager' || role === 'staff'
  const defaultFallback = isPrivileged ? '/admin' : '/account'


  if (!rawTarget || typeof rawTarget !== 'string') {
    return defaultFallback
  }


  const trimmed = rawTarget.trim()


  // Must strictly start with a single '/' and not '//', '/\', or contain a colon (protocol/scheme)
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.includes(':')
  ) {
    return defaultFallback
  }


  // Parse path component to ensure validity
  let pathname = trimmed
  try {
    const parsed = new URL(trimmed, 'http://localhost')
    pathname = parsed.pathname
  } catch {
    return defaultFallback
  }


  const isAdminDestination = pathname.startsWith('/admin')


  // Privileged Staff / Owner logic
  if (isPrivileged) {
    // If the staff user specifically asked for an admin route (e.g. /admin/orders), let them through
    return isAdminDestination ? trimmed : '/admin'
  }


  // Customer logic — STRICTLY PROHIBIT /admin destinations
  if (isAdminDestination) {
    return '/account'
  }


  return trimmed
}
