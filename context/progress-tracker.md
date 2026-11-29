# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- In progress

## Current Goal

- 18 Starter templates + Templates button: done (see Completed). Next: manual browser check of 11–18 once `LIVEBLOCKS_SECRET_KEY` is set.

## Completed

- 01 Design System (`context/feature-specs/01-design-system.md`): shadcn/ui configured (`base-nova`, dark tokens in `globals.css`); Button, Card, Dialog, Input, Tabs, Textarea and ScrollArea added to `components/ui/` and left as generated; `lucide-react` installed; `cn()` in `lib/utils.ts`. Verified: all imports typecheck, `cn()` merges conflicting classes correctly, lint is clean, and the components use only theme tokens.

- 02 Editor chrome (`context/feature-specs/02-editor.md`):
  - [x] `components/editor/editor-navbar.tsx` — `h-12` navbar with left/center/right sections; left holds the sidebar toggle (`PanelLeftOpen` / `PanelLeftClose` from `isSidebarOpen`); center and right empty; `bg-surface` with `border-surface-border` bottom border. Props: `isSidebarOpen`, `onToggleSidebar`.
  - [x] `components/editor/project-sidebar.tsx` — `fixed` overlay below the navbar (does not push content), slides in from the left via `translate-x`, `inert` when closed. Props: `isOpen`, optional `onClose` for the header close button. `Projects` header, Tabs (My Projects / Shared) with empty placeholders, full-width `New Project` button with `Plus` icon (no action yet).
  - [x] `components/editor/editor-dialog.tsx` — dialog pattern wrapping shadcn `Dialog` with project tokens (`bg-elevated`, `rounded-3xl`); supports `title`, `description`, `footer` actions and body `children`. No concrete dialogs built.
  - [x] Verified: `tsc --noEmit` clean, eslint clean.
- Editor layout: `app/editor/layout.tsx` (server component) renders `components/editor/editor-shell.tsx` (client), which owns the sidebar open/closed state (closed by default) and lays out navbar → floating sidebar → `<main>` content area. `app/editor/page.tsx` is a placeholder canvas area. Verified: typecheck, lint, and `next build` clean; `/editor` prerenders statically.

- 03 Auth (`context/feature-specs/03-auth.md`):
  - [x] `@clerk/ui` installed.
  - [x] `app/layout.tsx` — `ClerkProvider` wraps the root layout with `dark` from `@clerk/ui/themes`; appearance variables reference the CSS tokens in `globals.css` (no hardcoded colors).
  - [x] `proxy.ts` at the root — `clerkMiddleware` callback; paths matching `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_SIGN_UP_URL` (and their sub-paths) are public; every other route calls `auth.protect()`.
  - [x] `app/sign-in/[[...sign-in]]` and `app/sign-up/[[...sign-up]]` — Clerk `<SignIn />` / `<SignUp />` in `<Suspense>`, inside `components/auth/auth-layout.tsx` (two-panel on `lg+`: logo, tagline, text-only feature list | centered form; form only on small screens).
  - [x] `app/page.tsx` — redirects signed-in users to `/editor` and signed-out users to sign-in (auth read inside `<Suspense>` for Cache Components).
  - [x] Clerk `UserButton` in the editor navbar right section (default menu/profile flows).
  - [x] Verified: `tsc --noEmit`, eslint, and `npm run build` clean. Signed-out requests to `/`, `/editor`, and other paths are intercepted by the proxy (Clerk dev handshake). End-to-end sign-in flow still needs a manual browser check.

## In Progress

- 04 Project dialogs (`context/feature-specs/04-project-dialogues.md`):
  - [x] `hooks/use-project-dialogs.ts` — owns which dialog is open (`openDialog`), the targeted project (`target`, kept after close so exit animations don't blank), the name input, the derived slug, and `isSubmitting`. Submits mutate in-memory mock data only (`lib/mock-projects.ts`); nothing persists across reloads.
  - [x] `components/editor/project-dialogs-provider.tsx` — calls the hook once inside `EditorShell`, shares it through context (`useProjectDialogsContext`), and renders the three dialogs.
  - [x] `components/editor/editor-home.tsx` (rendered by `app/editor/page.tsx`) — centered heading, description, and `New Project` button (opens Create). No card wrapper.
  - [x] Create dialog — name input with live slug preview (`lib/slug.ts` `slugify`); submit disabled while the slug is empty.
  - [x] Rename dialog — prefilled, current name in the description, input focused on open via a new `initialFocus` prop on `EditorDialog`, Enter submits (form + `form=` on the footer button).
  - [x] Delete dialog — confirmation text only, no input, `destructive` confirm button.
  - [x] Sidebar — lists My Projects (owner) and Shared (collaborator); `components/editor/project-list-item.tsx` shows rename/delete only when `role === "owner"` (always visible on mobile, on hover/focus from `md`). Sidebar `New Project` opens Create.
  - [x] `EditorShell` — mobile-only (`md:hidden`) backdrop scrim below the navbar; tapping it closes the sidebar.
  - [x] Verified: `tsc --noEmit`, eslint, and `npm run build` clean; slug helper checked against sample inputs. Dialog interactions still need a manual browser check.

- 05 Prisma (`context/feature-specs/05-prisma.md`):
  - [x] `prisma/models/project.prisma` — `ProjectStatus` enum (`DRAFT`, `ARCHIVED`); `Project` (cuid `id`, `ownerId` = Clerk user ID, `name`, optional `description`, `status` default `DRAFT`, optional `canvasJsonPath`, `createdAt`/`updatedAt`; indexes on `ownerId` and `createdAt`); `ProjectCollaborator` (cuid `id`, `projectId` → `Project` with `onDelete: Cascade`, `email`, `createdAt`; unique `[projectId, email]`; indexes on `email` and `[projectId, createdAt]`). `id` and the `collaborators` back-relation are the only additions beyond the spec, both required by Prisma.
  - [x] `lib/prisma.ts` — exports one `prisma` instance. `prisma+postgres://` URLs use the built-in Prisma 7 `accelerateUrl` client option (no `@prisma/extension-accelerate` needed); any other URL uses `PrismaPg`. Cached on `globalThis` outside production.
  - [x] Migration `prisma/migrations/*_init` created and applied; client generated to `app/generated/prisma` (gitignored).
  - [x] Verified: `tsc --noEmit`, eslint, and `npm run build` clean; a `count()` on both models through `lib/prisma.ts` succeeded against the database.

- 06 Project APIs (`context/feature-specs/06-project-apis.md`):
  - [x] `app/api/projects/route.ts` — `GET` lists projects where `ownerId` is the Clerk user ID (newest first) → `{ projects }`; `POST` creates with `ownerId` from Clerk → `201 { project }`. Missing, `null`, or blank `name` (or an empty body) defaults to `Untitled Project`; IDs come from the schema's `cuid()` default.
  - [x] `app/api/projects/[projectId]/route.ts` — `PATCH` renames (`name` required, trimmed, non-blank) → `{ project }`; `DELETE` → `{ project }` (the deleted record). Both check ownership first: `404` if missing, `403` if not the owner. The mutation's `where` also includes `ownerId`, so a project deleted between the check and the write returns `404`.
  - [x] Shared modules: `lib/api-response.ts` (`{ error }` shape, 401/403/404 helpers), `lib/project-input.ts` (JSON body reading + create/rename validation → `400`), `lib/project-access.ts` (`checkProjectOwnership`).
  - [x] `proxy.ts` — `/api/*` is excluded from `auth.protect()` because Clerk answers signed-out non-page requests with `404`, not `401`. Every handler calls `auth()` and returns `401` itself.
  - [x] Verified: `npm run build`, `tsc --noEmit`, and eslint clean. Against `next start`, signed-out `GET`/`POST`/`PATCH`/`DELETE` all return `401 {"error":"Unauthorized"}`. Signed-in create/rename/delete and the `403` non-owner path still need a manual check with a real session.

- 07 Wire editor home (`context/feature-specs/07-wire-editor-home.md`):
  - [x] `lib/projects.ts` — server data helper: `getEditorProjects()` returns `{ owned, shared }` (owned by Clerk user ID; shared = projects with a `ProjectCollaborator` row matching any of the user's Clerk emails, lowercased, excluding owned). `getAccessibleProject(id)` returns the project for its owner or a collaborator, else `null`.
  - [x] Fetching happens on the server in `app/editor/layout.tsx`, not `app/editor/page.tsx`, because the sidebar is part of the shared editor chrome. The layout passes `<Suspense><SidebarProjects /></Suspense>` to `EditorShell` as the `projectLists` slot; `components/editor/sidebar-projects.tsx` (async server component) passes both lists to `components/editor/project-tabs.tsx`. No client-side fetching.
  - [x] `hooks/use-project-actions.ts` replaces `hooks/use-project-dialogs.ts` (`lib/mock-projects.ts` deleted). Create: a 6-char suffix (`lib/room-id.ts` `generateRoomSuffix`) is generated when the dialog opens; room ID = `slugify(name)-suffix` (max 100 chars) and is sent as the project `id`, then `router.push('/editor/{id}')` + `router.refresh()`. Rename: `PATCH`, then refresh (ID/room ID does not change). Delete: `DELETE`, then `router.replace('/editor')` if it was the active workspace, and refresh. Errors stay in the open dialog (`components/editor/dialog-error.tsx`).
  - [x] API: `POST /api/projects` accepts an optional `id` (must match `ROOM_ID_PATTERN`, ≤ 100 chars → else `400`); duplicate ID → `409`. Without `id`, the cuid default still applies.
  - [x] Dialogs: Create shows the room ID preview; Rename is pre-filled (submit disabled when blank or unchanged); Delete shows the project name.
  - [x] Sidebar items link to `/editor/[projectId]` and mark the active one.
  - [x] `app/editor/[projectId]/page.tsx` — minimal placeholder workspace (name + ID) so create has somewhere to go; `404` unless owner or collaborator. Canvas not built.
  - [x] Verified: `npm run build`, `tsc --noEmit`, eslint clean; room ID and create-input parsing checked against sample inputs. Create/rename/delete with a real signed-in session still need a manual browser check.

- 08 Editor workspace shell (`context/feature-specs/08-editor-workspace-shell.md`):
  - [x] Route renamed `app/editor/[projectId]` → `app/editor/[roomId]` (same URLs; room ID = project ID). Server component page; the access check runs inside `<Suspense>` (required by Cache Components).
  - [x] `lib/project-access.ts` — `getCurrentIdentity()` → `{ userId, primaryEmail }` (lowercased) or `null`; `getProjectAccess(projectId, identity)` → `Project` (with `role`) for the owner or a collaborator matched by primary email (`projectId_email` unique lookup), else `null`. `checkProjectOwnership` unchanged. `getAccessibleProject` removed from `lib/projects.ts`.
  - [x] Signed out → `redirect("/sign-in")` (the proxy also intercepts first). Missing project and no access both render `components/editor/access-denied.tsx` (centered, lock icon, short message, `Back to projects` link to `/editor`), so project IDs can't be probed.
  - [x] `app/editor/layout.tsx` removed: a layout can't read the child `[roomId]` param, so each page now renders `EditorShell` itself (`app/editor/page.tsx` → home; workspace page → `project` set). `SidebarProjectLists` (`components/editor/sidebar-projects.tsx`) wraps the server-fetched lists in `<Suspense>` for both. Side effect: navigating between home and a workspace remounts the shell (sidebar closes).
  - [x] `EditorShell` optional `project` prop switches on workspace mode: `EditorNavbar` shows the project name (center) plus `Share` (placeholder, no action) and an AI sidebar toggle (`Sparkles`); `components/editor/ai-sidebar.tsx` placeholder on the right (`w-80`, collapses to `w-0`, closed by default). `components/editor/canvas-placeholder.tsx` fills the remaining space (`bg-base`, centered message).
  - [x] Current room highlighted in the sidebar (`bg-accent-dim` row, `text-brand` name) in `project-list-item.tsx`.
  - [x] Verified: `npm run build` (`/editor/[roomId]` partial prerender), `tsc --noEmit`, eslint clean; signed-out `GET /editor/some-room` → `307` to `/sign-in`. Owner/collaborator/denied rendering with real sessions still needs a manual browser check.

- 09 Share dialog (`context/feature-specs/09-shared-dialog.md`):
  - [x] API `app/api/projects/[projectId]/collaborators/route.ts` — `GET` (owner or collaborator via `getProjectAccess`; otherwise `404`) → `{ collaborators }`, oldest first; `POST { email }` (owner only via `checkProjectOwnership`: `404`/`403`) → `201 { collaborator }`. Email is trimmed + lowercased and validated (`lib/collaborator-input.ts`, `400`); inviting your own primary email → `400`; duplicate → `409`.
  - [x] API `app/api/projects/[projectId]/collaborators/[collaboratorId]/route.ts` — `DELETE` (owner only) → `{ collaborator }`; the delete is scoped to the project, so an ID from another project → `404`.
  - [x] `lib/collaborators.ts` — `listCollaborators` / `enrichCollaborators`: Clerk `users.getUserListWithoutCount({ emailAddress })` in batches of 100. Clerk's email filter can match partially, so only exact (lowercased) email matches are used. Name = `fullName ?? username`; avatar = Clerk `imageUrl`. No match or a failed Clerk call → email only (`name`/`imageUrl` `null`; failures logged). `Collaborator` type in `types/collaborator.ts`.
  - [x] UI: `components/editor/share-button.tsx` (navbar, workspace only) owns the dialog's open state and `hooks/use-collaborators.ts` (load on open, invite, remove; stale loads ignored). `components/editor/share-dialog.tsx`: owner view = invite form + list with remove buttons + `Copy link` (copies `{origin}/editor/{id}`, shows `Copied!` for 2s); collaborator view = read-only list. `components/editor/collaborator-avatar.tsx` uses `next/image` (Clerk avatar) or an initial letter.
  - [x] `readErrorMessage` moved to `lib/api-error.ts` (shared by both hooks). `next.config.ts` allows `https://img.clerk.com/**` in `images.remotePatterns`.
  - [x] Verified: `npm run build`, `tsc --noEmit`, eslint clean; signed-out `GET`/`POST`/`DELETE` on the collaborator routes → `401`; email parser checked against sample inputs. Owner invite/remove, collaborator read-only view, and Clerk names/avatars still need a manual browser check with real sessions.

- 10 Liveblocks setup (`context/feature-specs/10-liveblocks-setup.md`):
  - [x] `@liveblocks/node` installed (3.25.2, matching the other `@liveblocks/*` packages).
  - [x] `liveblocks.config.ts` — Presence `{ cursor: { x, y } | null, isThinking: boolean }`; UserMeta `{ id (Clerk user ID), info: { name, avatar, color } }`. Unused empty keys (Storage, RoomEvent, etc.) were removed because eslint's `no-empty-object-type` rejects `{}`; Liveblocks falls back to its defaults. Add them when needed.
  - [x] `lib/liveblocks.ts` — `getLiveblocks()` returns one `@liveblocks/node` client cached on `globalThis`, created lazily (so a missing `LIVEBLOCKS_SECRET_KEY` throws on first use, not at build). `server-only`.
  - [x] `lib/user-color.ts` — `getUserColor(userId)`: FNV-1a hash → one of 7 `USER_COLORS`, the vivid text colors from the canvas node palette in `ui-context.md`.
  - [x] `app/api/liveblocks-auth/route.ts` — `POST { room }` (the Liveblocks client sends this): `401` signed out; `400` if `room` is missing/blank; `getProjectAccess` (owner or primary-email collaborator) else `403` (missing projects also `403`); `getOrCreateRoom(projectId, { defaultAccesses: [] })` (private room); access-token session with `FULL_ACCESS` on that room only and `userInfo` = name (`fullName ?? username ?? email`), Clerk `imageUrl`, generated color.
  - [x] Verified: `tsc --noEmit`, eslint, `npm run build` clean; against `next start`, signed-out `POST /api/liveblocks-auth` → `401`; color helper returns the same color for the same ID. Signed-in token issuance and the `403` path need `LIVEBLOCKS_SECRET_KEY` and a real session.

- 11 Base canvas (`context/feature-specs/11-base-canvas.md`):
  - [x] `react-error-boundary` installed (Liveblocks' recommended error fallback for suspense hooks).
  - [x] `types/canvas.ts` — `NODE_COLORS` (the 8 fill/text pairs from `ui-context.md`, neutral first) + `DEFAULT_NODE_COLOR`; `NODE_SHAPES` (`rectangle`, `rounded`, `circle`, `diamond`; the spec names no shapes, so this set is a placeholder to revisit with custom node rendering) + `DEFAULT_NODE_SHAPE`; `CANVAS_NODE_TYPE = "canvasNode"`, `CANVAS_EDGE_TYPE = "canvasEdge"`; `CanvasNodeData { label, color (fill hex), shape }`, `CanvasNode`, `CanvasEdge` (no edge data yet).
  - [x] `components/canvas/canvas-room.tsx` (client) — `LiveblocksProvider` (`authEndpoint="/api/liveblocks-auth"`) → `RoomProvider` (`id` = project ID, `initialPresence { cursor: null, isThinking: false }`; `isThinking` is required by the Presence type) → `ErrorBoundary` (connection error message) → `ClientSideSuspense` ("Loading canvas…"). Imports `@xyflow/react/dist/style.css`.
  - [x] `components/canvas/canvas-flow.tsx` (client) — `useLiveblocksFlow<CanvasNode, CanvasEdge>({ suspense: true, nodes/edges initial: [] })`; passes nodes, edges, `onNodesChange`, `onEdgesChange`, `onConnect`, `onDelete` to `ReactFlow` with `ConnectionMode.Loose`, `fitView`, `colorMode="dark"`, dot `Background`, and `MiniMap` (theme CSS variables for colors). Storage key is the default `"flow"`.
  - [x] `app/editor/[roomId]/page.tsx` stays a server component and renders `<CanvasRoom roomId={project.id} />`; `components/editor/canvas-placeholder.tsx` deleted.
  - [x] Verified: `tsc --noEmit`, eslint, and `npm run build` clean. Live sync between two sessions needs `LIVEBLOCKS_SECRET_KEY` and a manual browser check.

- 12 Shape panel (`context/feature-specs/12-shape-panel.md`):
  - [x] `types/canvas.ts` — `NODE_SHAPES` is now the spec's set (`rectangle`, `diamond`, `circle`, `pill`, `cylinder`, `hexagon`; replaces the 11 placeholder set, nothing else referenced it). `DEFAULT_NODE_SIZES` per shape: rectangle 160×80, diamond 140×140, circle 100×100, pill 160×60, cylinder 120×100, hexagon 150×100.
  - [x] `lib/shape-drag.ts` — `SHAPE_DRAG_MIME` (`application/x-casper-shape`), `createShapeDragPayload(shape)` → `{ shape, size }`, `parseShapeDragPayload(raw)` validates the dropped JSON (known shape, positive finite size) and returns `null` otherwise (e.g. text/files dragged in from outside).
  - [x] `lib/canvas-node.ts` — `generateNodeId(shape)` → `shape-timestamp-counter` (module-level counter); `createCanvasNode(shape, size, position)` → `canvasNode` with empty label, `DEFAULT_NODE_COLOR.fill`, the shape, and `width`/`height` from the payload; `getNodeColor(fill)` → palette pair (default on unknown fill).
  - [x] `components/canvas/shape-panel.tsx` — `role="toolbar"` pill (`rounded-full`) absolutely positioned bottom-center over the canvas; one draggable lucide icon button per shape sets the payload on `dragstart` (`effectAllowed: copy`).
  - [x] `components/canvas/canvas-flow.tsx` — wrapper `div` handles `dragover` (only for the shape MIME type) and `drop`: `screenToFlowPosition` (from `useReactFlow`) converts the cursor position, then `onNodesChange([{ type: "add", item }])` adds the node through `useLiveblocksFlow`, so it syncs via Liveblocks. Registers `nodeTypes = { canvasNode }`. `CanvasRoom` now wraps `CanvasFlow` in `ReactFlowProvider` (needed by `useReactFlow`).
  - [x] `components/canvas/canvas-node.tsx` — basic renderer: every shape is a bordered `rounded-xl` box filling the node size, fill/text from the palette pair, centered label; `border-brand` when selected. No handles yet, so nodes can't be connected by dragging (spec doesn't ask for them).
  - [x] Verified: `tsc --noEmit`, eslint, `npm run build` clean; payload round-trip for all 6 shapes, invalid payloads rejected, and created nodes checked (`canvasNode` type, empty label, default color, shape, size, ID format). Dragging onto a live canvas needs `LIVEBLOCKS_SECRET_KEY` and a manual browser check.

- [x] **Canvas shape fix (`current-issues.md`)** — dropped nodes all looked like rounded rectangles.
  - Audit: panel icons and drag payloads were correct; the drop handler already used `screenToFlowPosition` (handles pan + zoom) and set `data.shape`; no parent blocked drag events. Root cause was `canvas-node.tsx` ignoring `data.shape`. A lone node also looked huge because `fitView` zooms up to 2×.
  - `canvas-node.tsx` now draws each shape as an SVG outline sized to the node (rectangle, diamond, circle/ellipse, pill, cylinder with top rim, horizontal hexagon), with palette fill, `--border-subtle` stroke (`--color-brand` when selected), and per-shape label padding so text stays inside the shape.
  - `canvas-flow.tsx`: the dropped node is centered on the cursor; drops onto the shape panel (`data-shape-panel`) are ignored; `fitViewOptions={{ maxZoom: 1 }}`.
  - Verified: `tsc --noEmit`, eslint, `npm run build` clean. Not yet checked by hand in the browser.

- 13 Node shape (`context/feature-specs/13-node-shape.md`):
  - [x] `components/canvas/node-shape.tsx` — `NodeShapeView` (shared by the canvas node and the drag preview). Rectangle (`rounded-lg`), pill and circle (`rounded-full`) are CSS boxes with palette fill and a 1.5px border. Diamond, hexagon, and cylinder are SVG drawn in a 100×100 `viewBox` with `preserveAspectRatio="none"` and `vector-effect: non-scaling-stroke`, so they stretch to any node size while the outline stays 1.5px. Border is `--border-subtle` at rest, `--color-brand` when selected. Per-shape label padding kept from the shape fix.
  - [x] `components/canvas/canvas-node.tsx` — now just reads `data.shape` / `data.color` (synced via Liveblocks) and the node size, and renders `NodeShapeView` with the label. Replaces the earlier all-SVG renderer.
  - [x] `components/canvas/shape-panel.tsx` — renders one off-screen ghost per shape (default color, `DEFAULT_NODE_SIZES`, 70% opacity). On `dragstart`, `dataTransfer.setDragImage(ghost, w/2, h/2)` makes it the browser drag image, centered on the cursor like the drop. The browser keeps it attached to the cursor and removes it on drop or cancel. Payload and drop handling unchanged. The preview is at default size in screen px, so it doesn't follow canvas zoom.
  - [x] Verified: `tsc --noEmit`, eslint, `npm run build` clean. Shape rendering and the drag ghost still need a manual browser check (needs `LIVEBLOCKS_SECRET_KEY`).

- [x] **Node connections** (user request, no spec):
  - `canvas-node.tsx` — four React Flow `Handle`s (top/right/bottom/left, `id` = side), all `type="source"`; `ConnectionMode.Loose` lets any handle connect to any other. White dots with a `--bg-base` ring, hidden until the node is hovered or selected (they stay in the DOM so edges keep their anchors).
  - `canvas-flow.tsx` — `isValidConnection` rejects self-loops. Edges are created by Liveblocks' `onConnect` (React Flow `addEdge`, so default bezier edge type with `sourceHandle`/`targetHandle` set) and sync through Storage.
  - Verified: `tsc --noEmit`, eslint, `npm run build` clean. Not yet checked in the browser.

- 14 Node editing (`context/feature-specs/14-node-editing.md`):
  - [x] `types/canvas.ts` — `MIN_NODE_SIZE` (60×40, all shapes).
  - [x] `components/canvas/canvas-node.tsx` — React Flow `NodeResizer`, visible only when selected, `minWidth`/`minHeight` from `MIN_NODE_SIZE`; faint brand outline and small dark handles with a brand border. Resizing emits `dimensions` changes (plus `position` when dragging a top/left handle) through `onNodesChange`, which `useLiveblocksFlow` writes to Storage (`width`/`height`), so the shape re-renders at the new size for everyone.
  - [x] `components/canvas/node-label.tsx` — `NodeLabel` fills the shape's label area (so double-clicking anywhere in the center opens editing). The text and a textarea share one grid cell; while editing, the text stays as an invisible sizer, so nothing shifts. Empty label shows faint `Add label` in the same spot (at rest and as the textarea placeholder). Every keystroke calls `useReactFlow().updateNodeData(id, { label })` → `replace` change → Liveblocks. Blur or `Escape` closes. The textarea has `nodrag nopan nowheel`; double-click propagation is stopped. Caret goes to the end on open.
  - [x] No changes to `node-shape.tsx`, the shape panel, the drag preview, or node creation.
  - [x] Verified: `tsc --noEmit`, eslint, `npm run build` clean. Resize and label editing still need a manual browser check (needs `LIVEBLOCKS_SECRET_KEY`).

- 15 Node color toolbar (`context/feature-specs/15-nodes-color-toolbar.md`):
  - [x] Palette: reuses `NODE_COLORS` in `types/canvas.ts` (already matches `ui-context.md`; not in `globals.css`). Data model unchanged: `data.color` stores the fill, and the text color is always its pair via `getNodeColor`, so one write updates both.
  - [x] `components/canvas/node-color-toolbar.tsx` — React Flow `NodeToolbar` (`isVisible` = selected, `Position.Top`, 12px offset, so it sits above the node without overlapping). `rounded-full` `bg-elevated` pill with one round swatch per pair (fill with a dot of the text color). Active swatch: 2px ring in the pair's text color with an offset gap. Hover/focus: 1px ring + 6px glow in the text color (tight, via a `--swatch-text` CSS variable). `nodrag nopan nowheel` and stopped `pointerdown`/`dblclick` keep the toolbar from dragging nodes or panning/zooming.
  - [x] `components/canvas/canvas-node.tsx` — renders the toolbar; a swatch calls `updateNodeData(id, { color: fill })` → `onNodesChange` → Liveblocks Storage. No server calls. Node UI updates right away and syncs to everyone in the room.
  - [x] No changes to drag/drop, selection logic, shape rendering, or node creation.
  - [x] Verified: `tsc --noEmit`, eslint, `npm run build` clean (after deleting iCloud `* 2.ts` duplicates in `.next/dev/types` again). The toolbar still needs a manual browser check (needs `LIVEBLOCKS_SECRET_KEY`).

- 16 Edge behavior (`context/feature-specs/16-edge-behavior.md`):
  - [x] Handles (`canvas-node.tsx`): the four existing side handles (all `source`, `ConnectionMode.Loose`, so any handle connects to any other) are now smaller (`size-2.5`) white dots with a dark `--bg-base` border, and only fade in on node hover. They no longer stay visible while the node is selected.
  - [x] `types/canvas.ts` — `CanvasEdgeData { label?: string }` (replaces the empty edge data); `EDGE_COLOR = "#f8fafc"` (`ui-context.md`).
  - [x] `canvas-flow.tsx` — `edgeTypes = { canvasEdge }`; `defaultEdgeOptions` = `type: canvasEdge`, `MarkerType.ArrowClosed` end marker in `EDGE_COLOR`, stroke `EDGE_COLOR` at 1.5px with round caps/joins. React Flow merges these into the connection before calling `onConnect`, and Liveblocks' `onConnect` keeps them in `addEdge`, so they are stored on the edge in Storage. `connectionLineType` is `SmoothStep` so the drag preview matches the final edge. Edges created before this change have no `type` and still render as default bezier edges.
  - [x] `components/canvas/canvas-edge.tsx` — `getSmoothStepPath` (right angles, 8px corner radius) → `BaseEdge` with `interactionWidth` 24 (invisible wider hit path; visible stroke unchanged). Path at 50% opacity at rest, 100% on hover (`group-hover` on a wrapping `<g>`) or when selected; the arrowhead follows the opacity.
  - [x] Label: double-clicking the edge or its label opens editing. `EdgeLabelRenderer` positions it at the `labelX`/`labelY` returned by `getSmoothStepPath` (no manual midpoint math). `components/canvas/edge-label.tsx` — `bg-elevated` pill; the input sits over an invisible copy of the text in one grid cell, so it grows with the text. Each keystroke → `updateEdgeData(id, { label })` → `replace` change → Liveblocks. Blur, `Enter`, or `Escape` closes. Empty label renders nothing at rest.
  - [x] The edge's `<g>` has `nopan` so double-clicking it doesn't zoom the canvas (React Flow's zoom filter skips `nopan` targets). Side effect: dragging from an edge doesn't pan the canvas.
  - [x] Verified: `tsc --noEmit`, eslint, `npm run build` clean. Edge rendering, hover, and label editing still need a manual browser check (needs `LIVEBLOCKS_SECRET_KEY`).

- 17 Canvas ergonomics (`context/feature-specs/17-canvas-ergonomic.md`):
  - [x] `components/canvas/canvas-controls.tsx` — `role="toolbar"` pill (same styling as the shape panel) at `bottom-6 left-6`, `z-20` so it stacks above the shape panel (`z-10`). Group 1: zoom out (`Minus`), fit view (`Maximize`), zoom in (`Plus`), wired to `useReactFlow()` with a 200ms animation (`ZOOM_DURATION_MS`); fit view keeps `maxZoom: 1` like the initial fit. Thin `w-px` divider. Group 2: undo/redo via Liveblocks `useUndo`/`useRedo`, disabled (40% opacity, no pointer events) when `useCanUndo`/`useCanRedo` is false.
  - [x] `hooks/use-keyboard-shortcuts.ts` — `useKeyboardShortcuts({ reactFlow, onUndo, onRedo })` adds a `keydown` listener on `window`: `+`/`=` zoom in, `-` zoom out, Cmd/Ctrl+Z undo, Cmd/Ctrl+Shift+Z and Cmd/Ctrl+Y redo. Ignored when the target is (inside) an input, textarea, select, or contenteditable, so node/edge label editing keeps native text undo.
  - [x] `canvas-flow.tsx` — calls the hook with `useReactFlow()` and Liveblocks `useUndo`/`useRedo`, and renders `<CanvasControls />`. Shape panel, node/edge rendering, and the Liveblocks setup unchanged.
  - [x] Verified: `tsc --noEmit`, eslint, `npm run build` clean. The control bar and shortcuts still need a manual browser check (needs `LIVEBLOCKS_SECRET_KEY`).

- 18 Starter templates (`context/feature-specs/18-starter-template.md`):
  - [x] `lib/canvas-edge.ts` — `DEFAULT_EDGE_OPTIONS` (custom edge type, `EDGE_COLOR` stroke, closed arrowhead) moved out of `canvas-flow.tsx`, which now imports it. Template edges spread it, so imported edges look like hand-drawn ones (these props are stored per edge, not applied at render).
  - [x] `components/editor/starter-templates.ts` — `CanvasTemplate` interface (`id`, `name`, `description`, `nodes: CanvasNode[]`, `edges: CanvasEdge[]`) and `CANVAS_TEMPLATES`: Microservices (8 nodes), CI/CD Pipeline (8, with a diamond gate), Event-Driven System (7, hexagon event bus). Helpers: `node(id, shape, label, colorName, x, y)` uses `DEFAULT_NODE_SIZES` and named `NODE_COLORS` fills; `edge(source, target, { label, from, to })` sets `sourceHandle`/`targetHandle` to node sides (default right → left). Without explicit handles React Flow would attach both ends to the first handle (top). Node/edge IDs are fixed and readable; whoever implements import must regenerate them to avoid collisions.
  - [x] `components/editor/template-preview.tsx` — `TemplatePreview`: SVG with a fixed 320×180 viewBox (scales to card width). Bounds come from node positions + sizes and are fitted with 16px padding, centered. Edges are straight lines between node centers (40% `EDGE_COLOR`), drawn under the nodes. Nodes use their shape (same outlines as `NodeShapeView`) with palette fill and the paired text color as stroke. No React Flow instance.
  - [x] `components/editor/starter-templates-modal.tsx` — `StarterTemplatesModal({ open, onOpenChange, onImport })` built on `EditorDialog` (new optional `className` prop, used here for `sm:max-w-3xl`). Scrollable (`ScrollArea`, viewport capped at 60vh) 1/2-column grid of `rounded-2xl` cards: preview, name, description, `Import` button → `onImport(template)` then close.
  - [x] Verified: `tsc --noEmit`, eslint, `npm run build` clean.

- [x] **Templates button** (user request, no spec):
  - `components/editor/templates-button.tsx` — navbar `Templates` button (`outline`, `sm`, `LayoutTemplate` icon) directly left of `Share`, workspace only. Opens `StarterTemplatesModal`. Disabled until the canvas has loaded.
  - The navbar is outside the Liveblocks room (`CanvasRoom` only wraps the canvas), so `components/editor/template-import-provider.tsx` (inside `EditorShell`) bridges them: the canvas registers an importer, and the button calls `importTemplate`. `canImport` is true only while an importer is registered.
  - `hooks/use-template-importer.ts` (called in `canvas-flow.tsx`) — import **appends**: nothing on the canvas is replaced. `lib/canvas-template.ts`: `getImportOrigin` puts the template 160px right of the existing diagram's bounds (top-aligned), or at the origin on an empty canvas. `instantiateTemplate` gives nodes fresh `generateNodeId` IDs and edges fresh `generateEdgeId` IDs (new in `lib/canvas-edge.ts`), remaps edge endpoints, and shifts positions. Nodes then edges go through `onNodesChange`/`onEdgesChange` `add` changes (→ Liveblocks Storage) inside `useHistory().pause()/resume()`, so one undo removes the whole import. Afterwards the view fits the imported nodes (`maxZoom: 1`, 300ms; runs two animation frames later so the nodes are rendered).
  - Verified: `tsc --noEmit`, eslint, `npm run build` clean. A script check on all three templates confirmed unique IDs across two imports, edges remapped to the new nodes, and the second import placed to the right of the first with no overlap. The button, modal, and live import still need a manual browser check (needs `LIVEBLOCKS_SECRET_KEY`).

## Next Up

- Add `LIVEBLOCKS_SECRET_KEY` to `.env.local` (and deployed envs), then manually verify the 07–17 flows in the browser (two signed-in sessions in the same room should see the same canvas; dropped shapes should appear for both).
- Live cursors, persistence.

## Open Questions

- Collaborator access (workspace + Shared sidebar list) now matches only the user's primary Clerk email, lowercased, per spec 08 (07 matched any of the user's emails). The invite API (09) stores emails trimmed and lowercased.
- Invites add a database row only; no email is sent to the invitee (spec 09 doesn't call for it). The owner isn't listed in the share dialog, which shows collaborators only.

## Architecture Decisions

- Route protection lives in `proxy.ts` as a `clerkMiddleware` callback that checks the auth env-var paths directly, not `createRouteMatcher`, because `createRouteMatcher` is deprecated in `@clerk/nextjs` 7. When API routes and Server Functions are added, they still call `auth()` / `auth.protect()` themselves (invariant 3: auth is enforced at every mutation boundary).
- `/api/*` routes skip the proxy's `auth.protect()`, so each handler must call `auth()` and return `401` itself. Any new API route has to do this, or it will be publicly reachable.
- API response shapes: success is `{ project }` / `{ projects }` / `{ collaborator }` / `{ collaborators }`; errors are `{ error: string }` with the matching status (400/401/403/404/409).
- Liveblocks auth uses access tokens (`prepareSession` + `session.allow(roomId)`), not ID tokens: project access lives in Postgres, so each token grants exactly the one room the DB check approved. Rooms are created private (`defaultAccesses: []`) on first auth.
- Project ID = Liveblocks room ID: the client generates `slug-suffix` and sends it as `id` on create. Workspaces live at `/editor/[roomId]`.
- Editor chrome (`EditorShell`) is rendered by each editor page, not a shared layout, so the workspace page can pass its project to the navbar. Project access for pages goes through `lib/project-access.ts`.
- Client components rendered by the editor layout must not call `usePathname()`/`useSearchParams()` outside `<Suspense>`: with Cache Components, doing so blocks prerendering of `/editor/[projectId]` and fails the build. `useProjectActions` reads `window.location.pathname` at submit time instead.
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up` were added to `.env.local` (they were missing; the spec assumes they exist). These are Clerk's standard variable names. They must also be set in every deployed environment.

## Session Notes

- 2026-11-27: The project is in an iCloud-synced Desktop folder. iCloud evicted files in `node_modules` (marked `dataless`), which broke `npx`/`node` with empty-file JSON parse errors and caused commands to hang. Fixed by deleting `node_modules` and running `npm install`, which also re-synced `package-lock.json`. To stop it happening again, move the repo out of iCloud-synced folders.
- `Project` type in `types/project.ts` is the UI view (`id`, `name`, `role: "owner" | "collaborator"`); `lib/projects.ts` maps Prisma rows into it.
- `lib/utils.ts` re-exports `cn` from the `cn` package (shadcn's drop-in replacement for clsx + tailwind-merge), as generated by `shadcn init`.
- Prisma config lives in `prisma7.config.ts` (loads `.env` via `dotenv/config`); the CLI picks it up automatically. Schema is multi-file: `prisma/schema.prisma` (generator + datasource) plus `prisma/models/*.prisma`.
- 2026-11-28: `DATABASE_URL` in `.env` and `.env.local` now uses `sslmode=verify-full` (was `require`). `pg` v8 already treated `require` as `verify-full` and printed a SECURITY WARNING on every connect; in `pg` v9, `require` will mean "encrypt but don't verify the certificate". Writing `verify-full` keeps today's behavior and removes the warning. Deployed environments must use the same setting. Verified: a direct `pg` connection to Prisma Postgres succeeds over SSL with no warning.
- Prisma 7 `migrate dev` does not run `generate`. Run `npx prisma generate` after schema changes. Because `app/generated/prisma` is gitignored, deploys must also run `prisma generate` before `next build`; nothing does this yet.
- 2026-11-29: iCloud had created untracked `* 2.tsx`/`* 2.md`/`* 2.json` duplicates (each byte-identical to an older commit) that broke `next build` typechecking. They were moved out of the repo. Stale `.next/dev/types` (left by `next dev` after a route rename) also break `next build`; delete that folder if it happens.
- 2026-11-29 (10): iCloud duplicates appeared again, this time in generated folders (`.next/dev/types/* 2.ts`, `app/generated/prisma/* 2.ts`), breaking `tsc`. Fixed by deleting `.next/dev/types` and regenerating the Prisma client. Same root cause: the repo lives in an iCloud-synced folder.
- shadcn style is `base-nova` (Base UI primitives via `@base-ui/react`, not Radix).
