"use client";

import { useState } from "react";
import { LayoutTemplate } from "lucide-react";

import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
import { useTemplateImport } from "@/components/editor/template-import-provider";
import { Button } from "@/components/ui/button";

/** Navbar `Templates` button; opens the starter templates modal. */
export function TemplatesButton() {
  const [isOpen, setIsOpen] = useState(false);
  const { canImport, importTemplate } = useTemplateImport();

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        disabled={!canImport}
      >
        <LayoutTemplate data-icon="inline-start" />
        Templates
      </Button>
      <StarterTemplatesModal
        open={isOpen}
        onOpenChange={setIsOpen}
        onImport={importTemplate}
      />
    </>
  );
}
