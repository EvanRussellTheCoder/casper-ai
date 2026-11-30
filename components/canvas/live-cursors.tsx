"use client";

import { useViewport, ViewportPortal } from "@xyflow/react";

import { useCollaboratorsPresence } from "@/hooks/use-collaborators-presence";

/**
 * Other participants' cursors, drawn in React Flow canvas space (so they
 * follow pan/zoom) and counter-scaled so they stay the same on-screen size.
 * The current user is never shown. Must render inside `<ReactFlow>`.
 */
export function LiveCursors() {
  const others = useCollaboratorsPresence();
  const { zoom } = useViewport();

  return (
    <ViewportPortal>
      {others.map(({ connectionId, presence, info }) =>
        presence.cursor ? (
          <div
            key={connectionId}
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-50"
            style={{
              transform: `translate(${presence.cursor.x}px, ${presence.cursor.y}px) scale(${1 / zoom})`,
              transformOrigin: "0 0",
            }}
          >
            <svg width="16" height="18" viewBox="0 0 16 18" fill="none">
              <path
                d="M1 1L15 8.5L8.5 10L5.5 17L1 1Z"
                fill={info.color}
                stroke="var(--bg-base)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <span
              className="absolute top-4 left-3 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-(--bg-base)"
              style={{ backgroundColor: info.color }}
            >
              {info.name}
            </span>
          </div>
        ) : null,
      )}
    </ViewportPortal>
  );
}
