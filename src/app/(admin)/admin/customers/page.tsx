import { Users } from 'lucide-react'
import { getAdminCustomersList } from '@/lib/supabase/admin-actions'
import CustomersClient from './CustomersClient'

export const dynamic = 'force-dynamic'

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomersList()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-warm-900 font-bold">Customer Directory</h1>
          <p className="text-warm-500 text-sm mt-0.5">
            Manage customer accounts, view lifetime order records, and control access permissions.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-surface px-3 py-1.5 rounded-lg border border-border text-xs font-semibold text-warm-700 shadow-xs self-start sm:self-auto">
          <Users size={16} className="text-brand" />
          <span>Total Registered: {customers.length}</span>
        </div>
      </div>

      {/* Interactive Table Component */}
      <CustomersClient initialCustomers={customers} />
    </div>
  )
}
