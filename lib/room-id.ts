import { slugify } from "@/lib/slug";

/** Lowercase slug segments joined by single hyphens, e.g. `my-app-x7k2q9`. */
export const ROOM_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const ROOM_ID_MAX_LENGTH = 100;

const SUFFIX_LENGTH = 6;
const SUFFIX_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/** Short random suffix that keeps room IDs unique across equal names. */
export function generateRoomSuffix(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(SUFFIX_LENGTH));
  return Array.from(
    bytes,
    (byte) => SUFFIX_ALPHABET[byte % SUFFIX_ALPHABET.length],
  ).join("");
}

/**
 * Builds the room ID (also the project ID) from a name and suffix.
 * Returns an empty string when the name has no slug-able characters.
 */
export function buildRoomId(name: string, suffix: string): string {
  const maxSlugLength = ROOM_ID_MAX_LENGTH - suffix.length - 1;
  const slug = slugify(name).slice(0, maxSlugLength).replace(/-+$/, "");
  return slug ? `${slug}-${suffix}` : "";
}

export function isValidRoomId(value: string): boolean {
  return value.length <= ROOM_ID_MAX_LENGTH && ROOM_ID_PATTERN.test(value);
}
