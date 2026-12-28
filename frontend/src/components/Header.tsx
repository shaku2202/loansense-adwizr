"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import Brand from "./Brand";
import { useSession } from "@/lib/session";
import { clearStoredState } from "@/lib/storage";

export default function Header() {
  const pathname = usePathname();
  const [session] = useSession();
  const links = [
    { href: "/", label: "Home" },
    { href: "/apply", label: "Check loan" },
    { href: "/compare", label: "Compare" },
    { href: "/history", label: "History" },
    ...(session?.user.role === "REVIEWER" ? [{ href: "/reviewer", label: "Reviewer" }] : []),
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 sm:px-6">
        <Link href="/" className="flex min-h-16 items-center" aria-label="LoanSense by Adwizr, home">
          <Brand />
        </Link>
        {session && (
          <>
            <div className="order-2 flex items-center gap-3 sm:order-3">
              <span className="flex items-center gap-2 text-sm font-bold">
                <span className="flex size-9 items-center justify-center rounded-full bg-brand-700 text-white" aria-hidden>
                  {session.user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-28 truncate">{session.user.name.split(" ")[0]}</span>
              </span>
              <button type="button" className="flex size-11 items-center justify-center rounded-xl text-muted hover:text-foreground" onClick={clearStoredState} aria-label="Log out" title="Log out">
                <LogOut className="size-4" aria-hidden />
              </button>
            </div>
            <nav aria-label="Main" className="order-3 flex w-full justify-between gap-1 pb-2 sm:order-2 sm:ml-auto sm:w-auto sm:pb-0">
              {links.map((link) => (
                <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={`flex min-h-11 flex-1 items-center justify-center rounded-xl px-2 text-sm font-semibold whitespace-nowrap sm:flex-none sm:px-3 ${pathname === link.href ? "bg-brand-500/15 text-accent" : "text-muted hover:text-foreground"}`}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
