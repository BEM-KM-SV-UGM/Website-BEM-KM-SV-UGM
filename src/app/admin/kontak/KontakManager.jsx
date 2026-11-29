"use client";

import { useState, useTransition } from "react";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import { saveSiteSettings } from "./actions";
import styles from "../faq/faq.module.css";

export default function KontakManager({ initialSettings, loadError }) {
  const [notice, setNotice] = useState(
    loadError ? { type: "error", text: loadError } : null
  );
  const [isPending, startTransition] = useTransition();

  const divisionList = BEM_DIVISIONS.includes(initialSettings.contact_division)
    ? BEM_DIVISIONS
    : [initialSettings.contact_division, ...BEM_DIVISIONS].filter(Boolean);

  const handleSave = (formData) => {
    setNotice(null);
    startTransition(async () => {
      const res = await saveSiteSettings(formData);
      setNotice(
        res?.error
          ? { type: "error", text: res.error }
          : { type: "success", text: "Pengaturan narahubung dan media sosial berhasil disimpan." }
      );
    });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kontak &amp; Media Sosial</h1>
          <p className={styles.sub}>
            Kelola narahubung WhatsApp, email resmi, dan tautan media sosial yang tampil di website.
          </p>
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

      <form action={handleSave}>
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Narahubung &amp; Media Partner</h2>
          </div>
          <div className={styles.formBody}>
            <label className={styles.label}>
              <span className={styles.required}>Nama Narahubung</span>
              <input
                className={styles.input}
                name="contact_name"
                defaultValue={initialSettings.contact_name}
                placeholder="Contoh: Bitha"
                required
              />
            </label>

            <label className={styles.label}>
              <span className={styles.required}>Staf Biro / Kementerian</span>
              <select
                className={styles.input}
                name="contact_division"
                defaultValue={initialSettings.contact_division}
                required
              >
                {divisionList.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.label}>
              <span className={styles.required}>Nomor WhatsApp / Link WhatsApp</span>
              <input
                className={styles.input}
                name="whatsapp_url"
                defaultValue={initialSettings.whatsapp_url}
                placeholder="081234567890 atau https://wa.me/6281234567890"
                required
              />
            </label>
          </div>
        </div>

        <div className={styles.card} style={{ marginTop: "var(--spacing-5)" }}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Email &amp; Media Sosial</h2>
          </div>
          <div className={styles.formBody}>
            <label className={styles.label}>
              <span className={styles.required}>Email Resmi</span>
              <input
                className={styles.input}
                name="email"
                type="email"
                defaultValue={initialSettings.email}
                placeholder="bemkm.sv@ugm.ac.id"
                required
              />
            </label>

            <label className={styles.label}>
              Instagram URL
              <input
                className={styles.input}
                name="instagram_url"
                type="url"
                defaultValue={initialSettings.instagram_url}
                placeholder="https://www.instagram.com/bemkmsvugm/"
              />
            </label>

            <label className={styles.label}>
              YouTube URL
              <input
                className={styles.input}
                name="youtube_url"
                type="url"
                defaultValue={initialSettings.youtube_url}
                placeholder="https://www.youtube.com/@..."
              />
            </label>

            <label className={styles.label}>
              TikTok URL
              <input
                className={styles.input}
                name="tiktok_url"
                type="url"
                defaultValue={initialSettings.tiktok_url}
                placeholder="https://www.tiktok.com/@bemkmsvugm"
              />
            </label>
          </div>

          <div className={styles.formFooter}>
            <span />
            <button type="submit" className={styles.btnPrimary} disabled={isPending}>
              {isPending ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
