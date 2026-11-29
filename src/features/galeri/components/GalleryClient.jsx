"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Chip from "@/components/ui/Chip";
import { GalleryIcon } from "@solar-icons/react/line-duotone/gallery";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { ArrowRightIcon } from "@solar-icons/react/line-duotone/arrow-right";
import styles from "./Gallery.module.css";

export default function GalleryClient({ items = [], categories = [] }) {
  const [activeCategory, setActiveCategory] = useState(null); // null = Semua
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const touchStartXRef = useRef(null);

  const hasUncategorized = items.some((item) => !item.category_id);

  const filtered =
    activeCategory === null
      ? items
      : activeCategory === "uncategorized"
        ? items.filter((item) => !item.category_id)
        : items.filter((item) => item.category_id === activeCategory);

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
    if (lightboxIndex === null) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const handler = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft" && filtered.length > 1) prevPhoto();
      if (e.key === "ArrowRight" && filtered.length > 1) nextPhoto();
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.removeEventListener("keydown", handler);
    };
  }, [lightboxIndex, filtered.length, closeLightbox, prevPhoto, nextPhoto]);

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
          {(categories.length > 0 || hasUncategorized) && (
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
              {hasUncategorized && (
                <button
                  type="button"
                  className={`${styles.filterChip} ${
                    activeCategory === "uncategorized" ? styles.filterChipActive : ""
                  }`}
                  onClick={() => setActiveCategory("uncategorized")}
                >
                  Uncategorized
                </button>
              )}
            </div>
          )}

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
                    sizes="(max-width: 480px) 50vw, (max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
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

      {/* ---- Gallery View Lightbox ---- */}
      {lightboxIndex !== null &&
        filtered[lightboxIndex] &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.lightbox}
            role="dialog"
            aria-modal="true"
            aria-label="Galeri foto"
            onClick={closeLightbox}
            onTouchStart={(e) => {
              if (e.touches.length === 1) {
                touchStartXRef.current = e.touches[0].clientX;
              }
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null || filtered.length <= 1) return;
              const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(deltaX) >= 48) {
                if (deltaX < 0) nextPhoto();
                else prevPhoto();
              }
            }}
          >
            <div className={styles.lightboxTopBar} onClick={(e) => e.stopPropagation()}>
              <span className={styles.lightboxCounter}>
                {lightboxIndex + 1} / {filtered.length}
              </span>
              <button
                type="button"
                className={styles.lightboxClose}
                onClick={closeLightbox}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div className={styles.lightboxStage} onClick={(e) => e.stopPropagation()}>
              {filtered.length > 1 && (
                <button
                  type="button"
                  className={`${styles.lightboxNav} ${styles.lightboxPrev}`}
                  onClick={prevPhoto}
                  aria-label="Foto sebelumnya"
                >
                  <ArrowLeftIcon size={18} />
                </button>
              )}

              <div className={styles.lightboxInner}>
                <Image
                  key={filtered[lightboxIndex].id}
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

              {filtered.length > 1 && (
                <button
                  type="button"
                  className={`${styles.lightboxNav} ${styles.lightboxNext}`}
                  onClick={nextPhoto}
                  aria-label="Foto berikutnya"
                >
                  <ArrowRightIcon size={18} />
                </button>
              )}
            </div>

            {filtered.length > 1 && (
              <div className={styles.lightboxBottomBar} onClick={(e) => e.stopPropagation()}>
                <div className={styles.lightboxFilmstrip} role="tablist" aria-label="Pilih foto">
                  {filtered.map((item, idx) => {
                    const active = idx === lightboxIndex;
                    return (
                      <button
                        key={`strip-${item.id}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Lihat ${item.name}`}
                        onClick={() => setLightboxIndex(idx)}
                        className={`${styles.lightboxThumbBtn} ${
                          active ? styles.lightboxThumbActive : ""
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image_url}
                          alt=""
                          className={styles.lightboxThumbImg}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
