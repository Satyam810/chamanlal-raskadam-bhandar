'use client'

import { useState, useEffect } from 'react'
import { Plus, Edit, X, Save, CheckCircle2, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { Category } from '@/types'
import {
  getAdminCategories,
  createCategoryAction,
  updateCategoryAction,
  toggleCategoryActiveAction,
} from '@/lib/supabase/admin-actions'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [sortOrder, setSortOrder] = useState<number>(0)
  const [isActive, setIsActive] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  async function loadData() {
    setIsLoading(true)
    const cats = await getAdminCategories()
    setCategories(cats)
    setIsLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  function handleOpenAdd() {
    setEditingCategory(null)
    setName('')
    setSlug('')
    setDescription('')
    setSortOrder(categories.length + 1)
    setIsActive(true)
    setModalOpen(true)
  }

  function handleOpenEdit(cat: Category) {
    setEditingCategory(cat)
    setName(cat.name)
    setSlug(cat.slug)
    setDescription(cat.description || '')
    setSortOrder(cat.sort_order)
    setIsActive(cat.is_active)
    setModalOpen(true)
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setName(val)
    if (!editingCategory) {
      const generated = val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
      setSlug(generated)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !slug.trim()) {
      toast({ title: 'Validation Error', description: 'Name and slug are required.', type: 'error' })
      return
    }

    setIsSubmitting(true)

    if (editingCategory) {
      const res = await updateCategoryAction(editingCategory.id, {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || null,
        sort_order: sortOrder,
        is_active: isActive,
      })

      if (res.success) {
        toast({ title: 'Category Updated', description: `"${name}" updated successfully.`, type: 'success' })
        setModalOpen(false)
        loadData()
      } else {
        toast({ title: 'Update Failed', description: res.error || 'Could not update category.', type: 'error' })
      }
    } else {
      const res = await createCategoryAction({
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || null,
        sort_order: sortOrder,
        is_active: isActive,
      })

      if (res.success) {
        toast({ title: 'Category Created', description: `"${name}" created successfully.`, type: 'success' })
        setModalOpen(false)
        loadData()
      } else {
        toast({ title: 'Creation Failed', description: res.error || 'Could not create category.', type: 'error' })
      }
    }

    setIsSubmitting(false)
  }

  async function handleToggleActive(cat: Category) {
    const nextState = !cat.is_active
    setCategories((prev) =>
      prev.map((c) => (c.id === cat.id ? { ...c, is_active: nextState } : c))
    )

    const res = await toggleCategoryActiveAction(cat.id, nextState)
    if (res.success) {
      toast({
        title: 'Status Updated',
        description: `Category ${nextState ? 'activated' : 'deactivated'}.`,
        type: 'success',
      })
    } else {
      toast({ title: 'Update Failed', description: res.error || 'Failed to toggle status.', type: 'error' })
      loadData()
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display text-warm-900 mb-1">Categories</h1>
          <p className="text-warm-500 text-sm">Organize your menu into logical groups.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="btn btn-primary shadow-sm whitespace-nowrap self-start sm:self-auto"
        >
          <Plus size={16} />
          Add Category
        </button>
      </div>

      <div className="card">
        <div className="table-wrapper rounded-none border-0">
          <table>
            <thead>
              <tr>
                <th className="w-16 text-center">Order</th>
                <th>Category Name</th>
                <th>URL Slug</th>
                <th className="text-center">Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length > 0 ? (
                categories.map((category) => (
                  <tr key={category.id}>
                    <td className="text-center font-mono text-xs text-warm-500 font-bold">
                      {category.sort_order}
                    </td>
                    <td className="font-medium text-warm-900">
                      <div>{category.name}</div>
                      {category.description && (
                        <div className="text-xs text-warm-500 line-clamp-1 mt-0.5">
                          {category.description}
                        </div>
                      )}
                    </td>
                    <td className="text-warm-500 font-mono text-xs">
                      {category.slug}
                    </td>
                    <td className="text-center">
                      <button
                        onClick={() => handleToggleActive(category)}
                        className="inline-flex items-center gap-1 cursor-pointer transition-opacity hover:opacity-80"
                        title="Click to toggle status"
                      >
                        {category.is_active ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="neutral">Inactive</Badge>
                        )}
                      </button>
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(category)}
                          className="p-1.5 text-warm-500 hover:text-brand hover:bg-saffron-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-warm-500">
                    {isLoading ? 'Loading categories…' : 'No categories found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Add / Edit Category */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-border bg-cream-50">
              <h3 className="font-bold text-warm-900 text-lg">
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-warm-400 hover:text-warm-700 p-1"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="form-label" htmlFor="cat-name">Category Name *</label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Traditional Sweets"
                  value={name}
                  onChange={handleNameChange}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="cat-slug">URL Slug *</label>
                <input
                  id="cat-slug"
                  type="text"
                  required
                  className="form-input font-mono text-sm"
                  placeholder="traditional-sweets"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="cat-desc">Description</label>
                <textarea
                  id="cat-desc"
                  rows={2}
                  className="form-input"
                  placeholder="Brief description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label" htmlFor="cat-order">Sort Order</label>
                  <input
                    id="cat-order"
                    type="number"
                    min="0"
                    className="form-input"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                  />
                </div>

                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 text-brand rounded border-border"
                    />
                    <span className="text-sm font-medium text-warm-800">Is Active</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary"
                >
                  <Save size={16} />
                  {isSubmitting ? 'Saving…' : editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
