"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

interface ProjectListItemProps {
  project: Project;
  onRename: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectListItem({
  project,
  onRename,
  onDelete,
}: ProjectListItemProps) {
  const pathname = usePathname();
  const isOwner = project.role === "owner";
  const isActive = pathname === `/editor/${encodeURIComponent(project.id)}`;

  return (
    <li
      className={cn(
        "group flex items-center gap-1 rounded-xl px-3 py-2 hover:bg-subtle",
        isActive && "bg-accent-dim hover:bg-accent-dim"
      )}
    >
      <Link
        href={`/editor/${encodeURIComponent(project.id)}`}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "min-w-0 flex-1 truncate text-sm text-copy-secondary group-hover:text-copy-primary",
          isActive && "font-medium text-brand group-hover:text-brand"
        )}
      >
        {project.name}
      </Link>

      {isOwner ? (
        <div className="flex shrink-0 items-center gap-0.5 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onRename(project)}
            aria-label={`Rename ${project.name}`}
            className="text-copy-muted hover:text-copy-primary"
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.name}`}
            className="text-copy-muted hover:text-error"
          >
            <Trash2 />
          </Button>
        </div>
      ) : null}
    </li>
  );
}
