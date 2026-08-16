'use client'

import { useState } from 'react'
import { Plus, Edit, Trash2, GripVertical } from 'lucide-react'

import { mockCategories } from '@/lib/mock-data'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'

export default function AdminCategoriesPage() {
  const { toast } = useToast()
  
  const handleAction = (action: string) => {
    toast({
      title: 'Action Received',
      description: `${action} category (Demo Mode). Connect Supabase in Phase 2.`,
      type: 'info'
    })
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display text-warm-900 mb-1">Categories</h1>
          <p className="text-warm-500 text-sm">Organize your menu into logical groups.</p>
        </div>
        <button onClick={() => handleAction('Add')} className="btn btn-primary shadow-sm whitespace-nowrap self-start sm:self-auto">
          <Plus size={16} />
          Add Category
        </button>
      </div>

      <div className="card">
        <div className="p-4 border-b border-border bg-brand/5 text-sm text-brand-dark flex items-center gap-2">
          <strong>Tip:</strong> You can drag categories to reorder how they appear on the menu page. (Feature available in Phase 2)
        </div>

        <div className="table-wrapper rounded-none border-0">
          <table>
            <thead>
              <tr>
                <th className="w-12"></th>
                <th>Category Name</th>
                <th>URL Slug</th>
                <th className="text-center">Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockCategories.map((category, idx) => (
                <tr key={category.id} className="group">
                  <td className="text-center text-warm-300 group-hover:text-warm-500 cursor-grab">
                    <GripVertical size={18} />
                  </td>
                  <td className="font-medium text-warm-900">
                    {category.name}
                  </td>
                  <td className="text-warm-500 font-mono text-xs">
                    {category.slug}
                  </td>
                  <td className="text-center">
                    <Badge variant="success">Active</Badge>
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleAction('Edit')}
                        className="p-1.5 text-warm-500 hover:text-brand hover:bg-saffron-50 rounded transition-colors" 
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleAction('Delete')}
                        className="p-1.5 text-warm-500 hover:text-red-500 hover:bg-red-50 rounded transition-colors" 
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
