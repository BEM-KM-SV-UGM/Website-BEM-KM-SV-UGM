"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { ArrowRightIcon } from "@solar-icons/react/line-duotone/arrow-right";
import Chip from "@/components/ui/Chip";
import { normalizeExternalPhotoUrl } from "@/lib/articleMedia";
import { RichArticleBlocks } from "@/lib/articleContent";
import ArticleShareModal from "./ArticleShareModal";
import styles from "./ArticleDetail.module.css";

function InstagramIcon() {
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
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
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
  const docPhotos = (Array.isArray(article.documentationPhotos) ? article.documentationPhotos : [])
    .slice(0, 6)
    .map(normalizeExternalPhotoUrl)
    .filter(Boolean);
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
              <InstagramIcon />
              <span>Bagikan ke IG Story</span>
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
              <InstagramIcon />
              <span>Bagikan ke IG Story</span>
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

          {/* Dokumentasi Foto Eksternal (maks 6, non-clickable, auto-layout) */}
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
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Dokumentasi ${article.title} ${idx + 1}`}
                      loading={idx < 2 ? "eager" : "lazy"}
                      decoding="async"
                      draggable={false}
                      className={styles.docImg}
                    />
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
    </div>
  );
}
