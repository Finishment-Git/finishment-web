-- Dealer login / contact email on profile (canonical copy of auth.users.email at signup)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email TEXT;

CREATE INDEX IF NOT EXISTS idx_profiles_email_lower ON profiles (lower(email));

-- Backfill from Supabase Auth for existing profiles
UPDATE profiles AS p
SET email = u.email
FROM auth.users AS u
WHERE p.id = u.id
  AND u.email IS NOT NULL
  AND (p.email IS NULL OR btrim(p.email) = '');