import styles from "../loading.module.css";

export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Memuat panel admin">
      <div className={styles.titleSkeleton} style={{ marginBottom: 16 }} />
      <div className={styles.subSkeleton} style={{ marginBottom: 24 }} />
      <div className={styles.grid}>
        <div className={styles.cardSkeleton} />
        <div className={styles.cardSkeleton} />
        <div className={styles.cardSkeleton} />
      </div>
    </div>
  );
}
