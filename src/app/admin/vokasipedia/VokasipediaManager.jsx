"use client";

import { useState, useTransition, useRef } from "react";
import { PaperclipIcon } from "@solar-icons/react/line-duotone/paperclip";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { DocumentTextIcon } from "@solar-icons/react/line-duotone/document-text";
import { saveArticle, togglePublishArticle, deleteArticle } from "./actions";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import styles from "../faq/faq.module.css";

function FileField({ name, label, hint, required: isRequired }) {
  const ref = useRef(null);
  const [fileName, setFileName] = useState("");

  return (
    <div className={styles.fileWrap}>
      <span className={isRequired ? styles.required : undefined} style={{ fontSize: "var(--text-b3)", fontWeight: 600, color: "var(--neutral-900)" }}>
        {label}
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
        <span>{fileName ? "Ganti file" : "Pilih file gambar"}</span>
      </button>
      {fileName ? (
        <span className={styles.fileSelected}>
          <CheckCircleIcon size={14} style={{ color: "var(--green-200)", flexShrink: 0 }} aria-hidden="true" />
          <span>{fileName} (akan dikompres ke WebP)</span>
        </span>
      ) : hint ? (
        <span className={styles.fileSelected}>{hint}</span>
      ) : null}
    </div>
  );
}

export default function VokasipediaManager({ initialArticles, profile, loadError }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState(loadError || "");
  const [isPending, startTransition] = useTransition();

  const isEditor = profile?.role === "editor";
  const defaultAuthor = profile?.username || "";
  const lockedDivision = profile?.division || "";

  const filtered = initialArticles.filter((a) => {
    const q = search.toLowerCase();
    return (
      a.title.toLowerCase().includes(q) ||
      a.author.toLowerCase().includes(q) ||
      (a.division || "").toLowerCase().includes(q)
    );
  });

  const handleSubmit = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await saveArticle(formData);
      if (res?.error) setMsg(res.error);
      else setEditing(null);
    });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola Vokasipedia</h1>
          <p className={styles.sub}>Tulis, edit, unggah thumbnail, dan atur publikasi artikel.</p>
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
          <h2 className={styles.cardTitle}>{editing ? "Edit Artikel" : "Tulis Artikel Baru"}</h2>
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
            {/* Section: Info Utama */}
            <label className={styles.label}>
              <span className={styles.required}>Judul Artikel</span>
              <input
                className={styles.input}
                name="title"
                defaultValue={editing?.title || ""}
                placeholder="Judul artikel yang menarik..."
                required
              />
            </label>

            <div className={styles.grid2}>
              <label className={styles.label}>
                <span className={styles.required}>Author / Penyunting</span>
                <input
                  className={styles.input}
                  name="author"
                  defaultValue={isEditor ? defaultAuthor : editing?.author || defaultAuthor}
                  readOnly={isEditor}
                  placeholder="Nama penyunting (mis. Ahmad Rizwan Hamka)"
                  style={isEditor ? { backgroundColor: "var(--neutral-300)", color: "var(--neutral-800)" } : undefined}
                  required
                />
              </label>
              <label className={styles.label}>
                <span className={styles.required}>Biro / Kementerian</span>
                {isEditor ? (
                  <>
                    <input type="hidden" name="division" value={lockedDivision} />
                    <input
                      className={styles.input}
                      value={lockedDivision || "Belum ditetapkan"}
                      readOnly
                      style={{ backgroundColor: "var(--neutral-300)", color: "var(--neutral-800)" }}
                    />
                  </>
                ) : (
                  <select
                    className={styles.select}
                    name="division"
                    defaultValue={
                      editing?.division && BEM_DIVISIONS.includes(editing.division)
                        ? editing.division
                        : "Biro Media dan Informasi"
                    }
                    required
                  >
                    {BEM_DIVISIONS.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                )}
              </label>
            </div>

            <div className={styles.grid2}>
              <label className={styles.label}>
                Slug URL
                <span className={styles.labelHint}>(opsional, auto-generate dari judul)</span>
                <input
                  className={styles.input}
                  name="slug"
                  defaultValue={editing?.slug || ""}
                  placeholder="contoh-slug-artikel"
                />
              </label>
              <label className={styles.label}>
                Ringkasan
                <span className={styles.labelHint}>(excerpt — tampil di halaman list)</span>
                <input
                  className={styles.input}
                  name="excerpt"
                  defaultValue={editing?.excerpt || ""}
                  placeholder="Ringkasan singkat artikel, maks 2 kalimat..."
                />
              </label>
            </div>

            {/* Section: Konten */}
            <div className={styles.formSection}>
              <p className={styles.formSectionTitle}>Konten Artikel</p>
              <label className={styles.label}>
                <span className={styles.required}>Isi Artikel</span>
                <textarea
                  className={styles.textarea}
                  name="content"
                  rows={8}
                  defaultValue={editing?.content || ""}
                  placeholder="Tulis isi artikel di sini..."
                  required
                  style={{ minHeight: 160 }}
                />
              </label>
            </div>

            {/* Section: Media */}
            <div className={styles.formSection}>
              <p className={styles.formSectionTitle}>Media</p>
              <FileField
                name="thumbnail"
                label="Thumbnail Artikel"
                hint={
                  editing?.thumbnail_url
                    ? `Thumbnail saat ini: ${editing.thumbnail_url}`
                    : "Format gambar apa pun (JPG, PNG, dll.) — otomatis dikompres ke WebP"
                }
              />
            </div>
          </div>

          <div className={styles.formFooter}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="published"
                defaultChecked={editing ? editing.published : false}
              />
              <span>Publikasikan sekarang</span>
            </label>
            <div className={styles.btnGroup}>
              {editing && (
                <button type="button" className={styles.btnSecondary} onClick={() => setEditing(null)}>
                  Batal
                </button>
              )}
              <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                {isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Artikel"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ── List card ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            Daftar Artikel
            <span style={{ fontSize: "var(--text-b4)", fontWeight: 400, color: "var(--neutral-800)", marginLeft: 8 }}>
              {filtered.length} artikel
            </span>
          </h2>
          <input
            type="search"
            placeholder="Cari judul, author, atau biro..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.search}
          />
        </div>

        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <DocumentTextIcon size={36} className={styles.emptyIcon} aria-hidden="true" />
            <p>Belum ada artikel.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Artikel</th>
                  <th style={{ width: 220 }}>Biro / Kementerian</th>
                  <th style={{ width: 130 }}>Author</th>
                  <th style={{ width: 120 }}>Tanggal</th>
                  <th style={{ width: 110 }}>Status</th>
                  <th style={{ width: 100 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className={styles.qText}>{a.title}</div>
                      <div className={styles.aText}>/{a.slug}</div>
                    </td>
                    <td>{a.division || "—"}</td>
                    <td>{a.author}</td>
                    <td style={{ whiteSpace: "nowrap", color: "var(--neutral-800)" }}>
                      {new Date(a.published_at || a.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await togglePublishArticle(a.id, !a.published);
                            if (res?.error) setMsg(res.error);
                          })
                        }
                        className={a.published ? styles.badgePub : styles.badgeDraft}
                      >
                        {a.published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td>
                      <div className={styles.actionsCell}>
                        <button type="button" className={styles.linkBtn} onClick={() => setEditing(a)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          disabled={isPending}
                          onClick={() =>
                            startTransition(async () => {
                              const res = await deleteArticle(a.id);
                              if (res?.error) setMsg(res.error);
                            })
                          }
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
