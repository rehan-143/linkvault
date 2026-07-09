"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="border-b border-border bg-surface-raised">
      <div className="mx-auto flex h-14 max-w-shell items-center justify-between px-4 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-ink">
          <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-accent text-xs font-bold text-white">
            LV
          </span>
          LinkVault
        </Link>
        <div className="flex items-center gap-4">
          {session?.user?.name && (
            <span className="hidden text-sm text-ink-muted sm:inline">{session.user.name}</span>
          )}
          <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
