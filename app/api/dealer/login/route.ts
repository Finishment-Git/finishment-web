import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import {
  dealerLoginIdentifierDigest,
  GENERIC_LOGIN_ERROR,
  resolveDealerLoginEmail,
} from '@/lib/dealer-auth'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const identifier = typeof body.identifier === 'string' ? body.identifier : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!identifier.trim() || !password) {
      return NextResponse.json({ error: GENERIC_LOGIN_ERROR }, { status: 400 })
    }

    const resolved = await resolveDealerLoginEmail(identifier)
    const digest = dealerLoginIdentifierDigest(identifier)
    const idLen = identifier.trim().length

    if (!resolved.serviceRoleAvailable && !identifier.includes('@')) {
      console.error('[dealer-login] login rejected: service role unavailable for username', {
        digest,
        idLen,
      })
      return NextResponse.json({ error: GENERIC_LOGIN_ERROR }, { status: 500 })
    }

    const emailForSignIn =
      resolved.email ??
      (identifier.includes('@')
        ? identifier.trim().toLowerCase()
        : identifier.trim())

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailForSignIn,
      password,
    })

    if (error || !data.user) {
      console.info('[dealer-login] sign-in failed', {
        digest,
        idLen,
        resolveStep: resolved.step,
        hadResolvedEmail: Boolean(resolved.email),
      })
      return NextResponse.json({ error: GENERIC_LOGIN_ERROR }, { status: 401 })
    }

    console.info('[dealer-login] sign-in ok', {
      digest,
      idLen,
      resolveStep: resolved.step,
    })

    return NextResponse.json({ userId: data.user.id })
  } catch (err) {
    console.error('[dealer-login] unexpected error', {
      message: err instanceof Error ? err.message : 'unknown',
    })
    return NextResponse.json({ error: GENERIC_LOGIN_ERROR }, { status: 500 })
  }
}