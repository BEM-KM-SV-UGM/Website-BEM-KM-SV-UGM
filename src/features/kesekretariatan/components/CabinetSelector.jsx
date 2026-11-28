"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import styles from "./Kesekretariatan.module.css";

export default function CabinetSelector({ cabinets = [], currentSlug }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (cabinets.length <= 1) return null;

  const current = cabinets.find((c) => c.slug === currentSlug) || cabinets[0];

  const handleSelect = (c) => {
    setOpen(false);
    if (typeof window !== "undefined") {
      const url = c.active
        ? "/kesekretariatan"
        : `/kesekretariatan?kabinet=${encodeURIComponent(c.slug)}`;
      window.location.href = url;
    }
  };

  return (
    <div className={styles.cabinetDropdown} ref={ref}>
      <button
        type="button"
        className={styles.cabinetDropdownTrigger}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {current?.logo && (
          <Image
            src={current.logo}
            alt={`Logo ${current.name}`}
            width={20}
            height={20}
            className={styles.cabinetDropdownLogo}
          />
        )}
        <span className={styles.cabinetDropdownLabel}>
          {current?.name}
          {current?.active ? " — Aktif" : ` (${current?.period})`}
        </span>
        <svg
          className={`${styles.cabinetDropdownChevron} ${open ? styles.cabinetDropdownChevronOpen : ""}`}
          width="12" height="8" viewBox="0 0 12 8" fill="none"
          aria-hidden="true"
        >
          <path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <ul className={styles.cabinetDropdownMenu} role="listbox">
          {cabinets.map((c) => (
            <li
              key={c.slug}
              role="option"
              aria-selected={c.slug === currentSlug}
              className={`${styles.cabinetDropdownItem} ${c.slug === currentSlug ? styles.cabinetDropdownItemActive : ""}`}
              onClick={() => handleSelect(c)}
            >
              {c.logo && (
                <Image
                  src={c.logo}
                  alt={`Logo ${c.name}`}
                  width={28}
                  height={28}
                  className={styles.cabinetDropdownItemLogo}
                />
              )}
              <span className={styles.cabinetDropdownItemText}>
                <span className={styles.cabinetDropdownItemName}>{c.name}</span>
                <span className={styles.cabinetDropdownItemPeriod}>
                  {c.period}{c.active ? " · Aktif" : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
