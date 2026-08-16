import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem } from '@/types'

interface CartState {
  items: CartItem[]
  // Actions
  addItem: (item: CartItem) => void
  removeItem: (product_id: string) => void
  updateQuantity: (product_id: string, quantity: number) => void
  clearCart: () => void
  // Computed (derived)
  getTotal: () => number
  getItemCount: () => number
  getItem: (product_id: string) => CartItem | undefined
  hasUnavailablePrices: () => boolean
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (newItem: CartItem) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.product_id === newItem.product_id
          )

          if (existingIndex >= 0) {
            // Update quantity of existing item
            const updated = [...state.items]
            updated[existingIndex] = {
              ...updated[existingIndex]!,
              quantity: updated[existingIndex]!.quantity + newItem.quantity,
            }
            return { items: updated }
          }

          return { items: [...state.items, newItem] }
        })
      },

      removeItem: (product_id: string) => {
        set((state) => ({
          items: state.items.filter((item) => item.product_id !== product_id),
        }))
      },

      updateQuantity: (product_id: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(product_id)
          return
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.product_id === product_id ? { ...item, quantity } : item
          ),
        }))
      },

      clearCart: () => set({ items: [] }),

      getTotal: () => {
        return get().items.reduce((total, item) => {
          if (item.unit_price === null) return total
          return total + item.unit_price * item.quantity
        }, 0)
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0)
      },

      getItem: (product_id: string) => {
        return get().items.find((item) => item.product_id === product_id)
      },

      hasUnavailablePrices: () => {
        return get().items.some((item) => item.unit_price === null)
      },
    }),
    {
      name: 'crb-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
