"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { CanvasTemplate } from "@/components/editor/starter-templates";

type TemplateImporter = (template: CanvasTemplate) => void;

interface TemplateImportContextValue {
  /** True once a canvas has registered an importer (i.e. the room has loaded). */
  canImport: boolean;
  importTemplate: (template: CanvasTemplate) => void;
  /** Called by the canvas; returns a function that unregisters it. */
  registerImporter: (importer: TemplateImporter) => () => void;
}

const TemplateImportContext = createContext<TemplateImportContextValue | null>(
  null,
);

/**
 * Bridges the navbar (outside the Liveblocks room) and the canvas (inside
 * it): the canvas registers how to add a template, the navbar's Templates
 * button calls it.
 */
export function TemplateImportProvider({ children }: { children: ReactNode }) {
  const importerRef = useRef<TemplateImporter | null>(null);
  const [canImport, setCanImport] = useState(false);

  const registerImporter = useCallback((importer: TemplateImporter) => {
    importerRef.current = importer;
    setCanImport(true);
    return () => {
      if (importerRef.current !== importer) return;
      importerRef.current = null;
      setCanImport(false);
    };
  }, []);

  const importTemplate = useCallback((template: CanvasTemplate) => {
    importerRef.current?.(template);
  }, []);

  const value = useMemo(
    () => ({ canImport, importTemplate, registerImporter }),
    [canImport, importTemplate, registerImporter],
  );

  return (
    <TemplateImportContext.Provider value={value}>
      {children}
    </TemplateImportContext.Provider>
  );
}

export function useTemplateImport(): TemplateImportContextValue {
  const value = useContext(TemplateImportContext);
  if (!value) {
    throw new Error(
      "useTemplateImport must be used inside TemplateImportProvider",
    );
  }
  return value;
}
