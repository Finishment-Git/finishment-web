import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { GENERIC_LOGIN_ERROR, resolveDealerLoginEmail } from '@/lib/dealer-auth'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const identifier = typeof body.identifier === 'string' ? body.identifier : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!identifier.trim() || !password) {
      return NextResponse.json({ error: GENERIC_LOGIN_ERROR }, { status: 400 })
    }

    const loginEmail = await resolveDealerLoginEmail(identifier)
    const emailForSignIn =
      loginEmail ??
      (identifier.includes('@') ? identifier.trim().toLowerCase() : identifier.trim())

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailForSignIn,
      password,
    })

    if (error || !data.user) {
      return NextResponse.json({ error: GENERIC_LOGIN_ERROR }, { status: 401 })
    }

    return NextResponse.json({ userId: data.user.id })
  } catch {
    return NextResponse.json({ error: GENERIC_LOGIN_ERROR }, { status: 500 })
  }
}