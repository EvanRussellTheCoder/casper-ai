import "server-only";

import { Liveblocks } from "@liveblocks/node";

function createLiveblocksClient() {
  const secret = process.env.LIVEBLOCKS_SECRET_KEY;
  if (!secret) {
    throw new Error("LIVEBLOCKS_SECRET_KEY is not set");
  }
  return new Liveblocks({ secret });
}

const globalForLiveblocks = globalThis as unknown as {
  liveblocks: Liveblocks | undefined;
};

/** Returns the shared Liveblocks node client, created on first use. */
export function getLiveblocks(): Liveblocks {
  globalForLiveblocks.liveblocks ??= createLiveblocksClient();
  return globalForLiveblocks.liveblocks;
}
