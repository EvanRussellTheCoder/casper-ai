import { clerkClient, type User } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import type { Collaborator } from "@/types/collaborator";

/** Clerk's `emailAddress` filter accepts at most 100 addresses per request. */
const CLERK_EMAIL_BATCH = 100;

interface CollaboratorRow {
  id: string;
  email: string;
}

interface ClerkProfile {
  name: string | null;
  imageUrl: string;
}

function displayName(user: User): string | null {
  return user.fullName ?? user.username ?? null;
}

/**
 * Looks up Clerk users by email and returns their display name and avatar,
 * keyed by lowercased email. Clerk's email filter can match partially, so
 * only exact matches are kept.
 */
async function findClerkProfiles(
  emails: string[],
): Promise<Map<string, ClerkProfile>> {
  const wanted = new Set(emails);
  const profiles = new Map<string, ClerkProfile>();
  if (wanted.size === 0) return profiles;

  const client = await clerkClient();
  const unique = [...wanted];

  for (let start = 0; start < unique.length; start += CLERK_EMAIL_BATCH) {
    const batch = unique.slice(start, start + CLERK_EMAIL_BATCH);
    const { data: users } = await client.users.getUserListWithoutCount({
      emailAddress: batch,
      limit: CLERK_EMAIL_BATCH,
    });

    for (const user of users) {
      for (const address of user.emailAddresses) {
        const email = address.emailAddress.toLowerCase();
        if (wanted.has(email) && !profiles.has(email)) {
          profiles.set(email, { name: displayName(user), imageUrl: user.imageUrl });
        }
      }
    }
  }

  return profiles;
}

/**
 * Adds Clerk display names and avatars to collaborator rows. Emails with no
 * Clerk user, or a failed Clerk lookup, fall back to the email only.
 */
export async function enrichCollaborators(
  rows: CollaboratorRow[],
): Promise<Collaborator[]> {
  let profiles = new Map<string, ClerkProfile>();
  try {
    profiles = await findClerkProfiles(rows.map((row) => row.email));
  } catch (error) {
    console.error("Clerk collaborator lookup failed", error);
  }

  return rows.map((row) => {
    const profile = profiles.get(row.email);
    return {
      id: row.id,
      email: row.email,
      name: profile?.name ?? null,
      imageUrl: profile?.imageUrl ?? null,
    };
  });
}

/** Lists a project's collaborators, oldest first, with Clerk profile data. */
export async function listCollaborators(
  projectId: string,
): Promise<Collaborator[]> {
  const rows = await prisma.projectCollaborator.findMany({
    where: { projectId },
    orderBy: { createdAt: "asc" },
    select: { id: true, email: true },
  });
  return enrichCollaborators(rows);
}
