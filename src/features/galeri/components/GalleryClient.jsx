"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Chip from "@/components/ui/Chip";
import { GalleryIcon } from "@solar-icons/react/line-duotone/gallery";
import styles from "./Gallery.module.css";

export default function GalleryClient({ items = [], categories = [] }) {
  const [activeCategory, setActiveCategory] = useState(null); // null = Semua
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filtered =
    activeCategory === null
      ? items
      : items.filter((item) => item.category_id === activeCategory);

  // Lightbox keyboard nav
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const prevPhoto = useCallback(
    () => setLightboxIndex((i) => (i === 0 ? filtered.length - 1 : i - 1)),
    [filtered.length]
  );
  const nextPhoto = useCallback(
    () => setLightboxIndex((i) => (i === filtered.length - 1 ? 0 : i + 1)),
    [filtered.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handler = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prevPhoto();
      if (e.key === "ArrowRight") nextPhoto();
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handler);
    };
  }, [lightboxIndex, closeLightbox, prevPhoto, nextPhoto]);

  // Tutup lightbox saat filter berubah
  useEffect(() => {
    setLightboxIndex(null);
  }, [activeCategory]);

  const catName = (id) =>
    categories.find((c) => c.id === id)?.name || null;

  return (
    <>
      {/* ---- Hero ---- */}
      <section className={styles.heroSection} aria-label="Galeri">
        <div className="container">
          <div className={styles.heroText}>
            <Chip variant="primary">Dokumentasi</Chip>
            <h1 className={styles.heroTitle}>Galeri Kegiatan</h1>
            <p className={styles.heroDesc}>
              Dokumentasi foto berbagai kegiatan, program, dan momen berharga
              BEM KM SV UGM bersama mahasiswa Sekolah Vokasi UGM.
            </p>
          </div>
        </div>
      </section>

      {/* ---- Gallery ---- */}
      <section className={styles.gallerySection}>
        <div className="container">
          {/* Filter bar */}
          {categories.length > 0 && (
            <div className={styles.filterBar} role="group" aria-label="Filter kategori">
              <span className={styles.filterLabel}>Kategori:</span>
              <button
                type="button"
                className={`${styles.filterChip} ${activeCategory === null ? styles.filterChipActive : ""}`}
                onClick={() => setActiveCategory(null)}
              >
                Semua
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`${styles.filterChip} ${activeCategory === cat.id ? styles.filterChipActive : ""}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {/* Grid masonry */}
          {filtered.length === 0 ? (
            <div className={styles.emptyState} role="status">
              <span className={styles.emptyIcon} aria-hidden="true">
                <GalleryIcon size={48} />
              </span>
              <p className={styles.emptyText}>
                {items.length === 0
                  ? "Belum ada foto di galeri."
                  : "Belum ada foto di kategori ini."}
              </p>
            </div>
          ) : (
            <div className={styles.grid}>
              {filtered.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles.gridItem}
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Lihat foto: ${item.name}`}
                >
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    width={600}
                    height={400}
                    loading={idx < 8 ? "eager" : "lazy"}
                    className={styles.gridImg}
                    sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                  />
                  <div className={styles.gridOverlay} aria-hidden="true">
                    <div className={styles.gridOverlayText}>
                      {item.name}
                      {catName(item.category_id) && (
                        <span className={styles.gridOverlayCat}>
                          {catName(item.category_id)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---- Lightbox ---- */}
      {lightboxIndex !== null && filtered[lightboxIndex] && (
        <>
          {/* Nav arrows */}
          {filtered.length > 1 && (
            <>
              <button
                type="button"
                className={`${styles.lightboxNav} ${styles.lightboxPrev}`}
                onClick={prevPhoto}
                aria-label="Foto sebelumnya"
              >
                ‹
              </button>
              <button
                type="button"
                className={`${styles.lightboxNav} ${styles.lightboxNext}`}
                onClick={nextPhoto}
                aria-label="Foto berikutnya"
              >
                ›
              </button>
            </>
          )}

          {/* Backdrop */}
          <div
            className={styles.lightbox}
            role="dialog"
            aria-modal="true"
            aria-label="Lightbox foto"
            onClick={closeLightbox}
          >
            <div
              className={styles.lightboxInner}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className={styles.lightboxClose}
                onClick={closeLightbox}
                aria-label="Tutup"
              >
                ×
              </button>
              <Image
                src={filtered[lightboxIndex].image_url}
                alt={filtered[lightboxIndex].name}
                width={1200}
                height={900}
                className={styles.lightboxImg}
                priority
              />
              {filtered[lightboxIndex].name && (
                <p className={styles.lightboxCaption}>
                  {filtered[lightboxIndex].name}
                  {catName(filtered[lightboxIndex].category_id) && (
                    <> · {catName(filtered[lightboxIndex].category_id)}</>
                  )}
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
