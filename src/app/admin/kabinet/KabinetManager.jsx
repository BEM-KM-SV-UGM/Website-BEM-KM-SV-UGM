"use client";

import { useEffect, useState, useTransition, useRef } from "react";
import { PaperclipIcon } from "@solar-icons/react/line-duotone/paperclip";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { LayersIcon } from "@solar-icons/react/line-duotone/layers";
import {
  saveCabinet,
  setActiveCabinet,
  togglePublishCabinet,
  deleteCabinet,
} from "./actions";
import styles from "../faq/faq.module.css";
import localStyles from "./kabinet.module.css";

function FileField({
  name,
  label,
  hint,
  accept = "image/*",
  buttonText = "Pilih file",
  required: isRequired,
  currentUrl,
  previewKind = "none",
}) {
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
    if (previewKind !== "none") {
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const activeImage = previewUrl || (previewKind !== "none" ? currentUrl : "");

  return (
    <div className={localStyles.fileCard}>
      <span className={localStyles.fieldLabel}>
        {isRequired ? <span className={styles.required}>{label}</span> : label}
      </span>

      {activeImage && previewKind === "logo" && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={activeImage} alt="Pratinjau logo kabinet" className={localStyles.previewLogo} />
      )}
      {activeImage && previewKind === "banner" && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={activeImage} alt="Pratinjau banner kabinet" className={localStyles.previewBanner} />
      )}

      <input
        ref={ref}
        className={styles.fileInput}
        type="file"
        name={name}
        accept={accept}
        required={isRequired}
        onChange={handleChange}
      />
      <button
        type="button"
        className={styles.fileBtn}
        style={{ backgroundColor: "var(--neutral-200)", alignSelf: "flex-start" }}
        onClick={() => ref.current?.click()}
      >
        <PaperclipIcon size={16} aria-hidden="true" />
        <span>{fileName ? "Ganti file" : buttonText}</span>
      </button>

      {fileName ? (
        <span className={localStyles.fileMeta}>
          <CheckCircleIcon size={14} style={{ color: "var(--green-200)", flexShrink: 0 }} aria-hidden="true" />
          <span>{fileName}</span>
        </span>
      ) : previewKind === "none" && currentUrl ? (
        <span className={localStyles.fileMeta}>
          <CheckCircleIcon size={14} style={{ color: "var(--green-200)", flexShrink: 0 }} aria-hidden="true" />
          <a href={currentUrl} target="_blank" rel="noopener noreferrer" className={localStyles.fileLink}>
            Lihat file terpasang
          </a>
        </span>
      ) : hint ? (
        <span className={localStyles.fileMeta}>{hint}</span>
      ) : null}
    </div>
  );
}

export default function KabinetManager({ initialCabinets, loadError }) {
  const [viewMode, setViewMode] = useState("list"); // "list" | "create" | "edit"
  const [editing, setEditing] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [notice, setNotice] = useState(
    loadError ? { type: "error", text: loadError } : null
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!confirmState) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isPending) setConfirmState(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmState, isPending]);

  const openCreate = () => {
    setNotice(null);
    setEditing(null);
    setViewMode("create");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEdit = (cabinet) => {
    setNotice(null);
    setEditing(cabinet);
    setViewMode("edit");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToList = () => {
    setEditing(null);
    setViewMode("list");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (formData) => {
    setNotice(null);
    const isEdit = Boolean(editing);
    startTransition(async () => {
      const res = await saveCabinet(formData);
      if (res?.error) {
        setNotice({ type: "error", text: res.error });
      } else {
        setEditing(null);
        setViewMode("list");
        setNotice({
          type: "success",
          text: isEdit ? "Perubahan kabinet berhasil disimpan." : "Kabinet baru berhasil ditambahkan.",
        });
        if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  const openDeleteConfirm = (cabinet) => {
    setConfirmState({
      title: "Hapus kabinet ini?",
      description: "Data kabinet berikut akan dihapus dari daftar Kesekretariatan:",
      targetText: cabinet.name,
      confirmLabel: "Hapus Kabinet",
      danger: true,
      onConfirm: () => {
        setNotice(null);
        startTransition(async () => {
          const res = await deleteCabinet(cabinet.id);
          setConfirmState(null);
          if (res?.error) {
            setNotice({ type: "error", text: res.error });
          } else {
            setNotice({ type: "success", text: `Kabinet "${cabinet.name}" berhasil dihapus.` });
          }
        });
      },
    });
  };

  const openActivateConfirm = (cabinet) => {
    setConfirmState({
      title: "Jadikan kabinet aktif?",
      description:
        "Kabinet berikut akan menjadi kabinet aktif utama yang tampil di halaman Kesekretariatan:",
      targetText: `${cabinet.name} (${cabinet.year})`,
      confirmLabel: "Jadikan Aktif",
      danger: false,
      onConfirm: () => {
        setNotice(null);
        startTransition(async () => {
          const res = await setActiveCabinet(cabinet.id);
          setConfirmState(null);
          if (res?.error) {
            setNotice({ type: "error", text: res.error });
          } else {
            setNotice({
              type: "success",
              text: `Kabinet "${cabinet.name}" sekarang menjadi kabinet aktif.`,
            });
          }
        });
      },
    });
  };

  const editingMidReport = editing?.cabinet_reports?.find((r) => r.type === "mid_year");
  const editingEndReport = editing?.cabinet_reports?.find((r) => r.type === "end_year");

  if (viewMode !== "list") {
    return (
      <div className={styles.wrap}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>
              {viewMode === "edit" ? "Edit Kabinet" : "Tambah Kabinet Baru"}
            </h1>
            <p className={styles.sub}>
              {viewMode === "edit" && editing?.name
                ? `Sedang menyunting: ${editing.name} (${editing.year})`
                : "Lengkapi identitas kabinet, visi, misi, logo, banner, serta dokumen laporan."}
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
          <form key={editing ? editing.id : "new"} action={handleSubmit}>
            {editing && <input type="hidden" name="id" value={editing.id} />}

            <div className={styles.formBody}>
              <div className={localStyles.sectionList}>
                {/* 1. Identitas Kabinet */}
                <section className={localStyles.sectionBlock}>
                  <div className={localStyles.sectionHeader}>
                    <h2 className={localStyles.sectionTitle}>
                      <span className={localStyles.stepBadge}>1</span>
                      <span>Identitas Kabinet</span>
                    </h2>
                  </div>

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
                </section>

                {/* 2. Profil, Visi & Misi */}
                <section className={localStyles.sectionBlock}>
                  <div className={localStyles.sectionHeader}>
                    <h2 className={localStyles.sectionTitle}>
                      <span className={localStyles.stepBadge}>2</span>
                      <span>Profil, Visi &amp; Misi</span>
                    </h2>
                  </div>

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
                </section>

                {/* 3. Logo & Banner */}
                <section className={localStyles.sectionBlock}>
                  <div className={localStyles.sectionHeader}>
                    <h2 className={localStyles.sectionTitle}>
                      <span className={localStyles.stepBadge}>3</span>
                      <span>Logo &amp; Banner Kabinet</span>
                    </h2>
                  </div>

                  <div className={styles.grid2}>
                    <FileField
                      name="logo"
                      label="File Logo"
                      buttonText="Pilih file logo"
                      required={!editing}
                      currentUrl={editing?.logo_url}
                      previewKind="logo"
                      hint="Format: PNG, WebP, JPG (otomatis dikompres ke WebP)"
                    />
                    <FileField
                      name="hero_image"
                      label="Banner Kabinet (Opsional)"
                      buttonText="Pilih file banner"
                      currentUrl={editing?.hero_image_url}
                      previewKind="banner"
                      hint="Format landscape (otomatis dikompres ke WebP)"
                    />
                  </div>
                </section>

                {/* 4. Laporan Pertanggungjawaban */}
                <section className={localStyles.sectionBlock}>
                  <div className={localStyles.sectionHeader}>
                    <h2 className={localStyles.sectionTitle}>
                      <span className={localStyles.stepBadge}>4</span>
                      <span>Laporan Pertanggungjawaban (Opsional)</span>
                    </h2>
                  </div>

                  <div className={styles.grid2}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <FileField
                        name="mid_year_file"
                        label="Laporan Tengah Tahun (ETT) PDF"
                        accept="application/pdf,.pdf"
                        buttonText="Pilih PDF Laporan ETT"
                        currentUrl={editingMidReport?.file_url}
                        hint="Opsional, maksimal 10 MB"
                      />
                      <label className={styles.label}>
                        Atau Tautan Laporan ETT
                        <input
                          className={styles.input}
                          name="mid_year_url"
                          defaultValue={editingMidReport?.file_url || ""}
                          placeholder="https://... atau /documents/..."
                        />
                      </label>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <FileField
                        name="end_year_file"
                        label="Laporan Akhir Tahun PDF"
                        accept="application/pdf,.pdf"
                        buttonText="Pilih PDF Laporan Akhir"
                        currentUrl={editingEndReport?.file_url}
                        hint="Opsional, maksimal 10 MB"
                      />
                      <label className={styles.label}>
                        Atau Tautan Laporan Akhir Tahun
                        <input
                          className={styles.input}
                          name="end_year_url"
                          defaultValue={editingEndReport?.file_url || ""}
                          placeholder="https://... atau /documents/..."
                        />
                      </label>
                    </div>
                  </div>
                </section>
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
                <button type="button" className={styles.btnSecondary} onClick={backToList}>
                  Batal
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                  {isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Kabinet"}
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
          <h1 className={styles.title}>Kelola Kabinet</h1>
          <p className={styles.sub}>
            Kelola identitas kabinet, visi, misi, deskripsi, logo, serta laporan ETT &amp; akhir tahun.
          </p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openCreate}>
          + Tambah Kabinet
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

      {/* ── List card ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            Daftar Kabinet
            <span
              style={{
                fontSize: "var(--text-b4)",
                fontWeight: 400,
                color: "var(--neutral-800)",
                marginLeft: 8,
              }}
            >
              {initialCabinets.length} kabinet
            </span>
          </h2>
        </div>

        {initialCabinets.length === 0 ? (
          <div className={styles.empty}>
            <LayersIcon size={36} className={styles.emptyIcon} aria-hidden="true" />
            <p>Belum ada data kabinet. Klik &quot;+ Tambah Kabinet&quot; untuk menambahkan.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Kabinet</th>
                  <th style={{ width: 88 }}>Tahun</th>
                  <th style={{ width: 140 }}>Laporan</th>
                  <th style={{ width: 110 }}>Status</th>
                  <th style={{ width: 228 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {initialCabinets.map((c) => {
                  const hasMid = c.cabinet_reports?.some((r) => r.type === "mid_year");
                  const hasEnd = c.cabinet_reports?.some((r) => r.type === "end_year");
                  return (
                    <tr key={c.id}>
                      <td>
                        <div className={localStyles.kabinetCell}>
                          {c.logo_url && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={c.logo_url}
                              alt={`Logo ${c.name}`}
                              className={localStyles.kabinetThumb}
                            />
                          )}
                          <div style={{ minWidth: 0 }}>
                            <div className={styles.qText}>{c.name}</div>
                            <div className={styles.aText}>
                              /{c.slug} {c.active ? "· Kabinet Aktif" : "· Arsip"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{c.year}</td>
                      <td style={{ fontSize: "var(--text-b4)", color: "var(--neutral-900)" }}>
                        {[hasMid ? "ETT" : null, hasEnd ? "Akhir" : null].filter(Boolean).join(", ") || "Belum ada"}
                      </td>
                      <td>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            startTransition(async () => {
                              const res = await togglePublishCabinet(c.id, !c.published);
                              if (res?.error) setNotice({ type: "error", text: res.error });
                            })
                          }
                          className={c.published ? styles.badgePub : styles.badgeDraft}
                        >
                          {c.published ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td>
                        <div className={styles.actionsCell}>
                          <button
                            type="button"
                            className={`${localStyles.activateBtn} ${
                              c.active ? localStyles.activateBtnActive : ""
                            }`}
                            disabled={c.active || isPending}
                            onClick={() => openActivateConfirm(c)}
                          >
                            {c.active ? "Kabinet Aktif" : "Jadikan Aktif"}
                          </button>
                          <button type="button" className={styles.linkBtn} onClick={() => openEdit(c)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            disabled={isPending}
                            onClick={() => openDeleteConfirm(c)}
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

      {confirmState && (
        <div
          className={localStyles.confirmBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="kabinet-confirm-title"
          onClick={() => {
            if (!isPending) setConfirmState(null);
          }}
        >
          <div className={localStyles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <h2 id="kabinet-confirm-title" className={localStyles.confirmTitle}>
              {confirmState.title}
            </h2>
            <p className={localStyles.confirmDesc}>{confirmState.description}</p>
            <div className={localStyles.confirmBox}>{confirmState.targetText}</div>
            <div className={localStyles.confirmActions}>
              <button
                type="button"
                className={styles.btnSecondary}
                disabled={isPending}
                onClick={() => setConfirmState(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className={confirmState.danger ? localStyles.btnDanger : styles.btnPrimary}
                disabled={isPending}
                onClick={confirmState.onConfirm}
              >
                {isPending ? "Memproses..." : confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
