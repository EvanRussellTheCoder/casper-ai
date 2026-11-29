"use client";

import type { ReactNode, RefObject } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface EditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Action buttons rendered in the footer, e.g. Cancel / Confirm. */
  footer?: ReactNode;
  /** Element to focus when the dialog opens. Defaults to the first tabbable element. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Extra classes for the dialog panel, e.g. a wider `sm:max-w-*`. */
  className?: string;
  children?: ReactNode;
}

/**
 * Shared dialog pattern for editor screens. Wraps the shadcn Dialog with
 * project tokens; concrete dialogs compose it with their own body and actions.
 */
export function EditorDialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  initialFocus,
  className,
  children,
}: EditorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        initialFocus={initialFocus}
        className={cn(
          "rounded-3xl border border-surface-border bg-elevated p-6 text-copy-primary ring-0 sm:max-w-md",
          className,
        )}>
        <DialogHeader>
          <DialogTitle className="text-copy-primary">{title}</DialogTitle>
          {description ? (
            <DialogDescription className="text-copy-muted">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        {children}

        {footer ? (
          <DialogFooter className="-mx-6 -mb-6 rounded-b-3xl border-surface-border bg-surface px-6 py-4">
            {footer}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
