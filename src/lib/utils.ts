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
