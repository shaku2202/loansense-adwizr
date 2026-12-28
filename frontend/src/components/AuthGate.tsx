"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/lib/session";
import { useIsBrowserReady } from "@/lib/storage";
import { Skeleton } from "./ui";

/** Every page except the login screen needs a session. The backend enforces the same rule. */
export default function AuthGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const [session] = useSession();
  const ready = useIsBrowserReady();
  const isPublic = pathname === "/login";
  const mustLogIn = ready && !session && !isPublic;

  useEffect(() => {
    if (mustLogIn) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [mustLogIn, pathname, router]);

  if (isPublic || (ready && session)) return children;
  return <Skeleton className="h-64 w-full" />;
}
