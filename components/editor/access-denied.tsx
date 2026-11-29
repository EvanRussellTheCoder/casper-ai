import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

/**
 * Shown when a workspace does not exist or the user is neither its owner nor
 * a collaborator. Both cases look the same so project IDs cannot be probed.
 */
export function AccessDenied() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-6 bg-base px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl border border-surface-border bg-surface text-copy-muted">
        <Lock className="size-5" />
      </div>
      <div className="flex max-w-sm flex-col gap-2">
        <h1 className="text-xl font-medium text-copy-primary">
          You don&apos;t have access to this project
        </h1>
        <p className="text-sm text-copy-muted">
          It may have been deleted, or the owner hasn&apos;t shared it with
          you.
        </p>
      </div>
      <Link href="/editor" className={buttonVariants({ variant: "outline" })}>
        <ArrowLeft data-icon="inline-start" />
        Back to projects
      </Link>
    </div>
  );
}
