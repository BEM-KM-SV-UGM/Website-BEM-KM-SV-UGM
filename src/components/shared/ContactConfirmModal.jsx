"use client";

import { useEffect } from "react";
import Image from "next/image";
import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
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
  contacts,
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

  const aduanContact = contacts?.aduan || {
    key: "aduan",
    badge: "Aduan & Aspirasi",
    name: contactName || "Narahubung BEM KM SV",
    division: contactDivision || "BEM KM SV UGM",
    whatsappUrl: whatsappUrl || "#",
  };

  const medpartContact = contacts?.medpart || null;
  const contactList = medpartContact ? [aduanContact, medpartContact] : [aduanContact];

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
        <div className={styles.header}>
          <div>
            <h2 id="contact-dialog-title" className={styles.title}>
              Narahubung WhatsApp
            </h2>
            <p id="contact-dialog-desc" className={styles.desc}>
              Pilih kontak resmi BEM KM SV UGM sesuai keperluan Anda
            </p>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Tutup dialog"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.contactList}>
          {contactList.map((item) => (
            <a
              key={item.key}
              href={item.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.contactCard}
              onClick={onClose}
            >
              <div className={styles.avatar} aria-hidden={!item.avatarUrl}>
                {item.avatarUrl ? (
                  <Image
                    src={item.avatarUrl}
                    alt={`Foto ${item.name}`}
                    fill
                    sizes="40px"
                    loading="eager"
                    className={styles.avatarImg}
                  />
                ) : (
                  getInitials(item.name)
                )}
              </div>
              <div className={styles.contactInfo}>
                <div className={styles.contactTop}>
                  <strong className={styles.contactName}>{item.name}</strong>
                  <span className={styles.contactTag}>{item.badge}</span>
                </div>
                <span className={styles.contactDivision}>{item.division}</span>
              </div>
              <ArrowRightUpIcon size={18} className={styles.chatArrow} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
