import styles from "./loading.module.css";

export default function VokasipediaLoading() {
  return (
    <div className={styles.wrap} aria-busy="true" aria-label="Memuat VokasiPedia">
      <div className={styles.heroSkeleton} />

      <div className={`container ${styles.body}`}>
        <div className={styles.toolbar}>
          <div className={`${styles.shimmer} ${styles.searchSkeleton}`} />
          <div className={`${styles.shimmer} ${styles.filterSkeleton}`} />
        </div>

        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className={styles.card}>
              <div className={`${styles.shimmer} ${styles.cardThumb}`} />
              <div className={styles.cardContent}>
                <div className={`${styles.shimmer} ${styles.cardChip}`} />
                <div className={`${styles.shimmer} ${styles.cardTitle1}`} />
                <div className={`${styles.shimmer} ${styles.cardTitle2}`} />
                <div className={`${styles.shimmer} ${styles.cardLine}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
