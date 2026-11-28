import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";

async function RootRedirect(): Promise<null> {
  const { isAuthenticated, redirectToSignIn } = await auth();
  if (!isAuthenticated) {
    return redirectToSignIn();
  }
  redirect("/editor");
}

export default function Home() {
  return (
    <Suspense>
      <RootRedirect />
    </Suspense>
  );
}
