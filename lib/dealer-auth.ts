import { createHash } from 'crypto'
import type { User } from '@supabase/supabase-js'
import { createServiceRoleClient } from '@/utils/supabase/server'

const GENERIC_LOGIN_ERROR = 'Invalid username or password'

export { GENERIC_LOGIN_ERROR }

export type DealerLoginResolveStep =
  | 'identifier-email'
  | 'auth.users.email.exact'
  | 'auth.users.email.local-part'
  | 'profiles.username'
  | 'profiles.email'
  | 'profiles.full_name'
  | 'auth.users.synthetic-domain'
  | 'auth.admin.listUsers.email'
  | 'auth.admin.listUsers.local-part'
  | 'auth.admin.listUsers.user_metadata.full_name'
  | 'ambiguous'
  | 'none'

export type ResolveDealerLoginEmailResult = {
  email: string | null
  step: DealerLoginResolveStep
  serviceRoleAvailable: boolean
}

/** Per-user login fields only (not dealers.company_name — shared across a dealership). */
const PROFILE_LOGIN_COLUMNS = ['username', 'email', 'full_name'] as const

/**
 * Signup uses real emails only; legacy/manual auth users may use synthetic domains.
 * No env var — extend this list if production uses another suffix.
 */
const SYNTHETIC_DEALER_EMAIL_DOMAINS = [
  'dealers.local',
  'dealer.local',
  'dealers.finishment.local',
  'finishment.local',
] as const

type ProfileLoginColumn = (typeof PROFILE_LOGIN_COLUMNS)[number]

const STEP_BY_COLUMN: Record<ProfileLoginColumn, DealerLoginResolveStep> = {
  username: 'profiles.username',
  email: 'profiles.email',
  full_name: 'profiles.full_name',
}

function escapeIlikePattern(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_')
}

export function dealerLoginIdentifierDigest(identifier: string): string {
  const trimmed = identifier.trim()
  return createHash('sha256').update(trimmed).digest('hex').slice(0, 12)
}

function logResolve(message: string, identifier: string, extra?: Record<string, string | number>) {
  const base = {
    digest: dealerLoginIdentifierDigest(identifier),
    idLen: identifier.trim().length,
    ...extra,
  }
  console.info('[dealer-login] resolve', message, base)
}

function isMissingColumnError(message: string | undefined): boolean {
  if (!message) return false
  const lower = message.toLowerCase()
  return (
    lower.includes('does not exist') ||
    lower.includes('could not find') ||
    lower.includes('column') && lower.includes('schema cache')
  )
}

function getServiceRoleClient(): {
  client: ReturnType<typeof createServiceRoleClient> | null
  serviceRoleAvailable: boolean
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    console.error(
      '[dealer-login] SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL is not configured; username resolution cannot run server-side'
    )
    return { client: null, serviceRoleAvailable: false }
  }
  return { client: createServiceRoleClient(), serviceRoleAvailable: true }
}

async function getAuthEmailForProfileId(
  admin: ReturnType<typeof createServiceRoleClient>,
  profileId: string
): Promise<string | null> {
  const { data, error } = await admin.auth.admin.getUserById(profileId)
  if (error || !data.user?.email) {
    return null
  }
  return data.user.email
}

async function matchAuthUsersEmailExact(
  admin: ReturnType<typeof createServiceRoleClient>,
  pattern: string
): Promise<'ambiguous' | string | null> {
  const ilikePattern = escapeIlikePattern(pattern)
  const { data, error } = await admin
    .schema('auth')
    .from('users')
    .select('email')
    .ilike('email', ilikePattern)
    .limit(2)

  if (error) {
    console.error('[dealer-login] auth.users exact lookup unavailable', { code: error.code })
    return null
  }
  if (!data?.length) return null
  if (data.length > 1) return 'ambiguous'
  return data[0].email ?? null
}

async function matchSyntheticDealerEmail(
  admin: ReturnType<typeof createServiceRoleClient>,
  localPart: string
): Promise<string | null> {
  for (const domain of SYNTHETIC_DEALER_EMAIL_DOMAINS) {
    const candidate = normalizeEmail(`${localPart}@${domain}`)
    const exact = await matchAuthUsersEmailExact(admin, candidate)
    if (exact === 'ambiguous') {
      return null
    }
    if (exact) {
      return exact
    }
  }
  return null
}

async function matchAuthUsersEmailLocalPart(
  admin: ReturnType<typeof createServiceRoleClient>,
  localPart: string
): Promise<'ambiguous' | string | null> {
  const pattern = `${escapeIlikePattern(localPart)}@%`
  const { data, error } = await admin
    .schema('auth')
    .from('users')
    .select('email')
    .ilike('email', pattern)
    .limit(2)

  if (error) {
    console.error('[dealer-login] auth.users local-part lookup unavailable', { code: error.code })
    return null
  }
  if (!data?.length) return null
  if (data.length > 1) return 'ambiguous'
  return data[0].email ?? null
}

async function matchProfileColumn(
  admin: ReturnType<typeof createServiceRoleClient>,
  column: ProfileLoginColumn,
  pattern: string
): Promise<'ambiguous' | 'missing-column' | { profileId: string; profileEmail?: string } | null> {
  const ilikePattern = escapeIlikePattern(pattern)

  const { data, error } =
    column === 'email'
      ? await admin
          .from('profiles')
          .select('id, email')
          .ilike(column, ilikePattern)
          .limit(2)
      : await admin.from('profiles').select('id').ilike(column, ilikePattern).limit(2)

  if (error) {
    if (isMissingColumnError(error.message)) {
      return 'missing-column'
    }
    console.error('[dealer-login] profiles lookup error', {
      column,
      code: error.code,
    })
    return null
  }

  if (!data?.length) return null
  if (data.length > 1) return 'ambiguous'

  const row = data[0] as unknown as { id: string; email?: string | null }
  return {
    profileId: row.id,
    profileEmail: row.email ?? undefined,
  }
}

function emailFromProfileRow(
  column: ProfileLoginColumn,
  row: { profileId: string; profileEmail?: string }
): string | null {
  if (column === 'email' && row.profileEmail) {
    if (row.profileEmail.includes('@')) {
      return row.profileEmail.toLowerCase()
    }
  }
  return null
}

async function findAuthUserEmailPaginated(
  admin: ReturnType<typeof createServiceRoleClient>,
  test: (user: User, pattern: string) => boolean,
  pattern: string
): Promise<'ambiguous' | string | null> {
  const matches: string[] = []
  let page = 1
  const perPage = 200

  while (page <= 50) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage })
    if (error) {
      console.error('[dealer-login] auth.admin.listUsers failed', {
        page,
        message: error.message,
      })
      return null
    }

    const users = data.users ?? []
    for (const user of users) {
      if (user.email && test(user, pattern)) {
        matches.push(user.email)
      }
    }

    if (users.length < perPage) {
      break
    }
    page += 1
  }

  const unique = [...new Set(matches)]
  if (unique.length === 1) return unique[0]
  if (unique.length > 1) return 'ambiguous'
  return null
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/**
 * Resolve a dealer login identifier to the Supabase Auth email address.
 * profiles.id is always the same UUID as auth.users.id.
 */
export async function resolveDealerLoginEmail(
  identifier: string
): Promise<ResolveDealerLoginEmailResult> {
  const trimmed = identifier.trim()
  if (!trimmed) {
    logResolve('empty identifier', identifier, { step: 0 })
    return { email: null, step: 'none', serviceRoleAvailable: false }
  }

  if (trimmed.includes('@')) {
    const email = normalizeEmail(trimmed)
    logResolve('matched identifier-email', identifier, { step: 1 })
    return { email, step: 'identifier-email', serviceRoleAvailable: true }
  }

  const { client: admin, serviceRoleAvailable } = getServiceRoleClient()
  if (!admin) {
    logResolve('no service role', identifier, { step: 0 })
    return { email: null, step: 'none', serviceRoleAvailable: false }
  }

  const exactAuth = await matchAuthUsersEmailExact(admin, trimmed)
  if (exactAuth === 'ambiguous') {
    logResolve('ambiguous auth.users.email.exact', identifier, { step: 2 })
    return { email: null, step: 'ambiguous', serviceRoleAvailable }
  }
  if (exactAuth) {
    logResolve('matched auth.users.email.exact', identifier, { step: 2 })
    return { email: exactAuth, step: 'auth.users.email.exact', serviceRoleAvailable }
  }

  const localPartAuth = await matchAuthUsersEmailLocalPart(admin, trimmed)
  if (localPartAuth === 'ambiguous') {
    logResolve('ambiguous auth.users.email.local-part', identifier, { step: 3 })
    return { email: null, step: 'ambiguous', serviceRoleAvailable }
  }
  if (localPartAuth) {
    logResolve('matched auth.users.email.local-part', identifier, { step: 3 })
    return { email: localPartAuth, step: 'auth.users.email.local-part', serviceRoleAvailable }
  }

  const syntheticAuth = await matchSyntheticDealerEmail(admin, trimmed)
  if (syntheticAuth) {
    logResolve('matched auth.users.synthetic-domain', identifier, { step: 3 })
    return { email: syntheticAuth, step: 'auth.users.synthetic-domain', serviceRoleAvailable }
  }

  for (const column of PROFILE_LOGIN_COLUMNS) {
    const profileMatch = await matchProfileColumn(admin, column, trimmed)
    if (profileMatch === 'missing-column') {
      logResolve(`skip missing column profiles.${column}`, identifier, { step: 4 })
      continue
    }
    if (profileMatch === 'ambiguous') {
      logResolve(`ambiguous profiles.${column}`, identifier, { step: 4 })
      return { email: null, step: 'ambiguous', serviceRoleAvailable }
    }
    if (!profileMatch) {
      continue
    }

    const directEmail = emailFromProfileRow(column, profileMatch)
    if (directEmail) {
      logResolve(`matched ${STEP_BY_COLUMN[column]}`, identifier, { step: 4 })
      return { email: directEmail, step: STEP_BY_COLUMN[column], serviceRoleAvailable }
    }

    const authEmail = await getAuthEmailForProfileId(admin, profileMatch.profileId)
    if (authEmail) {
      logResolve(`matched ${STEP_BY_COLUMN[column]} via profiles.id`, identifier, { step: 4 })
      return { email: authEmail, step: STEP_BY_COLUMN[column], serviceRoleAvailable }
    }
  }

  const listExact = await findAuthUserEmailPaginated(
    admin,
    (user, pattern) => user.email !== undefined && user.email.toLowerCase() === pattern.toLowerCase(),
    trimmed
  )
  if (listExact === 'ambiguous') {
    logResolve('ambiguous auth.admin.listUsers.email', identifier, { step: 5 })
    return { email: null, step: 'ambiguous', serviceRoleAvailable }
  }
  if (listExact) {
    logResolve('matched auth.admin.listUsers.email', identifier, { step: 5 })
    return { email: listExact, step: 'auth.admin.listUsers.email', serviceRoleAvailable }
  }

  const listLocal = await findAuthUserEmailPaginated(
    admin,
    (user, pattern) => {
      const email = user.email?.toLowerCase()
      if (!email || !email.includes('@')) return false
      const local = email.split('@')[0]
      return local === pattern.toLowerCase()
    },
    trimmed
  )
  if (listLocal === 'ambiguous') {
    logResolve('ambiguous auth.admin.listUsers.local-part', identifier, { step: 6 })
    return { email: null, step: 'ambiguous', serviceRoleAvailable }
  }
  if (listLocal) {
    logResolve('matched auth.admin.listUsers.local-part', identifier, { step: 6 })
    return { email: listLocal, step: 'auth.admin.listUsers.local-part', serviceRoleAvailable }
  }

  const listMetaName = await findAuthUserEmailPaginated(
    admin,
    (user, pattern) => {
      const meta = user.user_metadata as { full_name?: string } | undefined
      const fullName = meta?.full_name
      if (typeof fullName !== 'string') return false
      return fullName.trim().toLowerCase() === pattern.toLowerCase()
    },
    trimmed
  )
  if (listMetaName === 'ambiguous') {
    logResolve('ambiguous auth.admin.listUsers.user_metadata.full_name', identifier, { step: 7 })
    return { email: null, step: 'ambiguous', serviceRoleAvailable }
  }
  if (listMetaName) {
    logResolve('matched auth.admin.listUsers.user_metadata.full_name', identifier, { step: 7 })
    return {
      email: listMetaName,
      step: 'auth.admin.listUsers.user_metadata.full_name',
      serviceRoleAvailable,
    }
  }

  logResolve('no match', identifier, { step: 99 })
  return { email: null, step: 'none', serviceRoleAvailable }
}