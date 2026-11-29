import { clerkMiddleware } from "@clerk/nextjs/server";

/** Auth pages are the only public routes; they come from Clerk's env vars. */
const publicPaths = [
  process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL,
  process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL,
].filter((path): path is string => Boolean(path));

function isPublicPath(pathname: string): boolean {
  return publicPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

/**
 * API route handlers enforce auth themselves so they can return a JSON `401`.
 * `auth.protect()` would answer signed-out API requests with a `404` instead.
 */
function isApiPath(pathname: string): boolean {
  return pathname === "/api" || pathname.startsWith("/api/");
}

// Protect every page by default; only the sign-in and sign-up paths are public.
export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;
  if (!isPublicPath(pathname) && !isApiPath(pathname)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
