import { Download, FileText, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

/** Placeholder spec shown until spec generation exists. */
const DEMO_SPEC = {
  title: "System Architecture Spec",
  snippet:
    "Overview of services, data stores, and the request flow between them, generated from the current canvas.",
} as const;

/** Specs tab: generate action plus a demo spec card. UI only for now. */
export function AiSpecsTab() {
  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-4 p-4">
        <Button className="w-full bg-ai text-white hover:bg-ai/90">
          <Sparkles data-icon="inline-start" />
          Generate Spec
        </Button>

        <article className="flex gap-3 rounded-2xl border border-surface-border bg-elevated p-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ai/15 text-ai-text">
            <FileText className="size-4" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="truncate text-sm font-medium text-copy-primary">
              {DEMO_SPEC.title}
            </h3>
            <p className="line-clamp-2 text-xs text-copy-muted">
              {DEMO_SPEC.snippet}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled
            aria-label="Download spec"
            className="text-copy-muted"
          >
            <Download />
          </Button>
        </article>
      </div>
    </ScrollArea>
  );
}
