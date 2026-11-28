"use client";

import { useState, useTransition, useRef } from "react";
import { PaperclipIcon } from "@solar-icons/react/line-duotone/paperclip";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { GalleryIcon } from "@solar-icons/react/line-duotone/gallery";
import { createGalleryCategory, saveGalleryItem, deleteGalleryItem } from "./actions";
import styles from "../faq/faq.module.css";

function FileField({ name, label, hint, required: isRequired }) {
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
        accept="image/*"
        required={isRequired}
        onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
      />
      <button
        type="button"
        className={styles.fileBtn}
        onClick={() => ref.current?.click()}
      >
        <PaperclipIcon size={16} aria-hidden="true" />
        <span>{fileName ? "Ganti foto" : "Pilih foto"}</span>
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

export default function GaleriManager({ initialItems, categories, loadError }) {
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState(loadError || "");
  const [isPending, startTransition] = useTransition();

  const handlePhotoSubmit = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await saveGalleryItem(formData);
      if (res?.error) setMsg(res.error);
      else setEditing(null);
    });
  };

  const handleCategorySubmit = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await createGalleryCategory(formData);
      if (res?.error) setMsg(res.error);
    });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola Galeri</h1>
          <p className={styles.sub}>Unggah foto kegiatan ke ImageKit dan kelola kategori galeri.</p>
        </div>
      </div>

      {msg && (
        <p className={styles.errorBanner} role="alert">
          <DangerTriangleIcon size={18} aria-hidden="true" />
          <span>{msg}</span>
        </p>
      )}

      {/* ── Tambah Kategori ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>Tambah Kategori</h2>
        </div>
        <form action={handleCategorySubmit}>
          <div className={styles.formBody}>
            <div className={styles.grid2n}>
              <label className={styles.label}>
                <span className={styles.required}>Nama Kategori</span>
                <input
                  className={styles.input}
                  name="name"
                  placeholder="mis. PORVO 2026, Inaugurasi, Rapat Pleno..."
                  required
                />
              </label>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <button type="submit" className={styles.btnPrimary} disabled={isPending} style={{ width: "100%" }}>
                  {isPending ? "Menyimpan..." : "+ Tambah"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* ── Upload Foto ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>{editing ? "Edit Foto" : "Upload Foto Baru"}</h2>
          {editing && (
            <button type="button" className={styles.btnSecondary} onClick={() => setEditing(null)}>
              <ArrowLeftIcon size={16} aria-hidden="true" />
              <span>Batal edit</span>
            </button>
          )}
        </div>

        <form key={editing ? editing.id : "new"} action={handlePhotoSubmit}>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className={styles.formBody}>
            <div className={styles.grid2}>
              <label className={styles.label}>
                <span className={styles.required}>Nama Foto</span>
                <input
                  className={styles.input}
                  name="name"
                  defaultValue={editing?.name || ""}
                  placeholder="Deskripsi singkat foto ini"
                  required
                />
              </label>
              <label className={styles.label}>
                Kategori
                <select className={styles.select} name="category_id" defaultValue={editing?.category_id || ""}>
                  <option value="">— Tanpa Kategori —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className={styles.label}>
              Deskripsi
              <span className={styles.labelHint}>(opsional)</span>
              <textarea
                className={styles.textarea}
                name="description"
                rows={2}
                defaultValue={editing?.description || ""}
                placeholder="Keterangan tambahan foto..."
              />
            </label>

            <FileField
              name="image"
              label="File Foto"
              required={!editing}
              hint={
                editing
                  ? "Biarkan kosong untuk tidak mengganti foto"
                  : "Format: JPG, PNG, WebP — akan diunggah ke ImageKit"
              }
            />
          </div>

          <div className={styles.formFooter}>
            <span />
            <div className={styles.btnGroup}>
              {editing && (
                <button type="button" className={styles.btnSecondary} onClick={() => setEditing(null)}>
                  Batal
                </button>
              )}
              <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                {isPending ? "Mengunggah..." : editing ? "Simpan Perubahan" : "Upload Foto"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ── Daftar Foto ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            Daftar Foto
            <span style={{ fontSize: "var(--text-b4)", fontWeight: 400, color: "var(--neutral-800)", marginLeft: 8 }}>
              {initialItems.length} foto
            </span>
          </h2>
        </div>

        {initialItems.length === 0 ? (
          <div className={styles.empty}>
            <GalleryIcon size={36} className={styles.emptyIcon} aria-hidden="true" />
            <p>Belum ada foto di galeri.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Foto</th>
                  <th style={{ width: 160 }}>Kategori</th>
                  <th style={{ width: 100 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {initialItems.map((item) => {
                  const cat = categories.find((c) => c.id === item.category_id)?.name || "—";
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className={styles.qText}>{item.name}</div>
                        <div className={styles.aText}>{item.description || item.image_url}</div>
                      </td>
                      <td>{cat}</td>
                      <td>
                        <div className={styles.actionsCell}>
                          <button type="button" className={styles.linkBtn} onClick={() => setEditing(item)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            disabled={isPending}
                            onClick={() =>
                              startTransition(async () => {
                                const res = await deleteGalleryItem(item.id);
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
