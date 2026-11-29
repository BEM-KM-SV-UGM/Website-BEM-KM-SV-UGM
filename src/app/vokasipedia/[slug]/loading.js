import styles from "./loading.module.css";

export default function ArticleDetailLoading() {
  return (
    <div className={styles.wrap} aria-busy="true" aria-label="Memuat artikel">
      <div className={styles.heroSkeleton} />

      <div className={`container ${styles.layout}`}>
        <div className={styles.main}>
          <div className={styles.topRow}>
            <div className={`${styles.shimmer} ${styles.backSkeleton}`} />
            <div className={`${styles.shimmer} ${styles.shareSkeleton}`} />
          </div>

          <div className={`${styles.shimmer} ${styles.chipSkeleton}`} />

          <div className={styles.titleGroup}>
            <div className={`${styles.shimmer} ${styles.titleLine1}`} />
            <div className={`${styles.shimmer} ${styles.titleLine2}`} />
          </div>

          <div className={`${styles.shimmer} ${styles.metaSkeleton}`} />

          <div className={styles.paragraphGroup}>
            <div className={`${styles.shimmer} ${styles.lineFull}`} />
            <div className={`${styles.shimmer} ${styles.line96}`} />
            <div className={`${styles.shimmer} ${styles.line92}`} />
            <div className={`${styles.shimmer} ${styles.line78}`} />
          </div>

          <div className={styles.paragraphGroup}>
            <div className={`${styles.shimmer} ${styles.lineFull}`} />
            <div className={`${styles.shimmer} ${styles.line94}`} />
            <div className={`${styles.shimmer} ${styles.line86}`} />
            <div className={`${styles.shimmer} ${styles.line64}`} />
          </div>
        </div>

        <aside className={styles.sidebar} aria-hidden="true">
          <div className={`${styles.shimmer} ${styles.sidebarTitleSkeleton}`} />
          <div className={`${styles.shimmer} ${styles.sidebarCardSkeleton}`} />
          <div className={`${styles.shimmer} ${styles.sidebarCardSkeleton}`} />
        </aside>
      </div>
    </div>
  );
}
