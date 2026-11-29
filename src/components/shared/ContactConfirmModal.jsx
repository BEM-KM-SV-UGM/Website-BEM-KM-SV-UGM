"use client";

import { useEffect } from "react";
import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import styles from "./ContactConfirmModal.module.css";

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "N";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function ContactConfirmModal({
  open,
  onClose,
  contactName,
  contactDivision,
  whatsappUrl,
}) {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const displayName = contactName || "Narahubung BEM KM SV";
  const displayDivision = contactDivision || "BEM KM SV UGM";

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-dialog-title"
      aria-describedby="contact-dialog-desc"
    >
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <div className={styles.topRow}>
          <Chip variant="primary">Narahubung Resmi</Chip>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Tutup dialog konfirmasi"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <h2 id="contact-dialog-title" className={styles.title}>
          Lanjutkan ke WhatsApp?
        </h2>
        <p id="contact-dialog-desc" className={styles.desc}>
          Anda akan diarahkan ke chat WhatsApp narahubung resmi BEM KM SV UGM untuk
          keperluan informasi, kerja sama, maupun media partner.
        </p>

        <div className={styles.contactCard}>
          <div className={styles.avatar} aria-hidden="true">
            {getInitials(displayName)}
          </div>
          <div className={styles.contactInfo}>
            <span className={styles.contactLabel}>Narahubung</span>
            <strong className={styles.contactName}>{displayName}</strong>
            <span className={styles.contactDivision}>{displayDivision}</span>
          </div>
        </div>

        <div className={styles.actions}>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            className={styles.actionBtn}
          >
            Batal
          </Button>
          <Button
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            size="md"
            onClick={onClose}
            className={`${styles.actionBtn} ${styles.confirmBtn}`}
          >
            <span className={styles.confirmInner}>
              <span>Lanjut ke WhatsApp</span>
              <ArrowRightUpIcon size={18} aria-hidden="true" />
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
