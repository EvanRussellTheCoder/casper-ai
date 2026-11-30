"use client";

import { useMemo } from "react";
import Image from "next/image";
import { UserButton } from "@clerk/nextjs";

import { useCollaboratorsPresence } from "@/hooks/use-collaborators-presence";

/** Most collaborator avatars shown before the `+N` chip. */
const MAX_VISIBLE_AVATARS = 5;

/** Collaborator avatars and the Clerk UserButton share this size (28px). */
const AVATAR_SIZE_PX = 28;

/** Subtle ring so avatars stay readable on the dark canvas. */
const AVATAR_RING = "ring-2 ring-base";

/**
 * Top-right presence group inside the canvas: overlapping avatars of the
 * other people in the room (display-only), then the current user's Clerk
 * UserButton. The current user never appears in the avatar stack; the
 * divider only shows when at least one collaborator is present.
 */
export function PresenceAvatars() {
  const others = useCollaboratorsPresence();

  // One avatar per person, even if they have the room open in several tabs.
  const collaborators = useMemo(() => {
    const byId = new Map<string, (typeof others)[number]>();
    for (const other of others) {
      if (!byId.has(other.id)) byId.set(other.id, other);
    }
    return [...byId.values()];
  }, [others]);

  const visible = collaborators.slice(0, MAX_VISIBLE_AVATARS);
  const overflow = collaborators.length - visible.length;

  return (
    <div className="absolute top-4 right-4 z-20 flex items-center gap-3 rounded-full border border-surface-border bg-surface/90 py-1.5 pr-1.5 pl-2 shadow-lg backdrop-blur">
      {collaborators.length > 0 ? (
        <>
          <ul
            aria-label="Collaborators in this room"
            className="flex items-center -space-x-2"
          >
            {visible.map((collaborator) => (
              <li key={collaborator.id} title={collaborator.info.name}>
                <CollaboratorAvatar
                  name={collaborator.info.name}
                  avatar={collaborator.info.avatar}
                  color={collaborator.info.color}
                />
              </li>
            ))}
            {overflow > 0 ? (
              <li
                title={`${overflow} more`}
                className={`flex size-7 items-center justify-center rounded-full bg-subtle text-[10px] font-medium text-copy-secondary ${AVATAR_RING}`}
              >
                +{overflow}
              </li>
            ) : null}
          </ul>
          <div aria-hidden className="h-5 w-px bg-surface-border" />
        </>
      ) : null}
      <UserButton
        appearance={{ elements: { avatarBox: "size-7" } }}
      />
    </div>
  );
}

interface CollaboratorAvatarProps {
  name: string;
  avatar: string;
  color: string;
}

/** Profile photo when available, otherwise initials on the user's color. */
function CollaboratorAvatar({ name, avatar, color }: CollaboratorAvatarProps) {
  if (avatar) {
    return (
      <Image
        src={avatar}
        alt={name}
        width={AVATAR_SIZE_PX}
        height={AVATAR_SIZE_PX}
        className={`size-7 rounded-full object-cover ${AVATAR_RING}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={name}
      className={`flex size-7 items-center justify-center rounded-full text-[10px] font-semibold text-(--bg-base) uppercase ${AVATAR_RING}`}
      style={{ backgroundColor: color }}
    >
      {getInitials(name)}
    </div>
  );
}

/** Up to two initials from a display name (or email). */
function getInitials(name: string): string {
  const words = name.split(/[\s@._-]+/).filter(Boolean);
  const initials = words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("");
  return initials || "?";
}
