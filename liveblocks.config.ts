// Liveblocks types for the whole app (hooks, node client, auth sessions).
// https://liveblocks.io/docs/api-reference/liveblocks-react#Typing-your-data
declare global {
  interface Liveblocks {
    // Each user's Presence, for useMyPresence, useOthers, etc.
    Presence: {
      /**
       * Cursor position in React Flow canvas (flow) coordinates, so it stays
       * on the same spot of the diagram for every viewer's pan/zoom.
       * `null` when the pointer is off the canvas.
       */
      cursor: { x: number; y: number } | null;
      /** True while this user is waiting on an AI response. */
      thinking: boolean;
    };

    // User info set by `POST /api/liveblocks-auth`
    UserMeta: {
      /** Clerk user ID. */
      id: string;
      info: {
        name: string;
        avatar: string;
        /** Hex color from `getUserColor`, stable per user. */
        color: string;
      };
    };
  }
}

export {};
