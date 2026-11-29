"use client";

import { usePathname } from "next/navigation";

export default function PublicShell({ navbar, footer, children }) {
  if (usePathname().startsWith("/admin")) return children;

  return (
    <>
      {navbar}
      <main className="publicMain">{children}</main>
      {footer}
    </>
  );
}
