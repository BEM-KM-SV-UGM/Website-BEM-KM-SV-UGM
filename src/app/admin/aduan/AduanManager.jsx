"use client";

import { useState, useTransition } from "react";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { saveAduanLink } from "./actions";
import styles from "../faq/faq.module.css";

const DEFAULTS = [
  { type: "survey", label: "Survei Kepuasan", title: "Survei Kepuasan Mahasiswa", description: "", form_url: "" },
  { type: "report", label: "Laporan Ketidaknyamanan", title: "Laporan Ketidaknyamanan", description: "", form_url: "" },
];

export default function AduanManager({ initialLinks, loadError }) {
  const [notice, setNotice] = useState(
    loadError ? { type: "error", text: loadError } : null
  );
  const [isPending, startTransition] = useTransition();

  const items = DEFAULTS.map((d) => ({
    ...d,
    ...initialLinks.find((l) => l.type === d.type),
  }));

  const handleSave = (formData) => {
    setNotice(null);
    startTransition(async () => {
      const res = await saveAduanLink(formData);
      setNotice(
        res?.error
          ? { type: "error", text: res.error }
          : { type: "success", text: "Tautan berhasil disimpan." }
      );
    });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola Aduan Vokasi</h1>
          <p className={styles.sub}>Kelola tautan Google Forms untuk survei kepuasan dan laporan ketidaknyamanan.</p>
        </div>
      </div>

      {notice && (
        <p
          className={notice.type === "error" ? styles.errorBanner : styles.successBanner}
          role="alert"
        >
          {notice.type === "error" ? (
            <DangerTriangleIcon size={18} aria-hidden="true" />
          ) : (
            <CheckCircleIcon size={18} aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </p>
      )}

      {items.map((item) => (
        <div key={item.type} className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>{item.label}</h2>
          </div>
          <form action={handleSave}>
            <input type="hidden" name="type" value={item.type} />
            <div className={styles.formBody}>
              <label className={styles.label}>
                <span className={styles.required}>Judul</span>
                <input className={styles.input} name="title" defaultValue={item.title} required />
              </label>
              <label className={styles.label}>
                Deskripsi
                <textarea className={styles.textarea} name="description" rows={2} defaultValue={item.description || ""} />
              </label>
              <label className={styles.label}>
                <span className={styles.required}>URL Google Forms</span>
                <input className={styles.input} name="form_url" type="url" placeholder="https://forms.gle/..." defaultValue={item.form_url} required />
              </label>
            </div>
            <div className={styles.formFooter}>
              <span />
              <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                {isPending ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      ))}
    </div>
  );
}
