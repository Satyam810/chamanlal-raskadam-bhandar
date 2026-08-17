'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RotateCcw } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { useToast } from '@/components/ui/Toast'
import type { OrderItem } from '@/types'

interface ReorderButtonProps {
  orderId: string
  items?: OrderItem[]
}

export default function ReorderButton({ orderId, items }: ReorderButtonProps) {
  const router = useRouter()
  const { addItem } = useCartStore()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const handleReorder = async () => {
    if (!items || items.length === 0) return
    setIsLoading(true)

    try {
      // Fetch live products to ensure we use CURRENT prices and availability
      const res = await fetch('/api/products')
      if (!res.ok) throw new Error('Failed to retrieve current product catalog')
      const { data: liveProducts } = await res.json()

      let addedCount = 0
      let unavailableCount = 0

      for (const item of items) {
        const live = (liveProducts || []).find(
          (p: any) =>
            p.id === item.product_id ||
            p.name.toLowerCase() === item.product_name.toLowerCase()
        )

        if (live && live.is_available && !live.is_archived && live.price !== null) {
          addItem({
            product_id: live.id,
            product_name: live.name,
            unit_price: live.price, // STRICTLY USE CURRENT LIVE PRICE
            quantity: item.quantity,
            unit: live.unit,
            slug: live.slug,
            image_url: live.primary_image?.url || live.images?.[0]?.url || null,
          })
          addedCount++
        } else {
          unavailableCount++
        }
      }

      if (addedCount > 0) {
        toast({
          title: 'Items Added to Cart',
          description: `${addedCount} sweet${addedCount === 1 ? '' : 's'} added at today's prices.${
            unavailableCount > 0 ? ` (${unavailableCount} unavailable items skipped)` : ''
          }`,
          type: 'success',
        })
        router.push('/cart')
      } else {
        toast({
          title: 'Items Currently Unavailable',
          description: 'The sweets from this order are currently out of stock.',
          type: 'error',
        })
      }
    } catch (err: any) {
      toast({
        title: 'Reorder Failed',
        description: err.message || 'Could not reorder items.',
        type: 'error',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleReorder}
      disabled={isLoading}
      className="btn btn-primary btn-md gap-2 shadow-brand"
    >
      <RotateCcw size={16} className={isLoading ? 'animate-spin' : ''} />
      <span>{isLoading ? 'Checking Live Prices...' : 'Reorder Items'}</span>
    </button>
  )
}
