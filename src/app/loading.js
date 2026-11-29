import styles from "./loading.module.css";

export default function PublicLoading() {
  return (
    <div className={styles.wrap} aria-busy="true" aria-label="Memuat halaman">
      <div className={styles.heroSkeleton} />
      <div className={`container ${styles.body}`}>
        <div className={styles.titleSkeleton} />
        <div className={styles.subSkeleton} />
        <div className={styles.grid}>
          <div className={styles.cardSkeleton} />
          <div className={styles.cardSkeleton} />
          <div className={styles.cardSkeleton} />
        </div>
      </div>
    </div>
  );
}
