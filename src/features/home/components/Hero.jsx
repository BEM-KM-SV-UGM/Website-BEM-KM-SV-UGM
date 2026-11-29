"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { homeContent } from "../data/home";
import ContactConfirmModal from "@/components/shared/ContactConfirmModal";
import styles from "./Hero.module.css";
import { ArrowRightUpIcon } from '@solar-icons/react/line-duotone/arrow-right-up'
import ArticleCard from "@/components/ui/ArticleCard";

// Ikon panah keluar (↗) untuk button "Layanan Aduan Vokasi".
function ExternalArrowIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// Jumlah kolom gradasi hero (7 kiri + 2 tengah + 7 kanan, simetris).
const COLUMN_COUNT = 16;

// Progress scroll 0 → 1 (0 saat hero masih di puncak viewport, 1 saat
// hero habis terlewat) disimpan sebagai CSS variable --parallax pada section,
// dipakai CSS module untuk menggerakkan penutup biru secara parallax.
export default function Hero({ whatsappUrl, contactName, contactDivision }) {
  const heroRef = useRef(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const contactHref = whatsappUrl || siteConfig.whatsappUrl;

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;

    let raf = null;
    const update = () => {
      raf = null;
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
      hero.style.setProperty("--parallax", progress.toFixed(4));
    };

    const onScroll = () => {
      if (raf === null) raf = requestAnimationFrame(update);
    };

    // Spotlight lembut mengikuti kursor (hanya perangkat dengan mouse).
    let pointerRaf = null;
    let pointer = { x: 0, y: 0 };
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const applyPointer = () => {
      pointerRaf = null;
      hero.style.setProperty("--mx", `${pointer.x}px`);
      hero.style.setProperty("--my", `${pointer.y}px`);
    };
    const onPointerMove = (event) => {
      const rect = hero.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (pointerRaf === null) pointerRaf = requestAnimationFrame(applyPointer);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    if (finePointer) hero.addEventListener("pointermove", onPointerMove);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      hero.removeEventListener("pointermove", onPointerMove);
      if (raf !== null) cancelAnimationFrame(raf);
      if (pointerRaf !== null) cancelAnimationFrame(pointerRaf);
    };
  }, []);

  return (
    <section className={styles.hero} ref={heroRef}>
      {/* Latar animasi: grid halus, aurora blob, dan spotlight kursor */}
      <div className={styles.bg} aria-hidden="true">
        <div className={styles.bgGrid} />
        <span className={`${styles.blob} ${styles.blob1}`} />
        <span className={`${styles.blob} ${styles.blob2}`} />
        <span className={`${styles.blob} ${styles.blob3}`} />
        <div className={styles.spotlight} />
        <span className={`${styles.spark} ${styles.spark1}`} />
        <span className={`${styles.spark} ${styles.spark2}`} />
        <span className={`${styles.spark} ${styles.spark3}`} />
        <span className={`${styles.spark} ${styles.spark4}`} />
        <span className={`${styles.spark} ${styles.spark5}`} />
      </div>

      <div className={`container ${styles.inner}`}>
        {/* Brand: logo + nama + subtitle */}
        <div className={styles.brand}>
          <Image
            src="/icons/Logo.webp"
            alt="Logo BEM KM SV UGM"
            width={48}
            height={48}
            className={styles.logo}
            priority
          />
          <div className={styles.brandText}>
            <span className={styles.brandTitle}><strong>Badan Eksekutif Mahasiswa</strong></span>
            <span className={styles.brandSubtitle}>
              Keluarga Mahasiswa Sekolah Vokasi Universitas Gadjah Mada
            </span>
          </div>
        </div>

        {/* Judul utama (H-2): bagian tebal di tengah kalimat */}
        <h1 className={styles.heading}>
          Katalisator <strong>Perubahan &amp; Ruang Kolaborasi</strong> Mahasiswa
          Vokasi UGM
        </h1>

        <p className={styles.subtitle}>{homeContent.hero.subtitle}</p>

        <div className={styles.actions}>
          <Button
            type="button"
            variant="outline"
            size="md"
            className={styles.cta}
            onClick={() => setContactModalOpen(true)}
          >
            <span className={styles.ctaInner}>
              <span>Narahubung &amp; Media Partner</span>
            </span>
          </Button>
          <Button
            href="/aduan-vokasi"
            variant="primary"
            size="md"
            className={styles.cta}
          >
            <span className={styles.ctaInner}>
              <span>Layanan Aduan Vokasi</span>
              <ArrowRightUpIcon size={18} aria-hidden="true" />
            </span>
          </Button>
        </div>
      </div>

      {/* ini artikelllll */}
      {/* <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "var(--spacing-6)",
        }}
      >
        <ArticleCard
          image="/images/news/pose.jpg"
          imageAlt="Kegiatan PORVO"
          chips={["Kementerian Sosial Masyarakat", "Biro Pengembangan Sumber Daya"]}
          title="Pekan Olahraga Vokasi dan Vocational Art"
          excerpt="Lorem ipsum dolor sit amet, consectetur adipiscing elit..."
          href="/vokasipedia/pekan-olahraga-vokasi"
        />

        <ArticleCard
          image="/images/news/pose.jpg"
          imageAlt="Kegiatan PORVO"
          chips={["Kementerian Sosial Masyarakat", "Biro Pengembangan Sumber Daya"]}
          title="Artikel Kedua"
          excerpt="Lorem ipsum dolor sit amet, consectetur adipiscing elit..."
          href="/vokasipedia/artikel-kedua"
        />

        <ArticleCard
          image="/images/news/pose.jpg"
          imageAlt="Kegiatan PORVO"
          chips={["Kementerian Sosial Masyarakat", "Biro Pengembangan Sumber Daya"]}
          title="Artikel Ketiga"
          excerpt="Lorem ipsum dolor sit amet, consectetur adipiscing elit..."
          href="/vokasipedia/artikel-ketiga"
        />
      </div> */}
      {/* Gradasi kolom (pengganti public/hero/gradation.png, murni CSS)
          + penutup biru solid parallax */}
      <div className={styles.visual} aria-hidden="true">
        <div className={styles.columns}>
          {Array.from({ length: COLUMN_COUNT }, (_, i) => (
            <span
              key={i}
              className={styles.column}
              style={{ "--d": Math.abs(i - (COLUMN_COUNT - 1) / 2) - 0.5 }}
            />
          ))}
        </div>
        <div className={styles.sheen} />
        <div className={styles.closing}>
          <span className={styles.scrollCue}>
            <ChevronDownIcon />
          </span>
        </div>
      </div>
      <ContactConfirmModal
        open={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        contactName={contactName}
        contactDivision={contactDivision}
        whatsappUrl={contactHref}
      />
    </section>
  );
}
