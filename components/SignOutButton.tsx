"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm transition-colors hover:border-accent"
    >
      Cerrar sesión
    </button>
  );
}
