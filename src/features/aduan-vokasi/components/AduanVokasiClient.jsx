"use client";

import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import styles from "./AduanVokasi.module.css";

const TYPE_META = {
  survey: {
    code: "01",
    label: "Survei Kepuasan",
    chipVariant: "primary",
    defaultTitle: "Survei Kepuasan Mahasiswa",
    defaultDesc:
      "Survei berkala untuk mengukur kepuasan mahasiswa Sekolah Vokasi terhadap fasilitas kampus, kebijakan akademik, serta kinerja BEM KM SV UGM.",
    note: "Data responden dijamin kerahasiaannya dan digunakan untuk perbaikan layanan mahasiswa.",
    btnLabel: "Isi Form Survei",
    btnVariant: "primary",
  },
  report: {
    code: "02",
    label: "Laporan Ketidaknyamanan",
    chipVariant: "warning",
    defaultTitle: "Aduan & Aspirasi Mahasiswa",
    defaultDesc:
      "Layanan penerimaan aspirasi, pengaduan fasilitas, kendala biaya kuliah/UKT, dan advokasi akademik mahasiswa Sekolah Vokasi UGM.",
    note: "Aduan akan ditindaklanjuti langsung oleh Kementerian Advokasi dan Kesejahteraan Mahasiswa.",
    btnLabel: "Kirim Aduan",
    btnVariant: "outline",
  },
};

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

          <div className={styles.cardsGrid}>
            {cards.map((card) => (
              <article
                key={card.type}
                id={card.type}
                className={styles.card}
                style={{ scrollMarginTop: "96px" }}
              >
                <div className={styles.cardHeader}>
                  <Chip variant={card.chipVariant}>{card.label}</Chip>
                  <span className={styles.cardIndex} aria-hidden="true">
                    {card.code}
                  </span>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{card.title}</h3>
                  <p className={styles.cardDesc}>{card.description}</p>

                  <div className={styles.cardNote}>
                    <p className={styles.cardNoteText}>{card.note}</p>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  {card.formUrl ? (
                    <Button
                      href={card.formUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant={card.btnVariant}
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
                      variant={card.btnVariant}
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
        </div>
      </section>
    </>
  );
}
