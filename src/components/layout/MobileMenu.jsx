"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/config/navigation";
import styles from "./MobileMenu.module.css";

function isActive(pathname, href) {
  const path = pathname || "/";
  if (href === "/") return path === "/" || path === "/index";
  return path === href || path.startsWith(`${href}/`);
}

export default function MobileMenu({ onOpenContact }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Tutup menu setiap kali halaman berganti.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Tutup dengan tombol Escape & kunci scroll body saat menu terbuka.
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={`${styles.toggle} ${open ? styles.toggleOpen : ""}`}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
        onClick={() => setOpen((previous) => !previous)}
      >
        <span className={`${styles.burger} ${open ? styles.burgerOpen : ""}`} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {open ? (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} aria-hidden="true" />
          <nav id="mobile-nav" className={styles.menu} aria-label="Navigasi mobile">
            {navigation.map((item) =>
              item.children?.length ? (
                <div key={item.href} className={styles.subGroup}>
                  <span className={styles.subGroupLabel}>{item.label}</span>
                  {item.children.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className={`${styles.link} ${styles.subLink} ${
                        isActive(pathname, sub.href) ? styles.linkActive : ""
                      }`}
                      onClick={() => setOpen(false)}
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.link} ${isActive(pathname, item.href) ? styles.linkActive : ""}`}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              )
            )}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenContact?.();
              }}
              className={styles.contactBtn}
            >
              Narahubung (WhatsApp)
            </button>
          </nav>
        </>
      ) : null}
    </div>
  );
}
