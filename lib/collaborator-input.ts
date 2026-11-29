type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

const MAX_EMAIL_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Collaborator emails are stored trimmed and lowercased. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Invite: `email` is required and must look like an email address. */
export function parseInviteCollaboratorInput(
  body: Record<string, unknown>,
): ParseResult<{ email: string }> {
  const { email } = body;
  if (typeof email !== "string" || email.trim() === "") {
    return { ok: false, error: "`email` is required" };
  }

  const normalized = normalizeEmail(email);
  if (normalized.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(normalized)) {
    return { ok: false, error: "Enter a valid email address" };
  }
  return { ok: true, value: { email: normalized } };
}
