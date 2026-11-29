## Resolved

### pg SSL mode security warning (2026-11-28)

**Symptom:** running on localhost:3000, `pg` logged: "SECURITY WARNING: The SSL modes 'prefer', 'require', and 'verify-ca' are treated as aliases for 'verify-full'…"

**Cause:** `DATABASE_URL` ended in `?sslmode=require`. `pg` v8 silently treats `require` as `verify-full`. In `pg` v9, `require` will switch to the weaker libpq meaning (encrypt, but don't verify the certificate), so `pg` warns that the setting is ambiguous.

**Fix:** set `sslmode=verify-full` in `.env` and `.env.local`. Behavior is unchanged (strict certificate and hostname checks) and won't change on a `pg` upgrade. No code changes.

**Deploy note:** env files aren't committed. Use `sslmode=verify-full` in every deployed `DATABASE_URL` too.
