import styles from "./loading.module.css";

export default function KesekretariatanLoading() {
  return (
    <div className={styles.wrap} aria-busy="true" aria-label="Memuat halaman kesekretariatan">
      <div className={styles.heroSkeleton}>
        <div className={styles.heroBtnSkeleton} />
      </div>

      <section className={`container ${styles.profileSection}`}>
        <div className={styles.profileTop}>
          <div className={`${styles.shimmer} ${styles.selectorSkeleton}`} />
        </div>

        <div className={styles.profileGrid}>
          <div className={`${styles.shimmer} ${styles.logoSkeleton}`} />
          <div className={styles.profileText}>
            <div className={`${styles.shimmer} ${styles.titleSkeleton}`} />
            <div className={`${styles.shimmer} ${styles.lineFull}`} />
            <div className={`${styles.shimmer} ${styles.line94}`} />
            <div className={`${styles.shimmer} ${styles.line88}`} />
            <div className={`${styles.shimmer} ${styles.line68}`} />
          </div>
        </div>
      </section>

      <section className={`container ${styles.vmSection}`}>
        <div className={`${styles.shimmer} ${styles.sectionTitleSkeleton}`} />
        <div className={`${styles.shimmer} ${styles.visionSkeleton}`} />
        <div className={styles.missionGrid}>
          <div className={`${styles.shimmer} ${styles.missionCardSkeleton}`} />
          <div className={`${styles.shimmer} ${styles.missionCardSkeleton}`} />
        </div>
      </section>
    </div>
  );
}
