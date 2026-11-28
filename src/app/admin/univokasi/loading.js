import styles from "../faq/faq.module.css";

export default function Loading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <div style={{ height: 28, width: 220, background: "var(--neutral-500)", borderRadius: "var(--radius-2)", marginBottom: 8 }} />
          <div style={{ height: 14, width: 340, background: "var(--neutral-400)", borderRadius: "var(--radius-1)" }} />
        </div>
      </div>
      <div style={{ background: "var(--neutral-100)", borderRadius: "var(--radius-4)", boxShadow: "var(--shadow-e1)", height: 280 }} />
      <div style={{ background: "var(--neutral-100)", borderRadius: "var(--radius-4)", boxShadow: "var(--shadow-e1)", height: 280 }} />
    </div>
  );
}
