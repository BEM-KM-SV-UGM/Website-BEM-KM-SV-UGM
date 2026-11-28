import Image from "next/image";
import Chip from "@/components/ui/Chip";
import CabinetSelector from "./CabinetSelector";
import styles from "./Kesekretariatan.module.css";

export default function CabinetProfile({ cabinet, cabinets = [] }) {
  if (!cabinet) return null;

  const chipVariant = cabinet.active ? "success" : "warning";

  return (
    <section
      id="kabinet"
      className={`container ${styles.profileSection}`}
      style={{ scrollMarginTop: "96px" }}
      aria-label="Profil Kabinet"
    >
      <div className={styles.profileGrid}>
        <div className={styles.logoWrapper}>
          {cabinet.logo ? (
            <Image
              src={cabinet.logo}
              alt={`Logo ${cabinet.name}`}
              width={280}
              height={280}
              priority
              className={styles.profileLogo}
            />
          ) : (
            <div className={styles.logoPlaceholder} />
          )}
        </div>

        <div className={styles.profileDetails}>
          {/* Badge row: chip+periode kiri, dropdown kanan */}
          <div className={styles.badgeRow}>
            <div className={styles.badgeMeta}>
              {cabinet.status && (
                <Chip variant={chipVariant}>
                  {cabinet.status}
                </Chip>
              )}
              <span className={styles.periodText}>
                Periode {cabinet.period ?? cabinet.year}
              </span>
            </div>

            {cabinets.length > 1 && (
              <CabinetSelector cabinets={cabinets} currentSlug={cabinet.slug} />
            )}
          </div>

          <h1 className={styles.profileTitle}>{cabinet.name}</h1>
          <p className={styles.profileDesc}>{cabinet.description}</p>
        </div>
      </div>
    </section>
  );
}
