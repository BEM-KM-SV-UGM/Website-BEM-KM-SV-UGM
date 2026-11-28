import styles from "./admin-page.module.css";

export default function Loading() {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ height: 32, width: 180, maxWidth: "100%", background: "var(--neutral-500)", borderRadius: "var(--radius-2)", marginBottom: 8 }} />
          <div style={{ height: 16, width: 300, maxWidth: "100%", background: "var(--neutral-400)", borderRadius: "var(--radius-1)" }} />
        </div>
      </div>
      <div className={styles.statGrid}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ background: "var(--neutral-100)", borderRadius: "var(--radius-4)", padding: "var(--spacing-6)", boxShadow: "var(--shadow-e1)", height: 100 }} />
        ))}
      </div>
    </div>
  );
}
