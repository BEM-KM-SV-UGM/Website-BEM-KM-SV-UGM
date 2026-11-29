"use client";

import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import { DEFAULT_CARD_NOTE } from "../services/aduan.service";
import styles from "./AduanVokasi.module.css";

function ExternalArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={styles.cardBtnArrow}
    >
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </svg>
  );
}

export default function AduanVokasiClient({ links = [] }) {
  const cards = links.map((item, idx) => ({
    key: item.id || item.type || `form-${idx}`,
    type: item.type || `form-${idx + 1}`,
    code: String(idx + 1).padStart(2, "0"),
    title: item.title,
    description: item.description || "",
    note: String(item.note || "").trim() || DEFAULT_CARD_NOTE,
    btnLabel: "Buka Formulir",
    formUrl: item.form_url?.trim() || null,
  }));

  return (
    <>
      {/* ---- Hero ---- */}
      <section className={styles.heroSection} aria-label="Aduan Vokasi">
        <div className="container">
          <div className={styles.heroText}>
            <Chip variant="primary">Layanan Mahasiswa</Chip>
            <h1 className={styles.heroTitle}>Aduan Vokasi</h1>
            <p className={styles.heroDesc}>
              Akses layanan aspirasi mahasiswa, survei kepuasan, dan pengaduan
              advokasi Sekolah Vokasi UGM. Suaramu penting bagi kami.
            </p>
          </div>
        </div>
      </section>

      {/* ---- Cards ---- */}
      <section className={styles.cardsSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Pilih Layanan</h2>
            <p className={styles.sectionSubtitle}>
              Pilih kanal layanan yang sesuai dengan kebutuhanmu di Sekolah Vokasi UGM.
            </p>
          </div>

          {cards.length === 0 ? (
            <p style={{ color: "var(--neutral-800)", margin: 0 }}>
              Belum ada layanan formulir yang aktif saat ini.
            </p>
          ) : (
            <div className={styles.cardsGrid}>
              {cards.map((card) => (
                <article
                  key={card.key}
                  id={card.type}
                  className={styles.card}
                  style={{ scrollMarginTop: "96px" }}
                >
                  <div className={styles.cardHeader}>
                    <span className={styles.cardIndex} aria-hidden="true">
                      {card.code}
                    </span>
                  </div>

                  <div className={styles.cardBody}>
                    <h3 className={styles.cardTitle}>{card.title}</h3>
                    {card.description && (
                      <p className={styles.cardDesc}>{card.description}</p>
                    )}

                    {card.note && (
                      <div className={styles.cardNote}>
                        <p className={styles.cardNoteText}>{card.note}</p>
                      </div>
                    )}
                  </div>

                  <div className={styles.cardFooter}>
                    {card.formUrl ? (
                      <Button
                        href={card.formUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="primary"
                        size="md"
                        className={styles.cardBtn}
                      >
                        <span className={styles.cardBtnContent}>
                          <span>{card.btnLabel}</span>
                          <ExternalArrowIcon />
                        </span>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="md"
                        disabled
                        className={styles.cardBtn}
                      >
                        Form belum tersedia
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
