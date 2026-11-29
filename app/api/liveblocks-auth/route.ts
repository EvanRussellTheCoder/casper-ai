import { auth, currentUser } from "@clerk/nextjs/server";

import {
  errorResponse,
  forbiddenResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { getLiveblocks } from "@/lib/liveblocks";
import { getProjectAccess } from "@/lib/project-access";
import { readJsonObject } from "@/lib/project-input";
import { getUserColor } from "@/lib/user-color";

/**
 * Issues a Liveblocks session token for one project room (room ID = project ID).
 * The Liveblocks client posts `{ room }` here before connecting.
 */
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return unauthorizedResponse();

  const body = await readJsonObject(request);
  if (!body.ok) return errorResponse(400, body.error);

  const room = body.value.room;
  if (typeof room !== "string" || room.trim() === "") {
    return errorResponse(400, "`room` is required");
  }

  const user = await currentUser();
  if (!user) return unauthorizedResponse();

  const primaryEmail =
    user.primaryEmailAddress?.emailAddress.toLowerCase() ?? null;

  // Missing projects also return 403, so room IDs can't be probed.
  const project = await getProjectAccess(room, { userId, primaryEmail });
  if (!project) return forbiddenResponse();

  const liveblocks = getLiveblocks();

  // Private room: access comes only from the session token below.
  await liveblocks.getOrCreateRoom(project.id, { defaultAccesses: [] });

  const session = liveblocks.prepareSession(userId, {
    userInfo: {
      name: user.fullName ?? user.username ?? primaryEmail ?? "Anonymous",
      avatar: user.imageUrl,
      color: getUserColor(userId),
    },
  });
  session.allow(project.id, session.FULL_ACCESS);

  const { status, body: token } = await session.authorize();
  return new Response(token, { status });
}
