import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges class names with Tailwind deduplication.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a price number to Indian Rupee display string.
 */
export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined) return 'Price on request'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

/**
 * Format a date string to a readable Indian date format.
 */
export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateString))
}

/**
 * Format a date string to time.
 */
export function formatTime(dateString: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(dateString))
}

/**
 * Format a date string to date + time.
 */
export function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(dateString))
}

/**
 * Generate a URL-friendly slug from a string.
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Truncate a string to a given length with ellipsis.
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length).trimEnd() + '…'
}

/**
 * Get the day name for a day_of_week integer.
 */
export function getDayName(dayOfWeek: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return days[dayOfWeek] ?? 'Unknown'
}

/**
 * Map order status to a human-readable label.
 */
export function getOrderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    new: 'New',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready: 'Ready for Pickup',
    completed: 'Completed',
    cancelled: 'Cancelled',
  }
  return labels[status] ?? status
}

/**
 * Get color class for order status badge.
 */
export function getOrderStatusColor(status: string): string {
  const colors: Record<string, string> = {
    new: 'status-new',
    confirmed: 'status-confirmed',
    preparing: 'status-preparing',
    ready: 'status-ready',
    completed: 'status-completed',
    cancelled: 'status-cancelled',
  }
  return colors[status] ?? 'status-new'
}

/**
 * Map shop status to human-readable label.
 */
export function getShopStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    open: 'Open',
    closed: 'Closed',
    temporarily_closed: 'Temporarily Closed',
  }
  return labels[status] ?? status
}

/**
 * Check if a given time is within business hours.
 */
export function isWithinBusinessHours(
  openTime: string,
  closeTime: string,
  now = new Date()
): boolean {
  const [openHour, openMin] = openTime.split(':').map(Number)
  const [closeHour, closeMin] = closeTime.split(':').map(Number)
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const openMinutes = (openHour ?? 0) * 60 + (openMin ?? 0)
  const closeMinutes = (closeHour ?? 0) * 60 + (closeMin ?? 0)
  return currentMinutes >= openMinutes && currentMinutes < closeMinutes
}

/**
 * Format a phone number for WhatsApp link.
 */
export function getWhatsAppUrl(phone: string, message?: string): string {
  const cleaned = phone.replace(/\D/g, '')
  const indiaNumber = cleaned.startsWith('91') ? cleaned : `91${cleaned}`
  const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${indiaNumber}${encodedMessage}`
}

/**
 * Derives the exact start and end ISO strings corresponding to
 * 00:00:00.000 IST to 23:59:59.999 IST for the current business day (UTC+05:30).
 */
export function getISTDayRange(referenceDate: Date = new Date()): { startISO: string; endISO: string } {
  const utcMillis = referenceDate.getTime()
  const istOffsetMillis = (5 * 60 + 30) * 60 * 1000
  const istTime = new Date(utcMillis + istOffsetMillis)

  const istYear = istTime.getUTCFullYear()
  const istMonth = istTime.getUTCMonth()
  const istDate = istTime.getUTCDate()

  const startOfISTDay = new Date(Date.UTC(istYear, istMonth, istDate, 0, 0, 0, 0) - istOffsetMillis)
  const endOfISTDay = new Date(Date.UTC(istYear, istMonth, istDate, 23, 59, 59, 999) - istOffsetMillis)

  return {
    startISO: startOfISTDay.toISOString(),
    endISO: endOfISTDay.toISOString(),
  }
}

export type OrderDatePeriod = 'all' | 'today' | 'yesterday' | 'this_week' | 'this_month' | 'custom'

/**
 * Calculates start and end ISO timestamps for IST-aligned date filter periods.
 */
export function getISTDateRange(
  period: OrderDatePeriod,
  customStart?: string,
  customEnd?: string
): { startISO?: string; endISO?: string } {
  const istOffsetMillis = (5 * 60 + 30) * 60 * 1000
  const now = new Date()
  const istNow = new Date(now.getTime() + istOffsetMillis)

  const istYear = istNow.getUTCFullYear()
  const istMonth = istNow.getUTCMonth()
  const istDate = istNow.getUTCDate()
  const istDay = istNow.getUTCDay() // 0=Sun, 1=Mon, ..., 6=Sat

  if (period === 'all') {
    return { startISO: undefined, endISO: undefined }
  }

  if (period === 'today') {
    const start = new Date(Date.UTC(istYear, istMonth, istDate, 0, 0, 0, 0) - istOffsetMillis)
    const end = new Date(Date.UTC(istYear, istMonth, istDate, 23, 59, 59, 999) - istOffsetMillis)
    return { startISO: start.toISOString(), endISO: end.toISOString() }
  }

  if (period === 'yesterday') {
    const start = new Date(Date.UTC(istYear, istMonth, istDate - 1, 0, 0, 0, 0) - istOffsetMillis)
    const end = new Date(Date.UTC(istYear, istMonth, istDate - 1, 23, 59, 59, 999) - istOffsetMillis)
    return { startISO: start.toISOString(), endISO: end.toISOString() }
  }

  if (period === 'this_week') {
    // Monday as start of week (if Sun (0), diff is -6; else 1 - istDay)
    const diffToMonday = istDay === 0 ? -6 : 1 - istDay
    const start = new Date(Date.UTC(istYear, istMonth, istDate + diffToMonday, 0, 0, 0, 0) - istOffsetMillis)
    const end = new Date(Date.UTC(istYear, istMonth, istDate + diffToMonday + 6, 23, 59, 59, 999) - istOffsetMillis)
    return { startISO: start.toISOString(), endISO: end.toISOString() }
  }

  if (period === 'this_month') {
    const start = new Date(Date.UTC(istYear, istMonth, 1, 0, 0, 0, 0) - istOffsetMillis)
    const end = new Date(Date.UTC(istYear, istMonth + 1, 0, 23, 59, 59, 999) - istOffsetMillis)
    return { startISO: start.toISOString(), endISO: end.toISOString() }
  }

  if (period === 'custom' && customStart) {
    const [sY, sM, sD] = customStart.split('-').map(Number)
    const start = new Date(Date.UTC(sY, sM - 1, sD, 0, 0, 0, 0) - istOffsetMillis)
    let end: Date
    if (customEnd) {
      const [eY, eM, eD] = customEnd.split('-').map(Number)
      end = new Date(Date.UTC(eY, eM - 1, eD, 23, 59, 59, 999) - istOffsetMillis)
    } else {
      end = new Date(Date.UTC(sY, sM - 1, sD, 23, 59, 59, 999) - istOffsetMillis)
    }
    return { startISO: start.toISOString(), endISO: end.toISOString() }
  }

  return { startISO: undefined, endISO: undefined }
}

let sharedAudioCtx: AudioContext | null = null

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
  if (!AudioContextClass) return null
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    try {
      sharedAudioCtx = new AudioContextClass()
    } catch {
      return null
    }
  }
  return sharedAudioCtx
}

/**
 * Returns current audio state: 'running', 'suspended', or 'uninitialized'
 */
export function getAudioState(): AudioContextState | 'uninitialized' | 'unsupported' {
  if (typeof window === 'undefined') return 'unsupported'
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
  if (!AudioContextClass) return 'unsupported'
  if (!sharedAudioCtx) return 'uninitialized'
  return sharedAudioCtx.state
}

/**
 * Manually unlocks AudioContext and plays a short gentle test chime
 */
export async function unlockAudioAndPlayTestChime(): Promise<boolean> {
  const ctx = getAudioContext()
  if (!ctx) return false
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    playOrderNotificationSound()
    return ctx.state === 'running'
  } catch (err) {
    console.debug('Audio unlock error:', err)
    return false
  }
}

/**
 * Initializes and unlocks the AudioContext upon legitimate user interaction
 * (click, pointerdown, touchstart, keydown) within the Admin application.
 */
export function enableAudioOnUserInteraction(onUnlocked?: () => void) {
  if (typeof window === 'undefined') return
  const unlock = () => {
    const ctx = getAudioContext()
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (onUnlocked) onUnlocked()
      }).catch(() => {})
    } else if (ctx && ctx.state === 'running') {
      if (onUnlocked) onUnlocked()
    }
  }
  const events = ['pointerdown', 'click', 'keydown', 'touchstart']
  events.forEach((evt) => {
    window.addEventListener(evt, unlock, { once: false, passive: true })
  })
}

/**
 * Plays a gentle, pleasant dual-tone bell chime on incoming orders using the Web Audio API.
 * Uses Sine wave D5 (587.33Hz) -> A5 (880Hz) with smooth exponential decay.
 */
export function playOrderNotificationSound() {
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const playChime = () => {
      try {
        const now = ctx.currentTime

        // First bell tone (D5 ~ 587.33Hz)
        const osc1 = ctx.createOscillator()
        const gain1 = ctx.createGain()
        osc1.type = 'sine'
        osc1.frequency.setValueAtTime(587.33, now)
        gain1.gain.setValueAtTime(0, now)
        gain1.gain.linearRampToValueAtTime(0.25, now + 0.03)
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5)
        osc1.connect(gain1)
        gain1.connect(ctx.destination)
        osc1.start(now)
        osc1.stop(now + 0.5)

        // Second chime harmonic (A5 ~ 880Hz)
        const osc2 = ctx.createOscillator()
        const gain2 = ctx.createGain()
        osc2.type = 'sine'
        osc2.frequency.setValueAtTime(880, now + 0.08)
        gain2.gain.setValueAtTime(0, now + 0.08)
        gain2.gain.linearRampToValueAtTime(0.3, now + 0.12)
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.8)
        osc2.connect(gain2)
        gain2.connect(ctx.destination)
        osc2.start(now + 0.08)
        osc2.stop(now + 0.8)
      } catch (err) {
        console.debug('Chime playback error:', err)
      }
    }

    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        playChime()
      }).catch(() => {})
    } else {
      playChime()
    }
  } catch (err) {
    console.debug('Notification audio playback skipped:', err)
  }
}
