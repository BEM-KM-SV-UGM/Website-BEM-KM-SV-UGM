"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { ArrowRightIcon } from "@solar-icons/react/line-duotone/arrow-right";
import Chip from "@/components/ui/Chip";
import { normalizeExternalPhotoUrl } from "@/lib/articleMedia";
import { RichArticleBlocks } from "@/lib/articleContent";
import ArticleShareModal from "./ArticleShareModal";
import styles from "./ArticleDetail.module.css";

function ShareIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

// Card kecil khusus sidebar "Baca Lainnya" — hanya dipakai di halaman ini
function SidebarCard({ article }) {
  const chips =
    article.divisions?.length > 0
      ? article.divisions
      : [article.ministry, article.division].filter(Boolean);

  return (
    <div className={styles.sidebarCard}>
      <div className={styles.sidebarCardImage}>
        <Image
          src={article.thumbnail}
          alt={article.title}
          fill
          sizes="(max-width: 768px) 100vw, 430px"
          loading="eager"
          quality={75}
          className={styles.sidebarCardImg}
        />
      </div>
      <div className={styles.sidebarCardBody}>
        {chips.length > 0 && (
          <div className={styles.sidebarCardChips}>
            {chips.length === 1 ? (
              <Chip variant="warning">{chips[0]}</Chip>
            ) : (
              <div className={styles.chipsMarquee}>
                <div className={styles.chipsTrack}>
                  {chips.map((chip, index) => (
                    <Chip key={`a-${index}`} variant="warning">
                      {chip}
                    </Chip>
                  ))}
                  {chips.map((chip, index) => (
                    <Chip key={`b-${index}`} variant="warning" aria-hidden="true">
                      {chip}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <h3 className={styles.sidebarCardTitle}>{article.title}</h3>
        <p className={styles.sidebarCardExcerpt}>{article.excerpt}</p>
        <Link href={`/vokasipedia/${article.slug}`} className={styles.sidebarCardLink}>
          <span>Selengkapnya</span>
          <ArrowRightIcon size={16} />
        </Link>
      </div>
    </div>
  );
}

export default function ArticleDetail({ article }) {
  const [shareOpen, setShareOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const touchStartXRef = useRef(null);

  const externalDocPhotos = (
    Array.isArray(article?.documentationPhotos) ? article.documentationPhotos : []
  )
    .slice(0, 6)
    .map(normalizeExternalPhotoUrl)
    .filter(Boolean);
  const hasRealHeader =
    Boolean(article?.thumbnail) &&
    !String(article.thumbnail).includes("/images/news/placeholder.svg");
  const docPhotos = Array.from(
    new Set([...(hasRealHeader ? [article.thumbnail] : []), ...externalDocPhotos])
  );

  const openLightbox = (idx) => {
    if (typeof window !== "undefined" && window.innerWidth <= 1024) return;
    setZoomed(false);
    setLightboxIndex(idx);
  };

  const closeLightbox = () => {
    setZoomed(false);
    setLightboxIndex(null);
  };

  const goNextPhoto = () => {
    setZoomed(false);
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % docPhotos.length));
  };

  const goPrevPhoto = () => {
    setZoomed(false);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + docPhotos.length) % docPhotos.length
    );
  };

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setZoomed(false);
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight" && docPhotos.length > 1) {
        setZoomed(false);
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % docPhotos.length));
      } else if (e.key === "ArrowLeft" && docPhotos.length > 1) {
        setZoomed(false);
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + docPhotos.length) % docPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, docPhotos.length]);

  if (!article) {
    return (
      <div className="container" style={{ padding: "var(--spacing-8) 0" }}>
        <p>Artikel tidak ditemukan.</p>
        <Link href="/vokasipedia">Kembali ke VokasiPedia</Link>
      </div>
    );
  }

  const chips =
    article.divisions?.length > 0
      ? article.divisions
      : [article.ministry, article.division].filter(Boolean);
  const involvedPeople = Array.isArray(article.involvedPeople) ? article.involvedPeople : [];
  const related = article.relatedArticles ?? [];

  const galleryCountClass =
    docPhotos.length === 1
      ? styles.docGridSingle
      : docPhotos.length >= 5
      ? styles.docGridThree
      : styles.docGridTwo;

  return (
    <div className={styles.page}>
      {/* ── Hero Image full-width (1 gambar landscape) ── */}
      <div className={styles.heroWrapper}>
        <Image
          src={article.thumbnail}
          alt={article.title}
          fill
          priority
          loading="eager"
          quality={82}
          sizes="(max-width: 768px) 100vw, 1440px"
          className={styles.heroImage}
        />
      </div>

      {/* ── Layout 2 kolom ── */}
      <div className={`container ${styles.layout}`}>
        {/* Kolom kiri: konten artikel */}
        <article className={styles.mainContent}>
          {/* Top navigation (desktop: Kembali + Bagikan ke IG Story sejajar) */}
          <div className={styles.topActions}>
            <Link href="/vokasipedia" className={styles.backBtn}>
              <ArrowLeftIcon size={18} className={styles.backBtnIcon} aria-hidden="true" />
              <span>Kembali</span>
            </Link>

            <button
              type="button"
              className={`${styles.shareBtn} ${styles.shareBtnDesktop}`}
              onClick={() => setShareOpen(true)}
            >
              <ShareIcon />
              <span>Bagikan Artikel</span>
            </button>
          </div>

          {/* Chips kementerian / biro (desktop wrap, mobile 1 baris running jika > 1) */}
          {chips.length > 0 && (
            <>
              <div className={`${styles.chips} ${styles.chipsDesktop}`}>
                {chips.map((chip) => (
                  <Chip key={chip} variant="warning">
                    {chip}
                  </Chip>
                ))}
              </div>

              <div className={styles.chipsMobile}>
                {chips.length === 1 ? (
                  <Chip variant="warning">{chips[0]}</Chip>
                ) : (
                  <div className={styles.chipsMarquee}>
                    <div className={styles.chipsTrack}>
                      {chips.map((chip, index) => (
                        <Chip key={`m-a-${index}`} variant="warning">
                          {chip}
                        </Chip>
                      ))}
                      {chips.map((chip, index) => (
                        <Chip key={`m-b-${index}`} variant="warning" aria-hidden="true">
                          {chip}
                        </Chip>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Judul — H-3 */}
          <h1 className={styles.title}>{article.title}</h1>

          {/* Metadata penulis, tanggal & aksi bagikan khusus mobile */}
          <div className={styles.metaBar}>
            <p className={styles.author}>
              Penulis: <span>{article.author}</span>
              {article.date && (
                <>
                  {" · "}
                  <time dateTime={article.date}>
                    {new Date(article.date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                </>
              )}
            </p>

            <button
              type="button"
              className={`${styles.shareBtn} ${styles.shareBtnMobile}`}
              onClick={() => setShareOpen(true)}
            >
              <ShareIcon />
              <span>Bagikan Artikel</span>
            </button>
          </div>

          {/* Isi artikel — mendukung bold, italic, list, numbering, heading, kutipan, & link */}
          <div className={styles.content}>
            <RichArticleBlocks content={article.content} />
          </div>

          {/* Section Pihak yang Terlibat (di bawah body artikel agar artikel tidak terasa terskip) */}
          {involvedPeople.length > 0 && (
            <section className={styles.involvedSection} aria-label="Pihak yang terlibat">
              <h2 className={styles.involvedTitle}>Pihak yang Terlibat</h2>
              <ul className={styles.involvedList}>
                {involvedPeople.map((person, idx) => (
                  <li key={`${person.name}-${idx}`} className={styles.involvedItem}>
                    <span className={styles.involvedName}>{person.name}</span>
                    <span className={styles.involvedSep} aria-hidden="true">|</span>
                    <span className={styles.involvedDivision}>{person.division}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Dokumentasi Foto (header default + eksternal, dapat diperbesar) */}
          {docPhotos.length > 0 && (
            <section className={styles.docSection} aria-label="Dokumentasi Kegiatan">
              <div className={styles.docHead}>
                <h2 className={styles.docTitle}>Dokumentasi Kegiatan</h2>
                <span className={styles.docCount}>{docPhotos.length} foto</span>
              </div>
              <div
                className={`${styles.docGrid} ${galleryCountClass}`}
                onContextMenu={(e) => e.preventDefault()}
              >
                {docPhotos.map((src, idx) => (
                  <figure key={`${src}-${idx}`} className={styles.docItem}>
                    <button
                      type="button"
                      className={styles.docTrigger}
                      onClick={() => openLightbox(idx)}
                      aria-label={`Perbesar foto dokumentasi ${idx + 1} dari ${docPhotos.length}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`Dokumentasi ${article.title} ${idx + 1}`}
                        loading={idx < 2 ? "eager" : "lazy"}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className={styles.docImg}
                      />
                      <span className={styles.docExpandBadge} aria-hidden="true">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="15 3 21 3 21 9" />
                          <polyline points="9 21 3 21 3 15" />
                          <line x1="21" y1="3" x2="14" y2="10" />
                          <line x1="3" y1="21" x2="10" y2="14" />
                        </svg>
                      </span>
                    </button>
                  </figure>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Kolom kanan: sidebar Baca Lainnya */}
        {related.length > 0 && (
          <aside className={styles.sidebar}>
            <h2 className={styles.sidebarTitle}>Baca Lainnya</h2>
            <div className={styles.sidebarList}>
              {related.map((rel) => (
                <SidebarCard key={rel.id} article={rel} />
              ))}
            </div>
          </aside>
        )}
      </div>

      <ArticleShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        article={article}
      />

      {lightboxIndex !== null &&
        docPhotos[lightboxIndex] &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.lightboxBackdrop}
            role="dialog"
            aria-modal="true"
            aria-label="Galeri foto dokumentasi"
            onClick={closeLightbox}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div
              className={styles.lightboxShell}
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                if (e.touches.length === 1 && !zoomed) {
                  touchStartXRef.current = e.touches[0].clientX;
                }
              }}
              onTouchEnd={(e) => {
                if (touchStartXRef.current === null || docPhotos.length <= 1 || zoomed) return;
                const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(deltaX) >= 48) {
                  if (deltaX < 0) goNextPhoto();
                  else goPrevPhoto();
                }
              }}
            >
              <header className={styles.lightboxTopBar}>
                <div className={styles.lightboxMeta}>
                  <span className={styles.lightboxCounter}>
                    {lightboxIndex + 1} / {docPhotos.length}
                  </span>
                  <span className={styles.lightboxTitle}>{article.title}</span>
                </div>

                <div className={styles.lightboxTopActions}>
                  <button
                    type="button"
                    className={`${styles.lightboxIconBtn} ${zoomed ? styles.lightboxIconBtnActive : ""}`}
                    onClick={() => setZoomed((prev) => !prev)}
                    aria-label={zoomed ? "Perkecil tampilan foto" : "Perbesar tampilan foto"}
                    title={zoomed ? "Reset zoom" : "Perbesar"}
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
                      <circle cx="11" cy="11" r="7" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      <line x1="8" y1="11" x2="14" y2="11" />
                      {!zoomed && <line x1="11" y1="8" x2="11" y2="14" />}
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={styles.lightboxIconBtn}
                    onClick={closeLightbox}
                    aria-label="Tutup galeri"
                    title="Tutup (Esc)"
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
              </header>

              <div className={styles.lightboxBody}>
                {docPhotos.length > 1 && (
                  <button
                    type="button"
                    className={`${styles.lightboxNavBtn} ${styles.lightboxPrevDesktop}`}
                    onClick={goPrevPhoto}
                    aria-label="Foto sebelumnya"
                  >
                    <ArrowLeftIcon size={18} />
                  </button>
                )}

                <div className={styles.lightboxStage}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={docPhotos[lightboxIndex]}
                    src={docPhotos[lightboxIndex]}
                    alt={`Dokumentasi ${article.title} ${lightboxIndex + 1}`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onClick={() => setZoomed((prev) => !prev)}
                    className={`${styles.lightboxImg} ${zoomed ? styles.lightboxImgZoomed : ""}`}
                  />
                </div>

                {docPhotos.length > 1 && (
                  <button
                    type="button"
                    className={`${styles.lightboxNavBtn} ${styles.lightboxNextDesktop}`}
                    onClick={goNextPhoto}
                    aria-label="Foto berikutnya"
                  >
                    <ArrowRightIcon size={18} />
                  </button>
                )}
              </div>

              {docPhotos.length > 1 && (
                <div className={styles.lightboxFilmstripWrap}>
                  <div className={styles.lightboxFilmstrip} role="tablist" aria-label="Pilih foto">
                    {docPhotos.map((src, idx) => {
                      const active = idx === lightboxIndex;
                      return (
                        <button
                          key={`thumb-${src}-${idx}`}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`Lihat foto ${idx + 1}`}
                          onClick={() => openLightbox(idx)}
                          className={`${styles.lightboxThumbBtn} ${
                            active ? styles.lightboxThumbActive : ""
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt=""
                            referrerPolicy="no-referrer"
                            draggable={false}
                            className={styles.lightboxThumbImg}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
