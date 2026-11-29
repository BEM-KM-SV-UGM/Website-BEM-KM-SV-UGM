"use client";

import { useEffect, useState, useTransition } from "react";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import {
  deleteAduanLink,
  reorderAduanLinks,
  saveAduanLink,
  toggleAduanActive,
} from "./actions";
import styles from "../faq/faq.module.css";
import localStyles from "./aduan.module.css";

function ChevronUpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function AduanManager({ initialLinks = [], loadError }) {
  const [items, setItems] = useState(initialLinks);
  const [viewMode, setViewMode] = useState("list"); // "list" | "create" | "edit"
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState(
    loadError ? { type: "error", text: loadError } : null
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setItems(initialLinks);
  }, [initialLinks]);

  useEffect(() => {
    if (!deleteTarget) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isPending) setDeleteTarget(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteTarget, isPending]);

  const openCreate = () => {
    setNotice(null);
    setEditing(null);
    setViewMode("create");
  };

  const openEdit = (item) => {
    setNotice(null);
    setEditing(item);
    setViewMode("edit");
  };

  const backToList = () => {
    setEditing(null);
    setViewMode("list");
  };

  const handleSave = (formData) => {
    setNotice(null);
    startTransition(async () => {
      const res = await saveAduanLink(formData);
      if (res?.error) {
        setNotice({ type: "error", text: res.error });
      } else {
        setEditing(null);
        setViewMode("list");
        setNotice({ type: "success", text: "Formulir layanan berhasil disimpan." });
      }
    });
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    if (!items.every((it) => it.id)) {
      setNotice({
        type: "error",
        text: "Simpan masing-masing formulir default terlebih dahulu sebelum mengubah urutan.",
      });
      return;
    }

    const nextItems = [...items];
    const [moved] = nextItems.splice(index, 1);
    nextItems.splice(targetIndex, 0, moved);
    setItems(nextItems);
    setNotice(null);

    startTransition(async () => {
      const res = await reorderAduanLinks(nextItems.map((it) => it.id));
      if (res?.error) {
        setItems(items);
        setNotice({ type: "error", text: res.error });
      }
    });
  };

  const handleToggleActive = (item) => {
    if (!item.id) {
      setNotice({
        type: "error",
        text: "Simpan formulir ini terlebih dahulu sebelum mengubah status tayang.",
      });
      return;
    }
    setNotice(null);
    startTransition(async () => {
      const res = await toggleAduanActive(item.id, !item.active);
      if (res?.error) {
        setNotice({ type: "error", text: res.error });
      }
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget?.id) return;
    setNotice(null);
    startTransition(async () => {
      const res = await deleteAduanLink(deleteTarget.id);
      const removedTitle = deleteTarget.title;
      setDeleteTarget(null);
      if (res?.error) {
        setNotice({ type: "error", text: res.error });
      } else {
        setNotice({ type: "success", text: `Formulir "${removedTitle}" berhasil dihapus.` });
      }
    });
  };

  if (viewMode !== "list") {
    return (
      <div className={styles.wrap}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>
              {viewMode === "edit" ? "Edit Formulir Layanan" : "Tambah Formulir Baru"}
            </h1>
            <p className={styles.sub}>
              Atur judul, deskripsi, catatan kartu, teks tombol, dan tautan formulir untuk halaman Aduan Vokasi.
            </p>
          </div>
          <button type="button" className={styles.btnSecondary} onClick={backToList}>
            <ArrowLeftIcon size={16} aria-hidden="true" />
            <span>Kembali ke Daftar</span>
          </button>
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

        <div className={styles.card}>
          <form action={handleSave}>
            {editing?.id && <input type="hidden" name="id" value={editing.id} />}
            {editing?.type && <input type="hidden" name="type" value={editing.type} />}
            {editing?.sort_order != null && (
              <input type="hidden" name="sort_order" value={editing.sort_order} />
            )}

            <div className={styles.formBody}>
              <label className={styles.label}>
                <span className={styles.required}>Judul Layanan</span>
                <input
                  className={styles.input}
                  name="title"
                  defaultValue={editing?.title || ""}
                  placeholder="Contoh: Survei Kepuasan Mahasiswa"
                  required
                />
              </label>

              <label className={styles.label}>
                Deskripsi Layanan
                <textarea
                  className={styles.textarea}
                  name="description"
                  rows={3}
                  defaultValue={editing?.description || ""}
                  placeholder="Jelaskan tujuan dan cakupan formulir ini..."
                />
              </label>

              <label className={styles.label}>
                Catatan Kartu (Opsional)
                <textarea
                  className={styles.textarea}
                  name="note"
                  rows={2}
                  defaultValue={editing?.note || ""}
                  placeholder="Opsional. Jika dikosongkan, otomatis menggunakan catatan standar layanan mahasiswa."
                />
              </label>

              <label className={styles.label}>
                <span className={styles.required}>URL Formulir (Google Forms / Lainnya)</span>
                <input
                  className={styles.input}
                  name="form_url"
                  type="url"
                  defaultValue={editing?.form_url || ""}
                  placeholder="https://forms.gle/..."
                  required
                />
              </label>
              <input type="hidden" name="button_label" value="Buka Formulir" />
            </div>

            <div className={styles.formFooter}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="active"
                  defaultChecked={editing ? editing.active !== false : true}
                />
                <span>Tampilkan di halaman publik</span>
              </label>
              <div className={styles.btnGroup}>
                <button type="button" className={styles.btnSecondary} onClick={backToList}>
                  Batal
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                  {isPending ? "Menyimpan..." : "Simpan Formulir"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola Aduan Vokasi</h1>
          <p className={styles.sub}>
            Tambah, sunting, dan atur urutan formulir layanan mahasiswa yang tampil di halaman Aduan Vokasi.
          </p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openCreate}>
          + Tambah Form Baru
        </button>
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

      <div className={styles.card}>
        {items.length === 0 ? (
          <div className={styles.empty}>
            <p>Belum ada formulir layanan. Klik &quot;+ Tambah Form Baru&quot; untuk menambahkan.</p>
          </div>
        ) : (
          <div className={localStyles.list}>
            {items.map((item, idx) => (
              <div key={item.id || item.type || idx} className={localStyles.row}>
                <div className={localStyles.rowMain}>
                  <span className={localStyles.orderBadge} aria-hidden="true">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className={localStyles.rowInfo}>
                    <div className={localStyles.rowTitleLine}>
                      <h2 className={localStyles.rowTitle}>{item.title}</h2>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggleActive(item)}
                        className={item.active ? styles.badgePub : styles.badgeDraft}
                      >
                        {item.active ? "Aktif" : "Nonaktif"}
                      </button>
                    </div>
                    {item.description && <p className={localStyles.rowDesc}>{item.description}</p>}
                    <div className={localStyles.rowMetaGrid}>
                      <span className={localStyles.rowMetaItem}>
                        <strong>Tautan:</strong>{" "}
                        {item.form_url ? (
                          <a
                            href={item.form_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={localStyles.rowUrl}
                          >
                            {item.form_url}
                          </a>
                        ) : (
                          <span>Belum diisi</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={localStyles.rowControls}>
                  <div className={localStyles.orderGroup}>
                    <button
                      type="button"
                      className={localStyles.iconBtn}
                      disabled={isPending || idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      title="Naikkan urutan"
                      aria-label={`Naikkan urutan ${item.title}`}
                    >
                      <ChevronUpIcon />
                    </button>
                    <button
                      type="button"
                      className={localStyles.iconBtn}
                      disabled={isPending || idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      title="Turunkan urutan"
                      aria-label={`Turunkan urutan ${item.title}`}
                    >
                      <ChevronDownIcon />
                    </button>
                  </div>

                  <div className={styles.actionsCell}>
                    <button type="button" className={styles.linkBtn} onClick={() => openEdit(item)}>
                      Edit
                    </button>
                    {item.id && (
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        disabled={isPending}
                        onClick={() => setDeleteTarget(item)}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {deleteTarget && (
        <div
          className={localStyles.confirmBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="aduan-delete-title"
          onClick={() => {
            if (!isPending) setDeleteTarget(null);
          }}
        >
          <div className={localStyles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <h2 id="aduan-delete-title" className={localStyles.confirmTitle}>
              Hapus formulir ini?
            </h2>
            <p className={localStyles.confirmDesc}>
              Formulir berikut akan dihapus dari halaman Aduan Vokasi:
            </p>
            <div className={localStyles.confirmBox}>{deleteTarget.title}</div>
            <div className={localStyles.confirmActions}>
              <button
                type="button"
                className={styles.btnSecondary}
                disabled={isPending}
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className={localStyles.btnDanger}
                disabled={isPending}
                onClick={handleConfirmDelete}
              >
                {isPending ? "Menghapus..." : "Hapus Formulir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
