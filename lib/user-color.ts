/**
 * Cursor colors: the vivid text colors from the canvas node palette
 * (`context/ui-context.md`), so they stay readable on the dark canvas.
 */
export const USER_COLORS = [
  "#52A8FF", // blue
  "#BF7AF0", // purple
  "#FF990A", // orange
  "#FF6166", // red
  "#F75F8F", // pink
  "#62C073", // green
  "#0AC7B4", // teal
] as const;

/** Maps a user ID to the same palette color every time (FNV-1a hash). */
export function getUserColor(userId: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < userId.length; i++) {
    hash ^= userId.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return USER_COLORS[(hash >>> 0) % USER_COLORS.length];
}
