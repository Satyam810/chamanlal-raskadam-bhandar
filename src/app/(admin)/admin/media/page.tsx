'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Upload, Image as ImageIcon, Copy, Check } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { uploadProductImageAction } from '@/lib/supabase/admin-actions'

const DEFAULT_MEDIA = [
  { name: 'Raskadam', url: '/images/sweets/raskadam.jpg' },
  { name: 'Khoya Barfi', url: '/images/sweets/khoya-barfi.jpg' },
  { name: 'Motichoor Ladoo', url: '/images/sweets/ladoo.jpg' },
  { name: 'Gulab Jamun', url: '/images/sweets/gulab-jamun.jpg' },
  { name: 'Kaju Katli', url: '/images/sweets/barfi.jpg' },
  { name: 'Desi Ghee Jalebi', url: '/images/sweets/jalebi.jpg' },
  { name: 'Shop Interior', url: '/images/shop/interior.jpg' },
]

export default function AdminMediaPage() {
  const { toast } = useToast()
  const [mediaList, setMediaList] = useState<{ name: string; url: string }[]>(DEFAULT_MEDIA)
  const [isUploading, setIsUploading] = useState(false)
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    const res = await uploadProductImageAction(formData)
    if (res.success && res.url) {
      setMediaList((prev) => [{ name: file.name, url: res.url! }, ...prev])
      toast({
        title: 'Upload Successful',
        description: `"${file.name}" uploaded to Supabase Storage.`,
        type: 'success',
      })
    } else {
      toast({
        title: 'Upload Failed',
        description: res.error || 'Could not upload file.',
        type: 'error',
      })
    }

    setIsUploading(false)
  }

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url)
    setCopiedUrl(url)
    toast({
      title: 'Copied!',
      description: 'Image URL copied to clipboard.',
      type: 'success',
    })
    setTimeout(() => setCopiedUrl(null), 2000)
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display text-warm-900 mb-1">Media Library</h1>
          <p className="text-warm-500 text-sm">
            Manage product images and assets in Supabase Storage.
          </p>
        </div>

        <label className="btn btn-primary shadow-sm cursor-pointer whitespace-nowrap self-start sm:self-auto">
          <Upload size={16} />
          {isUploading ? 'Uploading…' : 'Upload Image'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={isUploading}
            className="hidden"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
        {mediaList.map((item, idx) => (
          <div
            key={idx}
            className="card group overflow-hidden border border-border bg-white flex flex-col"
          >
            <div className="relative aspect-square bg-cream-100 overflow-hidden">
              <Image
                src={item.url}
                alt={item.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-3 flex items-center justify-between gap-2 border-t border-border bg-white">
              <span className="text-xs font-medium text-warm-800 truncate" title={item.name}>
                {item.name}
              </span>
              <button
                onClick={() => handleCopyUrl(item.url)}
                className="p-1.5 text-warm-400 hover:text-brand rounded hover:bg-cream-100 transition-colors shrink-0"
                title="Copy URL"
              >
                {copiedUrl === item.url ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
