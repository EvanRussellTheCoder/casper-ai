"use client";

import { Download } from "lucide-react";

import { EditorDialog } from "@/components/editor/editor-dialog";
import {
  CANVAS_TEMPLATES,
  type CanvasTemplate,
} from "@/components/editor/starter-templates";
import { TemplatePreview } from "@/components/editor/template-preview";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface StarterTemplatesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the chosen template; the modal closes right after. */
  onImport: (template: CanvasTemplate) => void;
}

/** Dialog listing the starter templates as cards with a preview and an import button. */
export function StarterTemplatesModal({
  open,
  onOpenChange,
  onImport,
}: StarterTemplatesModalProps) {
  function handleImport(template: CanvasTemplate) {
    onImport(template);
    onOpenChange(false);
  }

  return (
    <EditorDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Starter templates"
      description="Start from a pre-built diagram instead of a blank canvas."
      className="sm:max-w-3xl"
    >
      {/* Cap the viewport (not the root): it is `size-full`, so a root max-height wouldn't scroll. */}
      <ScrollArea className="-mx-2 [&>[data-slot=scroll-area-viewport]]:max-h-[60vh]">
        <ul className="grid gap-4 px-2 pb-1 sm:grid-cols-2">
          {CANVAS_TEMPLATES.map((template) => (
            <li
              key={template.id}
              className="flex flex-col gap-3 rounded-2xl border border-surface-border bg-surface p-3"
            >
              <div className="overflow-hidden rounded-xl border border-surface-border bg-base">
                <TemplatePreview
                  nodes={template.nodes}
                  edges={template.edges}
                  className="block h-auto w-full"
                />
              </div>
              <div className="flex flex-1 flex-col gap-1 px-1">
                <h3 className="text-sm font-medium text-copy-primary">
                  {template.name}
                </h3>
                <p className="text-xs text-copy-muted">{template.description}</p>
              </div>
              <Button
                size="sm"
                className="self-end"
                onClick={() => handleImport(template)}
              >
                <Download />
                Import
              </Button>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </EditorDialog>
  );
}
