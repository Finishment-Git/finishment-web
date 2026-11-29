import { createServiceRoleClient } from '@/utils/supabase/server'

const GENERIC_LOGIN_ERROR = 'Invalid username or password'

export { GENERIC_LOGIN_ERROR }

function escapeIlikePattern(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_')
}

/**
 * Resolve a dealer login identifier to the Supabase Auth email address.
 * When the identifier contains '@', it is treated as an email and normalized.
 * Otherwise lookups run server-side only (service role); callers must not
 * surface whether a username exists.
 */
export async function resolveDealerLoginEmail(identifier: string): Promise<string | null> {
  const trimmed = identifier.trim()
  if (!trimmed) {
    return null
  }

  if (trimmed.includes('@')) {
    return trimmed.toLowerCase()
  }

  const admin = createServiceRoleClient()
  const lowered = trimmed.toLowerCase()

  // Legacy accounts may use the plain string as auth.users.email (no '@').
  const { data: exactAuthUsers } = await admin
    .schema('auth')
    .from('users')
    .select('email')
    .eq('email', lowered)
    .limit(2)

  if (exactAuthUsers?.length === 1 && exactAuthUsers[0].email) {
    return exactAuthUsers[0].email
  }

  const pattern = `${escapeIlikePattern(lowered)}@%`
  const { data: partialAuthUsers } = await admin
    .schema('auth')
    .from('users')
    .select('email')
    .ilike('email', pattern)
    .limit(2)

  if (partialAuthUsers?.length === 1 && partialAuthUsers[0].email) {
    return partialAuthUsers[0].email
  }

  // profiles.username / profiles.email may exist in production (see repo migrations).
  const { data: byUsername, error: usernameError } = await admin
    .from('profiles')
    .select('id')
    .ilike('username', lowered)
    .limit(2)

  if (!usernameError && byUsername?.length === 1) {
    const { data: userData, error: userError } = await admin.auth.admin.getUserById(byUsername[0].id)
    if (!userError && userData.user?.email) {
      return userData.user.email
    }
  }

  const { data: byProfileEmail, error: profileEmailError } = await admin
    .from('profiles')
    .select('id, email')
    .ilike('email', lowered)
    .limit(2)

  if (!profileEmailError && byProfileEmail?.length === 1) {
    const row = byProfileEmail[0]
    if (row.email?.includes('@')) {
      return row.email.toLowerCase()
    }
    const { data: userData, error: userError } = await admin.auth.admin.getUserById(row.id)
    if (!userError && userData.user?.email) {
      return userData.user.email
    }
  }

  return null
}