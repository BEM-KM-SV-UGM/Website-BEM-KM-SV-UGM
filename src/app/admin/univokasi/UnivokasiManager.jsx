"use client";

import { useState, useTransition } from "react";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { saveUnivokasiSection } from "./actions";
import styles from "../faq/faq.module.css";

const SECTIONS = [
  { key: "keluarga_mahasiswa", label: "Keluarga Mahasiswa (KM SV)" },
  { key: "badan_semi_otonom", label: "Badan Semi Otonom (BSO)" },
];

export default function UnivokasiManager({ initialRows, loadError }) {
  const [notice, setNotice] = useState(
    loadError ? { type: "error", text: loadError } : null
  );
  const [isPending, startTransition] = useTransition();

  const handleSave = (formData) => {
    setNotice(null);
    startTransition(async () => {
      const res = await saveUnivokasiSection(formData);
      setNotice(
        res?.error
          ? { type: "error", text: res.error }
          : { type: "success", text: "Konten berhasil disimpan." }
      );
    });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola Uni Vokasi</h1>
          <p className={styles.sub}>Perbarui informasi Keluarga Mahasiswa dan Badan Semi Otonom.</p>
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

      {SECTIONS.map(({ key, label }) => {
        const existing = initialRows.find((r) => r.section === key)?.content || {};
        return (
          <div key={key} className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>{label}</h2>
            </div>
            <form action={handleSave}>
              <input type="hidden" name="section" value={key} />
              <div className={styles.formBody}>
                <label className={styles.label}>
                  <span className={styles.required}>Judul</span>
                  <input className={styles.input} name="title" defaultValue={existing.title || label} required />
                </label>
                <label className={styles.label}>
                  Deskripsi
                  <textarea className={styles.textarea} name="description" rows={3} defaultValue={existing.description || ""} />
                </label>
                <label className={styles.label}>
                  Tautan Eksternal (Opsional)
                  <input className={styles.input} name="external_url" type="url" placeholder="https://..." defaultValue={existing.external_url || ""} />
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
        );
      })}
    </div>
  );
}
