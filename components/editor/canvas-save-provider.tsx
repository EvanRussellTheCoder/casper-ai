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

/**
 * - `idle`: nothing saved yet this session, or changes are waiting for the
 *   autosave debounce.
 * - `saving`: a save request is in flight.
 * - `saved`: the latest canvas state is persisted.
 * - `error`: the last save (or the initial load) failed.
 */
export type CanvasSaveStatus = "idle" | "saving" | "saved" | "error";

type Saver = () => void;

interface CanvasSaveContextValue {
  status: CanvasSaveStatus;
  /** Explains an `error` status (shown as the Save button's tooltip). */
  errorMessage: string | null;
  /** True once a canvas has registered a saver (i.e. the room has loaded). */
  canSave: boolean;
  /** Saves the canvas now, skipping the autosave debounce. */
  saveNow: () => void;
  /** Called by the canvas; returns a function that unregisters it. */
  registerSaver: (saver: Saver) => () => void;
  /** Called by the canvas to report progress. */
  setStatus: (status: CanvasSaveStatus, errorMessage?: string) => void;
}

const CanvasSaveContext = createContext<CanvasSaveContextValue | null>(null);

/**
 * Bridges the navbar (outside the Liveblocks room) and the canvas (inside
 * it): the canvas autosave reports its status and registers a save-now
 * function; the navbar's Save button shows the status and calls it.
 */
export function CanvasSaveProvider({ children }: { children: ReactNode }) {
  const saverRef = useRef<Saver | null>(null);
  const [canSave, setCanSave] = useState(false);
  const [state, setState] = useState<{
    status: CanvasSaveStatus;
    errorMessage: string | null;
  }>({ status: "idle", errorMessage: null });

  const setStatus = useCallback(
    (status: CanvasSaveStatus, errorMessage?: string) => {
      setState({ status, errorMessage: errorMessage ?? null });
    },
    [],
  );

  const registerSaver = useCallback((saver: Saver) => {
    saverRef.current = saver;
    setCanSave(true);
    return () => {
      if (saverRef.current !== saver) return;
      saverRef.current = null;
      setCanSave(false);
      setState({ status: "idle", errorMessage: null });
    };
  }, []);

  const saveNow = useCallback(() => {
    saverRef.current?.();
  }, []);

  const value = useMemo(
    () => ({
      status: state.status,
      errorMessage: state.errorMessage,
      canSave,
      saveNow,
      registerSaver,
      setStatus,
    }),
    [state, canSave, saveNow, registerSaver, setStatus],
  );

  return (
    <CanvasSaveContext.Provider value={value}>
      {children}
    </CanvasSaveContext.Provider>
  );
}

export function useCanvasSave(): CanvasSaveContextValue {
  const value = useContext(CanvasSaveContext);
  if (!value) {
    throw new Error("useCanvasSave must be used inside CanvasSaveProvider");
  }
  return value;
}
