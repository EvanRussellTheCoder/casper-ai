"use client";

import { useMemo } from "react";
import { useAuth } from "@clerk/nextjs";
import { useOthers } from "@liveblocks/react/suspense";

/**
 * Other connections in the room, excluding any whose Liveblocks user ID
 * matches the current Clerk user (so the current user's other tabs are
 * never shown as collaborators). Must render inside a `RoomProvider`.
 */
export function useCollaboratorsPresence() {
  const { userId } = useAuth();
  const others = useOthers();

  return useMemo(
    () => others.filter((other) => other.id !== userId),
    [others, userId],
  );
}
