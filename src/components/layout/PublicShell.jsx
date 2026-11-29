"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import styles from "./PublicShell.module.css";

function scrollToTopInstant() {
  if (typeof window === "undefined" || window.location.hash) return;
  try {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  } catch {
    window.scrollTo(0, 0);
  }
}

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
    scrollToTopInstant();
  }, [isAdmin]);

  useLayoutEffect(() => {
    if (isAdmin) return;
    scrollToTopInstant();
  }, [isAdmin, pathname]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setAnimateEnter(true);
    if (!isAdmin) {
      scrollToTopInstant();
      const raf = requestAnimationFrame(scrollToTopInstant);
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
  }, [isAdmin, pathname]);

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
