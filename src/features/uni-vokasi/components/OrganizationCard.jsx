import Image from "next/image";
import Chip from "@/components/ui/Chip";
import styles from "./OrganizationCard.module.css";

export default function OrganizationCard({
  shortName,
  name,
  logo,
  instagramHandle,
  instagramUrl,
}) {
  const isClickable = Boolean(instagramUrl);

  return (
    <article className={`${styles.card} ${isClickable ? styles.cardClickable : ""}`}>
      <div className={styles.logoArea}>
        <div className={styles.logoFrame}>
          <Image
            src={logo}
            alt={`Logo ${shortName || name}`}
            fill
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 240px"
            loading="eager"
            unoptimized
            className={styles.logoImg}
          />
        </div>
      </div>

      <div className={styles.body}>
        {shortName && (
          <div className={styles.chipRow}>
            <Chip variant="warning">{shortName}</Chip>
          </div>
        )}

        <h3 className={styles.title}>{name}</h3>

        <div className={styles.footer}>
          {isClickable ? (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.actionLink} ${styles.stretchedLink}`}
              aria-label={`Kunjungi Media Sosial ${shortName || name} (${instagramHandle || ""})`}
            >
              <span>Kunjungi Media Sosial</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={styles.actionIcon}
              >
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </a>
          ) : (
            <span className={styles.unavailable}>Media sosial belum tersedia</span>
          )}
        </div>
      </div>
    </article>
  );
}
