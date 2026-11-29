"use client";

import { useEffect, useState, useTransition, useRef } from "react";
import { PaperclipIcon } from "@solar-icons/react/line-duotone/paperclip";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { GalleryIcon } from "@solar-icons/react/line-duotone/gallery";
import { createGalleryCategory, saveGalleryItem, deleteGalleryItem } from "./actions";
import styles from "../faq/faq.module.css";
import localStyles from "./galeri.module.css";

function FileField({ name, hint, required: isRequired, currentUrl }) {
  const ref = useRef(null);
  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileName("");
      setPreviewUrl(null);
      return;
    }
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const activePreview = previewUrl || currentUrl || "";

  return (
    <div className={styles.fileWrap}>
      {activePreview && (
        <div className={localStyles.selectedPreview}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={activePreview} alt="Pratinjau foto" className={localStyles.selectedThumb} />
          <span className={localStyles.selectedText}>
            {fileName || "Foto saat ini"}
          </span>
        </div>
      )}

      <input
        ref={ref}
        className={styles.fileInput}
        type="file"
        name={name}
        accept="image/*"
        required={isRequired}
        onChange={handleChange}
      />
      <button
        type="button"
        className={styles.fileBtn}
        style={{ backgroundColor: "var(--neutral-100)" }}
        onClick={() => ref.current?.click()}
      >
        <PaperclipIcon size={16} aria-hidden="true" />
        <span>{activePreview ? "Ganti file foto" : "Pilih file foto dari perangkat"}</span>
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

export default function GaleriManager({
  initialItems = [],
  categories = [],
  articlePhotos = [],
  loadError,
}) {
  const [editing, setEditing] = useState(null);
  const [sourceMode, setSourceMode] = useState("upload"); // "upload" | "article"
  const [selectedArticleUrl, setSelectedArticleUrl] = useState("");
  const [selectedArticleTitle, setSelectedArticleTitle] = useState("");
  const [articleSearch, setArticleSearch] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [msg, setMsg] = useState(loadError || "");
  const [isPending, startTransition] = useTransition();

  const existingGalleryUrls = new Set(initialItems.map((i) => i.image_url));

  const filteredArticlePhotos = articlePhotos.filter((a) => {
    const q = articleSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      String(a.division || "").toLowerCase().includes(q)
    );
  });

  const startEdit = (item) => {
    setEditing(item);
    setNameInput(item?.name || "");
    setSourceMode("upload");
    setSelectedArticleUrl("");
    setSelectedArticleTitle("");
    setMsg("");
  };

  const resetForm = () => {
    setEditing(null);
    setNameInput("");
    setSourceMode("upload");
    setSelectedArticleUrl("");
    setSelectedArticleTitle("");
    setArticleSearch("");
  };

  const handlePhotoSubmit = (formData) => {
    setMsg("");
    if (sourceMode === "article" && !selectedArticleUrl && !editing) {
      setMsg("Pilih salah satu foto dari daftar artikel terlebih dahulu.");
      return;
    }
    startTransition(async () => {
      const res = await saveGalleryItem(formData);
      if (res?.error) {
        setMsg(res.error);
      } else {
        resetForm();
      }
    });
  };

  const handleCategorySubmit = (formData) => {
    setMsg("");
    startTransition(async () => {
      const res = await createGalleryCategory(formData);
      if (res?.error) setMsg(res.error);
    });
  };

  const handlePickArticlePhoto = (art) => {
    setSelectedArticleUrl(art.thumbnail_url);
    setSelectedArticleTitle(art.title);
    if (!nameInput.trim()) {
      setNameInput(art.title);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola Galeri</h1>
          <p className={styles.sub}>
            Unggah foto kegiatan atau gunakan ulang foto header artikel VokasiPedia.
          </p>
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
                <button
                  type="submit"
                  className={styles.btnPrimary}
                  disabled={isPending}
                  style={{ width: "100%" }}
                >
                  {isPending ? "Menyimpan..." : "+ Tambah"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* ── Form 2 Langkah: Pilih Foto -> Detail ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>{editing ? "Edit Foto" : "Tambah Foto ke Galeri"}</h2>
          {editing && (
            <button type="button" className={styles.btnSecondary} onClick={resetForm}>
              <ArrowLeftIcon size={16} aria-hidden="true" />
              <span>Batal edit</span>
            </button>
          )}
        </div>

        <form key={editing ? editing.id : "new"} action={handlePhotoSubmit}>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          {sourceMode === "article" && selectedArticleUrl && (
            <input type="hidden" name="selected_image_url" value={selectedArticleUrl} />
          )}

          <div className={styles.formBody}>
            {/* Langkah 1: Pilih Foto */}
            <div className={localStyles.stepBlock}>
              <div className={localStyles.stepHeader}>
                <span className={localStyles.stepTitle}>
                  <span className={localStyles.stepNum}>1</span>
                  <span>Pilih Sumber Foto</span>
                </span>

                <div className={localStyles.sourceTabs} role="tablist" aria-label="Pilih sumber foto">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sourceMode === "upload"}
                    className={`${localStyles.sourceTab} ${
                      sourceMode === "upload" ? localStyles.sourceTabActive : ""
                    }`}
                    onClick={() => setSourceMode("upload")}
                  >
                    Upload dari Perangkat
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sourceMode === "article"}
                    className={`${localStyles.sourceTab} ${
                      sourceMode === "article" ? localStyles.sourceTabActive : ""
                    }`}
                    onClick={() => setSourceMode("article")}
                  >
                    Ambil dari Artikel ({articlePhotos.length})
                  </button>
                </div>
              </div>

              {sourceMode === "upload" ? (
                <FileField
                  name="image"
                  currentUrl={editing?.image_url}
                  required={!editing}
                  hint={
                    editing
                      ? "Biarkan kosong jika tidak ingin mengganti gambar"
                      : "Format: JPG, PNG, WebP (portrait maupun landscape didukung)"
                  }
                />
              ) : (
                <>
                  <div className={localStyles.pickerHead}>
                    <input
                      type="search"
                      value={articleSearch}
                      onChange={(e) => setArticleSearch(e.target.value)}
                      placeholder="Cari judul artikel atau biro..."
                      className={styles.search}
                      style={{ maxWidth: 320 }}
                    />
                    <span className={localStyles.pickerCount}>
                      Klik foto untuk memilih ({filteredArticlePhotos.length} tersedia)
                    </span>
                  </div>

                  {selectedArticleUrl && (
                    <div className={localStyles.selectedPreview}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedArticleUrl}
                        alt=""
                        className={localStyles.selectedThumb}
                      />
                      <span className={localStyles.selectedText}>
                        Terpilih: {selectedArticleTitle}
                      </span>
                    </div>
                  )}

                  {filteredArticlePhotos.length === 0 ? (
                    <p style={{ margin: 0, fontSize: "var(--text-b4)", color: "var(--neutral-800)" }}>
                      Tidak ada foto header artikel yang cocok.
                    </p>
                  ) : (
                    <div className={localStyles.pickerGrid}>
                      {filteredArticlePhotos.map((art) => {
                        const isSelected = selectedArticleUrl === art.thumbnail_url;
                        const alreadyAdded = existingGalleryUrls.has(art.thumbnail_url);
                        return (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => handlePickArticlePhoto(art)}
                            className={`${localStyles.pickerCard} ${
                              isSelected ? localStyles.pickerCardSelected : ""
                            }`}
                          >
                            <div className={localStyles.pickerThumbWrap}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={art.thumbnail_url}
                                alt={art.title}
                                className={localStyles.pickerThumb}
                              />
                              {isSelected ? (
                                <span className={localStyles.pickerBadgeSelected}>Terpilih</span>
                              ) : alreadyAdded ? (
                                <span className={localStyles.pickerBadgeInGallery}>
                                  Sudah di Galeri
                                </span>
                              ) : null}
                            </div>
                            <div className={localStyles.pickerMeta}>
                              <span className={localStyles.pickerTitle}>{art.title}</span>
                              {art.division && (
                                <span className={localStyles.pickerDiv}>{art.division}</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Langkah 2: Detail Foto */}
            <div className={localStyles.stepBlock}>
              <div className={localStyles.stepHeader}>
                <span className={localStyles.stepTitle}>
                  <span className={localStyles.stepNum}>2</span>
                  <span>Detail &amp; Kategori</span>
                </span>
              </div>

              <div className={styles.grid2}>
                <label className={styles.label}>
                  <span className={styles.required}>Nama Foto</span>
                  <input
                    className={styles.input}
                    name="name"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder={
                      sourceMode === "article"
                        ? "Otomatis terisi saat memilih artikel, dapat diubah..."
                        : "Deskripsi singkat foto ini"
                    }
                    required
                  />
                </label>
                <label className={styles.label}>
                  Kategori
                  <select
                    className={styles.select}
                    name="category_id"
                    defaultValue={editing?.category_id || ""}
                  >
                    <option value="">Uncategorized (Tanpa Kategori)</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          <div className={styles.formFooter}>
            <span />
            <div className={styles.btnGroup}>
              {editing && (
                <button type="button" className={styles.btnSecondary} onClick={resetForm}>
                  Batal
                </button>
              )}
              <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                {isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan ke Galeri"}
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
            <span
              style={{
                fontSize: "var(--text-b4)",
                fontWeight: 400,
                color: "var(--neutral-800)",
                marginLeft: 8,
              }}
            >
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
                  <th style={{ width: 170 }}>Kategori</th>
                  <th style={{ width: 110 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {initialItems.map((item) => {
                  const cat =
                    categories.find((c) => c.id === item.category_id)?.name || "Uncategorized";
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className={localStyles.tablePhotoCell}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className={localStyles.tableThumb}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div className={styles.qText}>{item.name}</div>
                            <div className={styles.aText}>
                              {item.image_id ? "Upload langsung" : "Dari artikel"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{cat}</td>
                      <td>
                        <div className={styles.actionsCell}>
                          <button
                            type="button"
                            className={styles.linkBtn}
                            onClick={() => startEdit(item)}
                          >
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
