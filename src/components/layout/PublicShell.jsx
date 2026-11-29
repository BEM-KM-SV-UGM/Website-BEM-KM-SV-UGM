"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import styles from "./PublicShell.module.css";

export default function PublicShell({ navbar, footer, children }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isFirstRender = useRef(true);
  const [animateEnter, setAnimateEnter] = useState(false);

  useEffect(() => {
    if (isAdmin) return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setAnimateEnter(true);
  }, [pathname]);

  if (isAdmin) return children;

  return (
    <>
      {navbar}
      <main className="publicMain">
        <div
          key={animateEnter ? pathname : "initial"}
          className={animateEnter ? styles.stageEnter : undefined}
        >
          {children}
        </div>
      </main>
      {footer}
    </>
  );
}
