"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import styles from "./TopProgressBar.module.css";

export default function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(0);

  const trickleTimerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const safetyTimerRef = useRef(null);
  const activeRef = useRef(false);

  const clearTimers = () => {
    if (trickleTimerRef.current) clearInterval(trickleTimerRef.current);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    trickleTimerRef.current = null;
    hideTimerRef.current = null;
    safetyTimerRef.current = null;
  };

  const finish = () => {
    window.dispatchEvent(new CustomEvent("bem:route-end"));
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();
    setProgress(100);
    setFading(true);
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
      setFading(false);
      setProgress(0);
    }, 300);
  };

  const start = () => {
    clearTimers();
    activeRef.current = true;
    window.dispatchEvent(new CustomEvent("bem:route-start"));
    setFading(false);
    setVisible(true);
    setProgress(18);

    trickleTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 50 ? 12 : prev < 75 ? 5 : 2;
        return Math.min(88, prev + step);
      });
    }, 180);

    // Pengaman agar bar tidak tersangkut jika navigasi dibatalkan
    safetyTimerRef.current = setTimeout(finish, 10000);
  };

  // Selesaikan animasi setiap kali route / query berubah
  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleClick = (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = e.target.closest("a[href]");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        const currentUrl = new URL(window.location.href);
        if (nextUrl.origin !== currentUrl.origin) return;
        if (
          nextUrl.pathname === currentUrl.pathname &&
          nextUrl.search === currentUrl.search
        ) {
          return;
        }
        start();
      } catch {
        // Abaikan URL tidak valid
      }
    };

    const handlePopState = () => {
      start();
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);
    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  return (
    <div className={`${styles.track} ${fading ? styles.trackFading : ""}`} aria-hidden="true">
      <div
        className={styles.bar}
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  );
}
