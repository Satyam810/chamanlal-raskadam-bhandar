import { NextRequest, NextResponse } from 'next/server'

/**
 * PATCH /api/admin/orders/[id]/status
 * Admin: Update order status.
 *
 * Phase 2: Requires staff/manager/owner authentication.
 * Audit log is generated server-side after status change.
 * Never trust client-submitted actor identity.
 *
 * Valid status transitions:
 * new → confirmed, cancelled
 * confirmed → preparing, cancelled
 * preparing → ready, cancelled
 * ready → completed
 * completed → (no transition)
 * cancelled → (no transition)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

  // Phase 2 implementation:
  // const supabase = await createClient()
  // const { data: { user } } = await supabase.auth.getUser()
  // if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  //
  // Verify role permits this action
  // Verify the status transition is valid for current order status
  //
  // Update order status:
  // const { data: order, error } = await supabase
  //   .from('orders')
  //   .update({
  //     status,
  //     cancelled_reason: status === 'cancelled' ? cancelled_reason : undefined,
  //     confirmed_at: status === 'confirmed' ? new Date().toISOString() : undefined,
  //     completed_at: status === 'completed' ? new Date().toISOString() : undefined,
  //   })
  //   .eq('id', id)
  //   .select()
  //   .single()
  //
  // Create audit log via adminClient (service role):
  // await adminClient.from('admin_activity_logs').insert({
  //   actor_id: user.id,   // from verified JWT, never from request body
  //   action: 'order.status_changed',
  //   entity_type: 'order',
  //   entity_id: id,
  //   old_value: { status: currentStatus },
  //   new_value: { status },
  //   metadata: { cancelled_reason },
  //   ip_address: request.headers.get('x-forwarded-for'),
  // })

  // Phase 1: Return mock success
  return NextResponse.json({
    data: {
      id,
      status,
      message: 'Order status updated (mock). Connect Supabase in Phase 2.',
    },
    error: null,
  })
}
