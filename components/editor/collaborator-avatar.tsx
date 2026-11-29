import Image from "next/image";

import type { Collaborator } from "@/types/collaborator";

interface CollaboratorAvatarProps {
  collaborator: Collaborator;
}

/** Clerk avatar when available, otherwise the first letter of the email. */
export function CollaboratorAvatar({ collaborator }: CollaboratorAvatarProps) {
  if (collaborator.imageUrl) {
    return (
      <Image
        src={collaborator.imageUrl}
        alt=""
        width={32}
        height={32}
        className="size-8 shrink-0 rounded-full"
      />
    );
  }

  return (
    <div
      aria-hidden
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-subtle text-xs font-medium text-copy-secondary uppercase"
    >
      {collaborator.email.charAt(0)}
    </div>
  );
}
