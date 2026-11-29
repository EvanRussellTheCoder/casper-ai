# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- In progress

## Current Goal

- 07 Wire editor home (`context/feature-specs/07-wire-editor-home.md`): server-fetch owned + shared projects for the sidebar; `hooks/use-project-actions.ts` drives create (room ID = slug + short suffix, used as the project ID) / rename / delete against the project API; create navigates to the workspace, delete redirects to `/editor` when deleting the active workspace, otherwise refresh.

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

## Next Up

- Manually verify the 07 flows in the browser, then build the workspace canvas (Liveblocks room = project ID).

## Open Questions

- Collaborator emails are matched as stored, against the user's lowercased Clerk emails. The invite flow (not built yet) should store emails lowercased.

## Architecture Decisions

- Route protection lives in `proxy.ts` as a `clerkMiddleware` callback that checks the auth env-var paths directly, not `createRouteMatcher`, because `createRouteMatcher` is deprecated in `@clerk/nextjs` 7. When API routes and Server Functions are added, they still call `auth()` / `auth.protect()` themselves (invariant 3: auth is enforced at every mutation boundary).
- `/api/*` routes skip the proxy's `auth.protect()`, so each handler must call `auth()` and return `401` itself. Any new API route has to do this, or it will be publicly reachable.
- API response shapes: success is `{ project }` / `{ projects }`; errors are `{ error: string }` with the matching status (400/401/403/404/409).
- Project ID = Liveblocks room ID: the client generates `slug-suffix` and sends it as `id` on create. Workspaces live at `/editor/[projectId]`.
- Client components rendered by the editor layout must not call `usePathname()`/`useSearchParams()` outside `<Suspense>`: with Cache Components, doing so blocks prerendering of `/editor/[projectId]` and fails the build. `useProjectActions` reads `window.location.pathname` at submit time instead.
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up` were added to `.env.local` (they were missing; the spec assumes they exist). These are Clerk's standard variable names. They must also be set in every deployed environment.

## Session Notes

- 2026-11-27: The project is in an iCloud-synced Desktop folder. iCloud evicted files in `node_modules` (marked `dataless`), which broke `npx`/`node` with empty-file JSON parse errors and caused commands to hang. Fixed by deleting `node_modules` and running `npm install`, which also re-synced `package-lock.json`. To stop it happening again, move the repo out of iCloud-synced folders.
- `Project` type in `types/project.ts` is the UI view (`id`, `name`, `role: "owner" | "collaborator"`); `lib/projects.ts` maps Prisma rows into it.
- `lib/utils.ts` re-exports `cn` from the `cn` package (shadcn's drop-in replacement for clsx + tailwind-merge), as generated by `shadcn init`.
- Prisma config lives in `prisma7.config.ts` (loads `.env` via `dotenv/config`); the CLI picks it up automatically. Schema is multi-file: `prisma/schema.prisma` (generator + datasource) plus `prisma/models/*.prisma`.
- 2026-11-28: `DATABASE_URL` in `.env` and `.env.local` now uses `sslmode=verify-full` (was `require`). `pg` v8 already treated `require` as `verify-full` and printed a SECURITY WARNING on every connect; in `pg` v9, `require` will mean "encrypt but don't verify the certificate". Writing `verify-full` keeps today's behavior and removes the warning. Deployed environments must use the same setting. Verified: a direct `pg` connection to Prisma Postgres succeeds over SSL with no warning.
- Prisma 7 `migrate dev` does not run `generate`. Run `npx prisma generate` after schema changes. Because `app/generated/prisma` is gitignored, deploys must also run `prisma generate` before `next build`; nothing does this yet.
- shadcn style is `base-nova` (Base UI primitives via `@base-ui/react`, not Radix).
