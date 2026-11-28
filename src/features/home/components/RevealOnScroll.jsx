"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./RevealOnScroll.module.css";

/**
 * Pembungkus animasi entrance saat elemen masuk viewport.
 *
 * Pemakaian di dalam children (server/client component sama saja):
 *   <div data-reveal="up">…</div>        → fade + naik
 *   <div data-reveal="left|right|zoom">  → arah lain
 *   <div data-reveal="stagger">…</div>   → anak-anaknya muncul bergantian
 *   style={{ "--reveal-delay": "150ms" }} → jeda tambahan
 *
 * Elemen baru disembunyikan setelah JS siap (class .ready), jadi konten
 * tetap tampil normal jika JavaScript gagal dimuat.
 */
export default function RevealOnScroll({ children }) {
  const rootRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const targets = Array.from(root.querySelectorAll("[data-reveal]"));

    // Browser lama / reduced motion: tampilkan langsung tanpa animasi.
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.setAttribute("data-revealed", ""));
      return undefined;
    }

    setReady(true);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} className={`${styles.root} ${ready ? styles.ready : ""}`}>
      {children}
    </div>
  );
}
