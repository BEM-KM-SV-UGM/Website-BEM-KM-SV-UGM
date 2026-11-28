"use client";

import { useState, useTransition, useRef } from "react";
import { PaperclipIcon } from "@solar-icons/react/line-duotone/paperclip";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { LayersIcon } from "@solar-icons/react/line-duotone/layers";
import { saveCabinet, togglePublishCabinet, deleteCabinet } from "./actions";
import styles from "../faq/faq.module.css";

function FileField({ name, label, hint, accept = "image/*", buttonText = "Pilih file", required: isRequired }) {
  const ref = useRef(null);
  const [fileName, setFileName] = useState("");

  return (
    <div className={styles.fileWrap}>
      <span style={{ fontSize: "var(--text-b3)", fontWeight: 600, color: "var(--neutral-900)" }}>
        {isRequired ? <span className={styles.required}>{label}</span> : label}
      </span>
      <input
        ref={ref}
        className={styles.fileInput}
        type="file"
        name={name}
        accept={accept}
        required={isRequired}
        onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
      />
      <button
        type="button"
        className={styles.fileBtn}
        onClick={() => ref.current?.click()}
      >
        <PaperclipIcon size={16} aria-hidden="true" />
        <span>{fileName ? "Ganti file" : buttonText}</span>
      </button>
      {fileName ? (
        <span className={styles.fileSelected}>
          <CheckCircleIcon size={14} style={{ color: "var(--green-200)", flexShrink: 0 }} aria-hidden="true" />
          <span>{fileName}</span>
        </span>
      ) : hint ? (
        <span className={styles.fileSelected}>{hint}</span>
      ) : null}
    </div>
  );
}

export default function KabinetManager({ initialCabinets, loadError }) {
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState(loadError || "");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await saveCabinet(formData);
      if (res?.error) setMsg(res.error);
      else setEditing(null);
    });
  };

  const editingMidReport = editing?.cabinet_reports?.find((r) => r.type === "mid_year");
  const editingEndReport = editing?.cabinet_reports?.find((r) => r.type === "end_year");

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola Kabinet</h1>
          <p className={styles.sub}>Kelola identitas kabinet, visi, misi, deskripsi, logo, serta laporan ETT &amp; akhir tahun.</p>
        </div>
      </div>

      {msg && (
        <p className={styles.errorBanner} role="alert">
          <DangerTriangleIcon size={18} aria-hidden="true" />
          <span>{msg}</span>
        </p>
      )}

      {/* ── Form card ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>{editing ? "Edit Kabinet" : "Tambah Kabinet"}</h2>
          {editing && (
            <button type="button" className={styles.btnSecondary} onClick={() => setEditing(null)}>
              <ArrowLeftIcon size={16} aria-hidden="true" />
              <span>Batal edit</span>
            </button>
          )}
        </div>

        <form key={editing ? editing.id : "new"} action={handleSubmit}>
          {editing && <input type="hidden" name="id" value={editing.id} />}

          <div className={styles.formBody}>
            {/* Section: Identitas */}
            <div className={styles.grid2n}>
              <label className={styles.label}>
                <span className={styles.required}>Nama Kabinet</span>
                <input
                  className={styles.input}
                  name="name"
                  defaultValue={editing?.name || ""}
                  placeholder="Nama kabinet BEM"
                  required
                />
              </label>
              <label className={styles.label}>
                <span className={styles.required}>Tahun</span>
                <input
                  className={styles.input}
                  name="year"
                  type="number"
                  min="2000"
                  max="2100"
                  defaultValue={editing?.year || 2026}
                  required
                />
              </label>
            </div>

            <div className={styles.grid2}>
              <label className={styles.label}>
                Slug URL
                <span className={styles.labelHint}>(otomatis dari nama jika dikosongkan)</span>
                <input
                  className={styles.input}
                  name="slug"
                  defaultValue={editing?.slug || ""}
                  placeholder="kabinet-2026"
                />
              </label>
              <label className={styles.label}>
                <span className={styles.required}>Link Video Profil</span>
                <input
                  className={styles.input}
                  name="video_url"
                  type="url"
                  defaultValue={editing?.video_url || ""}
                  placeholder="https://www.youtube.com/watch?v=..."
                  required
                />
              </label>
            </div>

            {/* Section: Visi Misi & Deskripsi */}
            <div className={styles.formSection}>
              <p className={styles.formSectionTitle}>Profil, Visi &amp; Misi</p>
              <label className={styles.label}>
                <span className={styles.required}>Deskripsi / Makna Kabinet</span>
                <textarea
                  className={styles.textarea}
                  name="direction"
                  rows={3}
                  defaultValue={editing?.direction || ""}
                  placeholder="Jelaskan makna nama dan deskripsi kabinet..."
                  required
                />
              </label>
              <label className={styles.label}>
                <span className={styles.required}>Visi</span>
                <textarea
                  className={styles.textarea}
                  name="vision"
                  rows={3}
                  defaultValue={editing?.vision || ""}
                  placeholder="Tulis visi kabinet..."
                  required
                />
              </label>
              <label className={styles.label}>
                <span className={styles.required}>Misi</span>
                <span className={styles.labelHint}>(1 poin per baris)</span>
                <textarea
                  className={styles.textarea}
                  name="mission"
                  rows={4}
                  defaultValue={Array.isArray(editing?.mission) ? editing.mission.join("\n") : ""}
                  placeholder={"Poin misi pertama\nPoin misi kedua\nPoin misi ketiga"}
                  required
                />
              </label>
            </div>

            {/* Section: Logo & Banner */}
            <div className={styles.formSection}>
              <p className={styles.formSectionTitle}>Logo &amp; Banner Kabinet</p>
              <div className={styles.grid2}>
                <FileField
                  name="logo"
                  label="File Logo"
                  buttonText="Pilih file logo"
                  required={!editing}
                  hint={
                    editing?.logo_url
                      ? `Logo saat ini: ${editing.logo_url} (biarkan kosong jika tidak diganti)`
                      : "Format: PNG, WebP, JPG — otomatis dikompres ke WebP"
                  }
                />
                <FileField
                  name="hero_image"
                  label="Banner Kabinet"
                  buttonText="Pilih file banner"
                  hint={
                    editing?.hero_image_url
                      ? `Banner saat ini: ${editing.hero_image_url} (biarkan kosong jika tidak diganti)`
                      : "Opsional — otomatis dikompres ke WebP sebelum diunggah"
                  }
                />
              </div>
            </div>

            {/* Section: Laporan (Opsional) */}
            <div className={styles.formSection}>
              <p className={styles.formSectionTitle}>Laporan Pertanggung Jawaban (Opsional)</p>
              <div className={styles.grid2}>
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-3)" }}>
                  <FileField
                    name="mid_year_file"
                    label="Laporan Tengah Tahun (ETT) — PDF"
                    accept="application/pdf,.pdf"
                    buttonText="Pilih PDF Laporan ETT"
                    hint={editingMidReport?.file_url ? `File saat ini: ${editingMidReport.file_url}` : "Opsional — unggah file PDF"}
                  />
                  <label className={styles.label}>
                    Atau URL Laporan ETT
                    <input
                      className={styles.input}
                      name="mid_year_url"
                      defaultValue={editingMidReport?.file_url || ""}
                      placeholder="https://... atau /documents/..."
                    />
                  </label>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-3)" }}>
                  <FileField
                    name="end_year_file"
                    label="Laporan Akhir Tahun — PDF"
                    accept="application/pdf,.pdf"
                    buttonText="Pilih PDF Laporan Akhir"
                    hint={editingEndReport?.file_url ? `File saat ini: ${editingEndReport.file_url}` : "Opsional — unggah file PDF"}
                  />
                  <label className={styles.label}>
                    Atau URL Laporan Akhir Tahun
                    <input
                      className={styles.input}
                      name="end_year_url"
                      defaultValue={editingEndReport?.file_url || ""}
                      placeholder="https://... atau /documents/..."
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.formFooter}>
            <div className={styles.checkboxGroup}>
              <label className={styles.checkboxLabel}>
                <input type="checkbox" name="active" defaultChecked={editing ? editing.active : false} />
                <span>Kabinet Aktif</span>
              </label>
              <label className={styles.checkboxLabel}>
                <input type="checkbox" name="published" defaultChecked={editing ? editing.published : true} />
                <span>Published</span>
              </label>
            </div>
            <div className={styles.btnGroup}>
              {editing && (
                <button type="button" className={styles.btnSecondary} onClick={() => setEditing(null)}>
                  Batal
                </button>
              )}
              <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                {isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Kabinet"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ── List card ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            Daftar Kabinet
            <span style={{ fontSize: "var(--text-b4)", fontWeight: 400, color: "var(--neutral-800)", marginLeft: 8 }}>
              {initialCabinets.length} item
            </span>
          </h2>
        </div>

        {initialCabinets.length === 0 ? (
          <div className={styles.empty}>
            <LayersIcon size={36} className={styles.emptyIcon} aria-hidden="true" />
            <p>Belum ada data kabinet.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Kabinet</th>
                  <th style={{ width: 80 }}>Tahun</th>
                  <th style={{ width: 140 }}>Laporan</th>
                  <th style={{ width: 110 }}>Status</th>
                  <th style={{ width: 100 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {initialCabinets.map((c) => {
                  const hasMid = c.cabinet_reports?.some((r) => r.type === "mid_year");
                  const hasEnd = c.cabinet_reports?.some((r) => r.type === "end_year");
                  return (
                    <tr key={c.id}>
                      <td>
                        <div className={styles.qText}>{c.name}</div>
                        <div className={styles.aText}>
                          /{c.slug} {c.active ? "· Kabinet Aktif" : "· Arsip"}
                        </div>
                      </td>
                      <td>{c.year}</td>
                      <td style={{ fontSize: "var(--text-b4)", color: "var(--neutral-800)" }}>
                        {[hasMid ? "ETT" : null, hasEnd ? "Akhir" : null].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            startTransition(async () => {
                              const res = await togglePublishCabinet(c.id, !c.published);
                              if (res?.error) setMsg(res.error);
                            })
                          }
                          className={c.published ? styles.badgePub : styles.badgeDraft}
                        >
                          {c.published ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td>
                        <div className={styles.actionsCell}>
                          <button type="button" className={styles.linkBtn} onClick={() => setEditing(c)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            disabled={isPending}
                            onClick={() =>
                              startTransition(async () => {
                                const res = await deleteCabinet(c.id);
                                if (res?.error) setMsg(res.error);
                              })
                            }
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
