"use client";

import Chip from "@/components/ui/Chip";
import { ChatSquareCallIcon } from "@solar-icons/react/bold-duotone/chat-square-call";
import { Chart2Icon } from "@solar-icons/react/bold-duotone/chart-2";
import { ShieldWarningIcon } from "@solar-icons/react/bold-duotone/shield-warning";
import { InfoCircleIcon } from "@solar-icons/react/line-duotone/info-circle";
import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
import styles from "./AduanVokasi.module.css";

const TYPE_META = {
  survey: {
    label: "Survei Kepuasan",
    Icon: Chart2Icon,
    iconClass: "iconSurvey",
    chipVariant: "primary",
    defaultTitle: "Survei Kepuasan Mahasiswa",
    defaultDesc:
      "Survei berkala untuk mengukur kepuasan mahasiswa Sekolah Vokasi terhadap fasilitas kampus, kebijakan akademik, serta kinerja BEM KM SV UGM.",
    note: "Data responden dijamin kerahasiaannya dan digunakan untuk perbaikan layanan mahasiswa.",
    btnLabel: "Isi Form Survei",
    btnVariant: "",
  },
  report: {
    label: "Laporan Ketidaknyamanan",
    Icon: ShieldWarningIcon,
    iconClass: "iconReport",
    chipVariant: "warning",
    defaultTitle: "Aduan & Aspirasi Mahasiswa",
    defaultDesc:
      "Layanan penerimaan aspirasi, pengaduan fasilitas, kendala biaya kuliah/UKT, dan advokasi akademik mahasiswa Sekolah Vokasi UGM.",
    note: "Aduan akan ditindaklanjuti langsung oleh Kementerian Advokasi dan Kesejahteraan Mahasiswa.",
    btnLabel: "Kirim Aduan",
    btnVariant: "cardBtnSecondary",
  },
};

export default function AduanVokasiClient({ links = [] }) {
  // Merge DB data dengan fallback defaults
  const cards = Object.entries(TYPE_META).map(([type, meta]) => {
    const db = links.find((l) => l.type === type) || {};
    return {
      type,
      ...meta,
      title: db.title || meta.defaultTitle,
      description: db.description || meta.defaultDesc,
      formUrl: db.form_url || null,
    };
  });

  return (
    <>
      {/* ---- Hero ---- */}
      <section className={styles.heroSection} aria-label="Aduan Vokasi">
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <Chip variant="primary">Layanan Mahasiswa</Chip>
            <h1 className={styles.heroTitle}>Aduan Vokasi</h1>
            <p className={styles.heroDesc}>
              Akses layanan aspirasi mahasiswa, survei kepuasan, dan pengaduan
              advokasi Sekolah Vokasi UGM. Suaramu penting bagi kami.
            </p>
          </div>

          <div className={styles.heroIllustration} aria-hidden="true">
            <ChatSquareCallIcon size={88} />
          </div>
        </div>
      </section>

      {/* ---- Cards ---- */}
      <section className={styles.cardsSection}>
        <div className="container">
          <h2 className={styles.sectionLabel}>Pilih Layanan</h2>
          <div className={styles.cardsGrid}>
            {cards.map((card) => {
              const CardIcon = card.Icon;
              return (
                <div
                  key={card.type}
                  id={card.type}
                  className={styles.card}
                  style={{ scrollMarginTop: "96px" }}
                >
                  {/* Icon */}
                  <div
                    className={`${styles.cardIcon} ${styles[card.iconClass]}`}
                    aria-hidden="true"
                  >
                    <CardIcon size={26} />
                  </div>

                  {/* Body */}
                  <div className={styles.cardBody}>
                    <Chip variant={card.chipVariant}>{card.label}</Chip>
                    <h3 className={styles.cardTitle}>{card.title}</h3>
                    <p className={styles.cardDesc}>{card.description}</p>

                    {/* Note box */}
                    <div className={styles.cardNote}>
                      <InfoCircleIcon size={18} className={styles.cardNoteIcon} aria-hidden="true" />
                      <p className={styles.cardNoteText}>{card.note}</p>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className={styles.cardFooter}>
                    {card.formUrl ? (
                      <a
                        href={card.formUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${styles.cardBtn} ${styles[card.btnVariant] || ""}`}
                      >
                        <span>{card.btnLabel}</span>
                        <ArrowRightUpIcon size={18} aria-hidden="true" />
                      </a>
                    ) : (
                      <span
                        className={`${styles.cardBtn} ${styles[card.btnVariant] || ""}`}
                        style={{ opacity: 0.45, cursor: "not-allowed", pointerEvents: "none" }}
                      >
                        Form belum tersedia
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
