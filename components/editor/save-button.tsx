"use client";

import { AlertCircle, Check, Loader2, Save } from "lucide-react";

import {
  useCanvasSave,
  type CanvasSaveStatus,
} from "@/components/editor/canvas-save-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STATUS_VIEW: Record<
  CanvasSaveStatus,
  { label: string; Icon: typeof Save; title: string }
> = {
  idle: { label: "Save", Icon: Save, title: "Save the canvas now" },
  saving: { label: "Saving…", Icon: Loader2, title: "Saving the canvas" },
  saved: { label: "Saved", Icon: Check, title: "All changes saved" },
  error: { label: "Save failed", Icon: AlertCircle, title: "Save failed" },
};

/**
 * Navbar Save button. Shows the canvas autosave status (saving / saved /
 * error) and saves immediately when clicked. Disabled until the canvas has
 * loaded and while a save is in flight.
 */
export function SaveButton() {
  const { status, errorMessage, canSave, saveNow } = useCanvasSave();
  const { label, Icon, title } = STATUS_VIEW[status];

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={saveNow}
      disabled={!canSave || status === "saving"}
      title={status === "error" && errorMessage ? errorMessage : title}
      className={cn(
        status === "saved" && "text-copy-muted",
        status === "error" && "text-destructive",
      )}
    >
      <Icon
        data-icon="inline-start"
        className={cn(status === "saving" && "animate-spin")}
      />
      <span aria-live="polite">{label}</span>
    </Button>
  );
}
