'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Plus, Search, Edit, Archive, Filter } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { useToast } from '@/components/ui/Toast'
import type { Product, Category } from '@/types'
import {
  getAdminProducts,
  getAdminCategories,
  toggleProductAvailabilityAction,
  toggleProductFeaturedAction,
  archiveProductAction,
} from '@/lib/supabase/admin-actions'

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  async function loadData() {
    setIsLoading(true)
    const [pList, cList] = await Promise.all([
      getAdminProducts(),
      getAdminCategories(),
    ])
    setProducts(pList)
    setCategories(cList)
    setIsLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    const matchesCategory = categoryFilter === 'all' || product.category_id === categoryFilter
    return matchesSearch && matchesCategory && !product.is_archived
  })

  const handleToggleAvailability = async (id: string, current: boolean) => {
    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_available: !current } : p))
    )
    const res = await toggleProductAvailabilityAction(id, !current)
    if (res.success) {
      toast({
        title: 'Status Updated',
        description: `Product marked as ${!current ? 'available' : 'unavailable'}.`,
        type: 'success',
      })
    } else {
      toast({
        title: 'Update Failed',
        description: res.error || 'Could not update availability.',
        type: 'error',
      })
      loadData()
    }
  }

  const handleToggleFeatured = async (id: string, current: boolean) => {
    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_featured: !current } : p))
    )
    const res = await toggleProductFeaturedAction(id, !current)
    if (res.success) {
      toast({
        title: 'Status Updated',
        description: `Product ${!current ? 'added to' : 'removed from'} featured list.`,
        type: 'success',
      })
    } else {
      toast({
        title: 'Update Failed',
        description: res.error || 'Could not update featured status.',
        type: 'error',
      })
      loadData()
    }
  }

  const handleArchive = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to archive "${name}"? It will no longer appear on the public website.`)) {
      return
    }

    const res = await archiveProductAction(id)
    if (res.success) {
      setProducts((prev) => prev.filter((p) => p.id !== id))
      toast({
        title: 'Product Archived',
        description: `"${name}" has been archived.`,
        type: 'success',
      })
    } else {
      toast({
        title: 'Archive Failed',
        description: res.error || 'Could not archive product.',
        type: 'error',
      })
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display text-warm-900 mb-1">Products</h1>
          <p className="text-warm-500 text-sm">Manage your catalog, pricing, and availability.</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary shadow-sm whitespace-nowrap self-start sm:self-auto">
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      <div className="card mb-6">
        <div className="p-4 border-b border-border bg-cream-50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10 h-10 py-0"
            />
          </div>
          <div className="relative sm:w-48 shrink-0">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="form-input pl-9 h-10 py-0 appearance-none bg-white"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrapper rounded-none border-0 hidden md:block">
          <table>
            <thead>
              <tr>
                <th className="w-16">Image</th>
                <th>Name & Category</th>
                <th>Price</th>
                <th className="text-center">Available</th>
                <th className="text-center">Featured</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const category = categories.find((c) => c.id === product.category_id) || product.category
                  const primaryImage = product.primary_image || product.images?.find((i) => i.is_primary) || product.images?.[0]
                  
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="w-10 h-10 rounded-md bg-cream-100 overflow-hidden relative border border-border">
                          {primaryImage ? (
                            <Image src={primaryImage.url} alt={product.name} fill className="object-cover" sizes="40px" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-warm-300 text-xs">No img</div>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="font-medium text-warm-900">{product.name}</div>
                        <div className="text-xs text-warm-500 mt-0.5">{category?.name || 'Uncategorized'}</div>
                      </td>
                      <td>
                        <div className="font-medium text-warm-900">
                          {product.price !== null ? formatPrice(product.price) : 'Price on Request'}
                        </div>
                        <div className="text-xs text-warm-500 mt-0.5">per {product.unit}</div>
                      </td>
                      <td className="text-center">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={product.is_available} 
                            onChange={() => handleToggleAvailability(product.id, product.is_available)}
                          />
                          <div className="w-9 h-5 bg-warm-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500"></div>
                        </label>
                      </td>
                      <td className="text-center">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={product.is_featured} 
                            onChange={() => handleToggleFeatured(product.id, product.is_featured)}
                          />
                          <div className="w-9 h-5 bg-warm-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand"></div>
                        </label>
                      </td>
                      <td className="text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="p-1.5 text-warm-500 hover:text-brand hover:bg-saffron-50 rounded transition-colors inline-block"
                            title="Edit"
                          >
                            <Edit size={16} />
                          </Link>
                          <button
                            onClick={() => handleArchive(product.id, product.name)}
                            className="p-1.5 text-warm-500 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                            title="Archive"
                          >
                            <Archive size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-warm-500">
                    {isLoading ? 'Loading products…' : 'No products found matching your search.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Products List */}
        <div className="md:hidden flex flex-col divide-y divide-border">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const category = categories.find((c) => c.id === product.category_id) || product.category
              const primaryImage = product.primary_image || product.images?.find((i) => i.is_primary) || product.images?.[0]
              
              return (
                <div key={product.id} className="p-4 flex flex-col gap-3">
                  <div className="flex gap-3 items-start">
                    <div className="w-16 h-16 shrink-0 rounded-md bg-cream-100 overflow-hidden relative border border-border">
                      {primaryImage ? (
                        <Image src={primaryImage.url} alt={product.name} fill className="object-cover" sizes="64px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-warm-300 text-xs text-center p-1">No img</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-warm-900 text-[15px]">{product.name}</div>
                      <div className="text-xs text-warm-600 mb-1">{category?.name || 'Uncategorized'}</div>
                      <div className="font-medium text-brand text-sm">
                        {product.price !== null ? formatPrice(product.price) : 'Price on Request'} / {product.unit}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2 shrink-0">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="btn btn-ghost btn-sm btn-icon"
                        style={{ padding: '0.375rem', minWidth: '40px', minHeight: '40px' }}
                        title="Edit"
                      >
                        <Edit size={16} />
                      </Link>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center bg-cream-50 p-2.5 rounded-lg border border-border mt-1">
                    <div className="flex items-center gap-2">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={product.is_available} 
                          onChange={() => handleToggleAvailability(product.id, product.is_available)}
                        />
                        <div className="w-10 h-6 bg-warm-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                      </label>
                      <span className="text-xs font-medium text-warm-700">Available</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={product.is_featured} 
                          onChange={() => handleToggleFeatured(product.id, product.is_featured)}
                        />
                        <div className="w-10 h-6 bg-warm-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand"></div>
                      </label>
                      <span className="text-xs font-medium text-warm-700">Featured</span>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="p-8 text-center text-warm-500">
              {isLoading ? 'Loading products…' : 'No products found matching your search.'}
            </div>
          )}
        </div>
        
        <div className="p-4 border-t border-border bg-cream-50 text-xs text-warm-500 text-center">
          Showing {filteredProducts.length} products
        </div>
      </div>
    </div>
  )
}
