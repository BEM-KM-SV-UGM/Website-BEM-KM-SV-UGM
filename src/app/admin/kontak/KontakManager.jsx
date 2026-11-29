"use client";

import { useRef, useState, useTransition } from "react";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { PaperclipIcon } from "@solar-icons/react/line-duotone/paperclip";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import { saveSiteSettings } from "./actions";
import styles from "../faq/faq.module.css";

function mergeDivisionOptions(current) {
  return BEM_DIVISIONS.includes(current)
    ? BEM_DIVISIONS
    : [current, ...BEM_DIVISIONS].filter(Boolean);
}

function AvatarFileField({ name, label, currentUrl, alt }) {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState(currentUrl || "");

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    setFileName(file?.name || "");
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  return (
    <div className={styles.fileWrap}>
      <span className={styles.label}>
        <span>
          {label}
          <span className={styles.labelHint}>(opsional · maks 256×256 WebP)</span>
        </span>
      </span>

      {previewUrl && (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={alt}
            width={40}
            height={40}
            style={{
              borderRadius: "999px",
              objectFit: "cover",
              border: "1px solid var(--neutral-500)",
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: "var(--text-b4)", color: "var(--neutral-800)" }}>
            {fileName ? `Dipilih: ${fileName}` : "Foto profil saat ini aktif"}
          </span>
        </div>
      )}

      <input
        ref={inputRef}
        className={styles.fileInput}
        type="file"
        name={name}
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
      />

      <button
        type="button"
        className={styles.fileBtn}
        onClick={() => inputRef.current?.click()}
      >
        <PaperclipIcon size={16} aria-hidden="true" />
        <span>
          {fileName
            ? fileName
            : previewUrl
              ? "Ganti Foto Profil"
              : "Pilih Foto Profil (JPG / PNG / WebP)"}
        </span>
      </button>
    </div>
  );
}

export default function KontakManager({ initialSettings, loadError }) {
  const [notice, setNotice] = useState(
    loadError ? { type: "error", text: loadError } : null
  );
  const [isPending, startTransition] = useTransition();

  const aduanDivisions = mergeDivisionOptions(initialSettings.contact_division);
  const medpartDivisions = mergeDivisionOptions(initialSettings.medpart_division);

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
            Kelola narahubung WhatsApp (Aduan &amp; Media Partner), email resmi, dan tautan media sosial website.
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
        <div className={styles.grid2}>
          <div className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>Narahubung Aduan</h2>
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
                  {aduanDivisions.map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.label}>
                <span className={styles.required}>Nomor / Link WhatsApp</span>
                <input
                  className={styles.input}
                  name="whatsapp_url"
                  defaultValue={initialSettings.whatsapp_url}
                  placeholder="081234567890 atau https://wa.me/6281234567890"
                  required
                />
              </label>

              <AvatarFileField
                name="contact_avatar"
                label="Foto Profil"
                currentUrl={initialSettings.contact_avatar_url}
                alt="Foto Narahubung Aduan"
              />
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>Narahubung Medpart</h2>
            </div>
            <div className={styles.formBody}>
              <label className={styles.label}>
                <span className={styles.required}>Nama Narahubung</span>
                <input
                  className={styles.input}
                  name="medpart_name"
                  defaultValue={initialSettings.medpart_name}
                  placeholder="Contoh: Nadia"
                  required
                />
              </label>

              <label className={styles.label}>
                <span className={styles.required}>Staf Biro / Kementerian</span>
                <select
                  className={styles.input}
                  name="medpart_division"
                  defaultValue={initialSettings.medpart_division}
                  required
                >
                  {medpartDivisions.map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.label}>
                <span className={styles.required}>Nomor / Link WhatsApp</span>
                <input
                  className={styles.input}
                  name="medpart_whatsapp_url"
                  defaultValue={initialSettings.medpart_whatsapp_url}
                  placeholder="081234567890 atau https://wa.me/6281234567890"
                  required
                />
              </label>

              <AvatarFileField
                name="medpart_avatar"
                label="Foto Profil"
                currentUrl={initialSettings.medpart_avatar_url}
                alt="Foto Narahubung Medpart"
              />
            </div>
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
