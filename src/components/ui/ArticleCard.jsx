import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Chip from './Chip';
import styles from './ArticleCard.module.css';

export default function ArticleCard({
  image,
  imageAlt = 'Thumbnail artikel',
  chips = ['Kementerian Sosial Masyarakat', 'Biro Pengembangan Sumber Daya'],
  title = 'Pekan Olahraga Vokasi dan Vocational Art',
  excerpt = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do...',
  date,
  href = '#',
  actionLabel = 'Selengkapnya',
  className = '',
  children,
  ...props
}) {
  const isClickable = Boolean(href && href !== '#');
  const combinedClassName = `${styles.card} ${isClickable ? styles.cardClickable : ''} ${className}`.trim();

  // Konversi chips menjadi array jika berupa string tunggal
  const chipList = Array.isArray(chips) ? chips : [chips];
  const formattedDate = date
    ? new Date(date).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <article className={combinedClassName} {...props}>
      {/* Area Gambar / Thumbnail */}
      <div className={styles.imageWrapper}>
        {image ? (
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            loading="eager"
            quality={78}
            className={styles.image}
          />
        ) : (
          <div className={styles.placeholderImage}>
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.placeholderIcon}
            >
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            <span className={styles.placeholderText}>Foto Kegiatan</span>
          </div>
        )}
      </div>

      {/* Konten Card */}
      <div className={styles.body}>
        {/* Chips Keterangan Biro / Kementerian (single-line marquee jika > 1 agar judul card sejajar) */}
        {chipList.length > 0 && (
          <div className={styles.chipsRow}>
            {chipList.length === 1 ? (
              <Chip variant="warning">{chipList[0]}</Chip>
            ) : (
              <div className={styles.chipsMarquee}>
                <div className={styles.chipsTrack}>
                  {chipList.map((chip, index) => (
                    <Chip key={`a-${index}`} variant="warning">
                      {chip}
                    </Chip>
                  ))}
                  {chipList.map((chip, index) => (
                    <Chip key={`b-${index}`} variant="warning" aria-hidden="true">
                      {chip}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Judul Artikel */}
        <h3 className={styles.title}>{title}</h3>

        {/* Kutipan / Excerpt */}
        {excerpt && <p className={styles.excerpt}>{excerpt}</p>}

        {/* Custom children jika diperlukan */}
        {children}

        {/* Action Link: Selengkapnya ↗ */}
        <div className={`${styles.footer} ${formattedDate ? styles.footerWithDate : ''}`}>
          {formattedDate && (
            <time className={styles.date} dateTime={date}>
              {formattedDate}
            </time>
          )}
          <Link
            href={href}
            className={`${styles.actionLink} ${isClickable ? styles.stretchedLink : ''}`}
          >
            <span>{actionLabel}</span>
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
              className={styles.actionIcon}
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
