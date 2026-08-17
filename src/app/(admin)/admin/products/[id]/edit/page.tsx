'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Save, Upload } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import type { Category, Product } from '@/types'
import {
  getAdminCategories,
  getAdminProductById,
  updateProductAction,
  uploadProductImageAction,
} from '@/lib/supabase/admin-actions'

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { toast } = useToast()

  const [categories, setCategories] = useState<Category[]>([])
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [category_id, setCategoryId] = useState('')
  const [priceOnRequest, setPriceOnRequest] = useState(false)
  const [price, setPrice] = useState<string>('')
  const [unit, setUnit] = useState('kg')
  const [description, setDescription] = useState('')
  const [is_available, setIsAvailable] = useState(true)
  const [is_featured, setIsFeatured] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      const [cats, product] = await Promise.all([
        getAdminCategories(),
        getAdminProductById(id),
      ])
      setCategories(cats)

      if (product) {
        setName(product.name)
        setSlug(product.slug)
        setCategoryId(product.category_id || '')
        if (product.price === null || product.price === undefined) {
          setPriceOnRequest(true)
          setPrice('')
        } else {
          setPriceOnRequest(false)
          setPrice(String(product.price))
        }
        setUnit(product.unit || 'kg')
        setDescription(product.description || '')
        setIsAvailable(product.is_available)
        setIsFeatured(product.is_featured)
        const primaryImg = product.primary_image || product.images?.[0]
        setImageUrl(primaryImg?.url || '')
      }
      setIsLoading(false)
    }
    loadData()
  }, [id])

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    const res = await uploadProductImageAction(formData)
    if (res.success && res.url) {
      setImageUrl(res.url)
      toast({
        title: 'Image Uploaded',
        description: 'New product photo uploaded successfully.',
        type: 'success',
      })
    } else {
      toast({
        title: 'Upload Notice',
        description: res.error || 'Using local image preview.',
        type: 'info',
      })
      setImageUrl(URL.createObjectURL(file))
    }
    setIsUploading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast({ title: 'Validation Error', description: 'Product name is required.', type: 'error' })
      return
    }
    if (!slug.trim()) {
      toast({ title: 'Validation Error', description: 'Product slug is required.', type: 'error' })
      return
    }

    setIsSubmitting(true)
    const finalPrice = priceOnRequest || price === '' ? null : Number(price)

    const res = await updateProductAction(id, {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || null,
      category_id: category_id || null,
      price: finalPrice,
      unit: unit.trim() || 'piece',
      is_available,
      is_featured,
      image_url: imageUrl.trim() || null,
    })

    if (res.success) {
      toast({
        title: 'Product Updated',
        description: `"${name}" updated successfully.`,
        type: 'success',
      })
      router.push('/admin/products')
      router.refresh()
    } else {
      toast({
        title: 'Update Failed',
        description: res.error || 'Could not update product.',
        type: 'error',
      })
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="p-8 text-center text-warm-500">
        Loading product details…
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/products"
          className="p-2 hover:bg-cream-100 rounded-md transition-colors text-warm-600"
          aria-label="Back to products"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-display text-warm-900 mb-1">Edit Product</h1>
          <p className="text-warm-500 text-sm">Update pricing, description, and status for &ldquo;{name}&rdquo;.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-bold text-warm-900 border-b border-border pb-2">
            General Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label" htmlFor="product-name">Product Name *</label>
              <input
                id="product-name"
                type="text"
                required
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label" htmlFor="product-slug">URL Slug *</label>
              <input
                id="product-slug"
                type="text"
                required
                className="form-input font-mono text-sm"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
              <p className="form-hint">Public URL: /product/{slug}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label" htmlFor="product-category">Category</label>
              <select
                id="product-category"
                className="form-input bg-white"
                value={category_id}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="product-unit">Unit of Measure *</label>
              <select
                id="product-unit"
                className="form-input bg-white"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="500g">500g</option>
                <option value="250g">250g</option>
                <option value="piece">piece</option>
                <option value="box">box</option>
                <option value="plate">plate</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="product-description">Description</label>
            <textarea
              id="product-description"
              rows={3}
              className="form-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        {/* Pricing */}
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-bold text-warm-900 border-b border-border pb-2">
            Pricing
          </h2>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                id="price-on-request"
                type="checkbox"
                checked={priceOnRequest}
                onChange={(e) => setPriceOnRequest(e.target.checked)}
                className="w-4 h-4 text-brand rounded border-border"
              />
              <label htmlFor="price-on-request" className="text-sm font-medium text-warm-800 cursor-pointer">
                Price on Request (Leave price unset for seasonal/market rate sweets)
              </label>
            </div>

            {!priceOnRequest && (
              <div className="max-w-xs">
                <label className="form-label" htmlFor="product-price">Price (₹ INR) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-400 font-semibold">₹</span>
                  <input
                    id="product-price"
                    type="number"
                    min="0"
                    step="1"
                    className="form-input pl-8"
                    placeholder="250"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Photo */}
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-bold text-warm-900 border-b border-border pb-2">
            Product Photo
          </h2>

          <div className="space-y-4">
            <div>
              <label className="form-label">Upload New Photo to Supabase Storage</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                disabled={isUploading}
                className="block w-full text-sm text-warm-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brand/10 file:text-brand hover:file:bg-brand/20 cursor-pointer"
              />
              {isUploading && <p className="text-xs text-brand mt-1 animate-pulse">Uploading...</p>}
            </div>

            <div>
              <label className="form-label" htmlFor="product-image-url">Image URL</label>
              <input
                id="product-image-url"
                type="text"
                className="form-input font-mono text-xs"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            {imageUrl && (
              <div className="mt-4">
                <p className="text-xs text-warm-500 mb-2 font-medium">Current Image:</p>
                <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-border bg-cream-100">
                  <Image src={imageUrl} alt="Preview" fill className="object-cover" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-bold text-warm-900 border-b border-border pb-2">
            Availability & Featured
          </h2>

          <div className="flex flex-col sm:flex-row gap-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={is_available}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="w-5 h-5 text-brand rounded border-border"
              />
              <span className="text-sm font-medium text-warm-800">Available for Ordering</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={is_featured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-5 h-5 text-brand rounded border-border"
              />
              <span className="text-sm font-medium text-warm-800">Featured on Homepage</span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-4">
          <Link href="/admin/products" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary min-w-[140px]">
            <Save size={16} />
            {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
