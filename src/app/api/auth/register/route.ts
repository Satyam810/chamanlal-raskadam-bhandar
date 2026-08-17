import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const { email, password, fullName, phone } = await request.json()

    if (!email || !password || password.length < 6) {
      return NextResponse.json(
        { error: 'Valid email and a password of at least 6 characters are required.' },
        { status: 400 }
      )
    }

    const supabase = createAdminClient()

    // Create user with email pre-confirmed so customers can immediately log in
    const { data, error } = await supabase.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName?.trim() || '',
        phone: phone?.trim() || '',
      },
    })

    if (error) {
      let friendly = error.message
      const raw = error.message.toLowerCase()
      if (raw.includes('already registered') || raw.includes('already exists') || raw.includes('unique constraint')) {
        friendly = 'An account with this email already exists. Please sign in.'
      }
      return NextResponse.json({ error: friendly }, { status: 400 })
    }

    return NextResponse.json({ success: true, user: data.user })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to complete registration.' },
      { status: 500 }
    )
  }
}
