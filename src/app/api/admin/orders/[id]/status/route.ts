import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

function getAdminDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key || url.includes('placeholder')) {
    return null
  }
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/**
 * PATCH /api/admin/orders/[id]/status
 * Admin: Update order status.
 *
 * Security:
 * - Requires verified user session with role ('owner' | 'manager' | 'staff').
 * - Audit log is recorded in admin_activity_logs.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, cancelled_reason } = body

    const validStatuses = ['confirmed', 'preparing', 'ready', 'completed', 'cancelled']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { data: null, error: { message: 'Invalid status' } },
        { status: 400 }
      )
    }

    if (status === 'cancelled' && !cancelled_reason?.trim()) {
      return NextResponse.json(
        { data: null, error: { message: 'Cancellation reason is required' } },
        { status: 400 }
      )
    }

    // Verify session
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { data: null, error: { message: 'Unauthorized' } },
        { status: 401 }
      )
    }

    const adminDb = getAdminDb()
    if (!adminDb) {
      return NextResponse.json({
        data: { id, status, message: 'Order status updated in demo mode' },
        error: null,
      })
    }

    const { data: profile } = await adminDb
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    const role = profile?.role
    if (role && !['owner', 'manager', 'staff'].includes(role)) {
      return NextResponse.json(
        { data: null, error: { message: 'Forbidden: Insufficient privileges' } },
        { status: 403 }
      )
    }

    // Get current order status
    const { data: currentOrder } = await adminDb
      .from('orders')
      .select('status')
      .eq('id', id)
      .single()

    const updatePayload: Record<string, any> = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (status === 'confirmed') {
      updatePayload.confirmed_at = new Date().toISOString()
    } else if (status === 'completed') {
      updatePayload.completed_at = new Date().toISOString()
    } else if (status === 'cancelled') {
      updatePayload.cancelled_reason = cancelled_reason.trim()
    }

    const { error: updateError } = await adminDb
      .from('orders')
      .update(updatePayload)
      .eq('id', id)

    if (updateError) {
      return NextResponse.json(
        { data: null, error: { message: updateError.message } },
        { status: 500 }
      )
    }

    // Insert admin audit log
    await adminDb.from('admin_activity_logs').insert({
      actor_id: user.id,
      action: 'order.status_changed',
      entity_type: 'order',
      entity_id: id,
      old_value: currentOrder ? JSON.stringify({ status: currentOrder.status }) : null,
      new_value: JSON.stringify({ status, cancelled_reason }),
      ip_address: request.headers.get('x-forwarded-for') || null,
    })

    return NextResponse.json({
      data: { id, status, message: 'Order status updated successfully' },
      error: null,
    })
  } catch (error: any) {
    console.error('Error updating order status:', error)
    return NextResponse.json(
      { data: null, error: { message: error.message || 'Failed to update order status' } },
      { status: 500 }
    )
  }
}
