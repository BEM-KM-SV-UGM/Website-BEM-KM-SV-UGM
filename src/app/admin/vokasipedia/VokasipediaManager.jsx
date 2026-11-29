"use client";

import { useState, useTransition, useRef } from "react";
import { PaperclipIcon } from "@solar-icons/react/line-duotone/paperclip";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { DocumentTextIcon } from "@solar-icons/react/line-duotone/document-text";
import { CheckIcon } from "@solar-icons/react/line-duotone/check";
import { saveArticle, togglePublishArticle, deleteArticle } from "./actions";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import styles from "../faq/faq.module.css";
import localStyles from "./vokasipedia.module.css";

const MAX_TITLE_WORDS = 12;
const MIN_W = 1200;
const MIN_H = 675;
const MAX_W = 3840;
const MAX_H = 2160;
const MAX_BYTES = 5 * 1024 * 1024;

function parseInitialDivisions(editing, isEditor, lockedDivision) {
  if (editing) {
    const arr =
      Array.isArray(editing.divisions) && editing.divisions.length > 0
        ? editing.divisions
        : [editing.division].filter(Boolean);
    const valid = arr.filter((d) => BEM_DIVISIONS.includes(d));
    if (isEditor && lockedDivision && !valid.includes(lockedDivision)) {
      return [lockedDivision, ...valid];
    }
    return valid.length > 0 ? valid : ["Biro Media dan Informasi"];
  }
  if (isEditor && lockedDivision) return [lockedDivision];
  return ["Biro Media dan Informasi"];
}

function parseInitialPeople(editing) {
  if (editing && Array.isArray(editing.involved_people) && editing.involved_people.length > 0) {
    return editing.involved_people.map((p) => ({
      name: p?.name || "",
      division: p?.division || BEM_DIVISIONS[0],
    }));
  }
  return [{ name: "", division: BEM_DIVISIONS[0] }];
}

function parseInitialPhotos(editing) {
  if (editing && Array.isArray(editing.documentation_photos)) {
    return editing.documentation_photos.slice(0, 6);
  }
  return [];
}

function LandscapeImageField({ name, label, currentUrl, onErrorChange }) {
  const ref = useRef(null);
  const [fileInfo, setFileInfo] = useState(null);
  const [fieldError, setFieldError] = useState("");

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    setFieldError("");
    onErrorChange?.("");

    if (!file) {
      setFileInfo(null);
      return;
    }

    if (file.size > MAX_BYTES) {
      const msg = `Ukuran file terlalu besar (${(file.size / (1024 * 1024)).toFixed(2)} MB). Maksimal 5 MB.`;
      setFieldError(msg);
      onErrorChange?.(msg);
      setFileInfo(null);
      e.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const w = img.naturalWidth;
      const h = img.naturalHeight;

      if (w <= h) {
        const msg = `Gambar wajib landscape (lebar > tinggi). Dimensi file Anda: ${w}×${h} px.`;
        setFieldError(msg);
        onErrorChange?.(msg);
        setFileInfo(null);
        if (ref.current) ref.current.value = "";
        return;
      }

      if (w < MIN_W || h < MIN_H) {
        const msg = `Resolusi gambar terlalu kecil (${w}×${h} px). Minimal ${MIN_W}×${MIN_H} px.`;
        setFieldError(msg);
        onErrorChange?.(msg);
        setFileInfo(null);
        if (ref.current) ref.current.value = "";
        return;
      }

      if (w > MAX_W || h > MAX_H) {
        const msg = `Resolusi gambar terlalu besar (${w}×${h} px). Maksimal ${MAX_W}×${MAX_H} px.`;
        setFieldError(msg);
        onErrorChange?.(msg);
        setFileInfo(null);
        if (ref.current) ref.current.value = "";
        return;
      }

      setFileInfo({ name: file.name, width: w, height: h });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const msg = "File gambar tidak dapat dibaca.";
      setFieldError(msg);
      onErrorChange?.(msg);
      setFileInfo(null);
      if (ref.current) ref.current.value = "";
    };
    img.src = objectUrl;
  };

  return (
    <div className={styles.fileWrap}>
      <span className={localStyles.fieldLabel}>{label}</span>

      <div className={localStyles.infoAlert} role="note">
        <DangerTriangleIcon
          size={18}
          style={{ flexShrink: 0, marginTop: 2, color: "var(--secondary-600)" }}
          aria-hidden="true"
        />
        <div className={localStyles.infoAlertContent}>
          <span className={localStyles.infoAlertTitle}>
            1 Gambar untuk Header &amp; Thumbnail (Wajib Landscape)
          </span>
          <div className={localStyles.infoAlertSpecs}>
            <span>Rekomendasi: <strong>1600×900 px (16:9)</strong></span>
            <span>Minimal: <strong>1200×675 px</strong></span>
            <span>Maksimal: <strong>3840×2160 px (5 MB)</strong></span>
          </div>
        </div>
      </div>

      <input
        ref={ref}
        className={styles.fileInput}
        type="file"
        name={name}
        accept="image/*"
        onChange={handleChange}
      />
      <button
        type="button"
        className={styles.fileBtn}
        style={{ backgroundColor: "var(--neutral-100)" }}
        onClick={() => ref.current?.click()}
      >
        <PaperclipIcon size={16} aria-hidden="true" />
        <span>{fileInfo ? "Ganti gambar landscape" : "Pilih file gambar landscape"}</span>
      </button>

      {fieldError && (
        <p className={styles.errorBanner} role="alert">
          <DangerTriangleIcon size={16} aria-hidden="true" />
          <span>{fieldError}</span>
        </p>
      )}

      {fileInfo ? (
        <span className={styles.fileSelected} style={{ color: "var(--neutral-1000)" }}>
          <CheckCircleIcon size={15} style={{ color: "var(--green-200)", flexShrink: 0 }} aria-hidden="true" />
          <span>
            {fileInfo.name} ({fileInfo.width}×{fileInfo.height} px · Landscape · siap dikompres ke WebP)
          </span>
        </span>
      ) : currentUrl ? (
        <span className={styles.fileSelected} style={{ color: "var(--neutral-900)" }}>
          Thumbnail saat ini: {currentUrl}
        </span>
      ) : null}
    </div>
  );
}

function ArticleForm({ editing, isEditor, defaultAuthor, lockedDivision, isPending, onSubmit, onCancel }) {
  const [titleValue, setTitleValue] = useState(() => editing?.title || "");
  const [selectedDivisions, setSelectedDivisions] = useState(() =>
    parseInitialDivisions(editing, isEditor, lockedDivision)
  );
  const [involvedPeople, setInvolvedPeople] = useState(() => parseInitialPeople(editing));
  const [showBatch, setShowBatch] = useState(false);
  const [batchText, setBatchText] = useState("");
  const [batchError, setBatchError] = useState("");
  const [docPhotos, setDocPhotos] = useState(() => parseInitialPhotos(editing));
  const [imageError, setImageError] = useState("");

  const titleWords = titleValue.trim() ? titleValue.trim().split(/\s+/).filter(Boolean).length : 0;
  const isTitleTooLong = titleWords > MAX_TITLE_WORDS;

  const toggleDivision = (div) => {
    if (isEditor && div === lockedDivision) return;
    setSelectedDivisions((prev) => {
      if (prev.includes(div)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== div);
      }
      return [...prev, div];
    });
  };

  const addPersonRow = () => {
    setInvolvedPeople((prev) => [
      ...prev,
      { name: "", division: selectedDivisions[0] || BEM_DIVISIONS[0] },
    ]);
  };

  const updatePerson = (idx, field, val) => {
    setInvolvedPeople((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: val } : p))
    );
  };

  const removePerson = (idx) => {
    setInvolvedPeople((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  };

  const matchKnownDivision = (raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return null;
    return BEM_DIVISIONS.find((d) => d.toLowerCase() === clean.toLowerCase()) || null;
  };

  const applyBatchPeople = () => {
    setBatchError("");
    const rawLines = batchText.split(/\r?\n/);
    const nonEmpty = rawLines
      .map((line, index) => ({ line: line.trim(), lineNo: index + 1 }))
      .filter((item) => item.line.length > 0);

    if (nonEmpty.length === 0) {
      setBatchError("Masukkan minimal 1 baris dengan format: Nama - Biro/Kementerian.");
      return;
    }

    const errors = [];
    const parsed = [];

    for (const { line, lineNo } of nonEmpty) {
      const sepIdx = line.indexOf(" - ");
      const dashIdx = sepIdx !== -1 ? sepIdx : line.indexOf("-");
      const sepLen = sepIdx !== -1 ? 3 : 1;

      if (dashIdx === -1) {
        errors.push(`Baris ${lineNo}: harus menggunakan pemisah "-" (Nama - Biro/Kementerian).`);
        continue;
      }

      const name = line.slice(0, dashIdx).trim();
      const rawDiv = line.slice(dashIdx + sepLen).trim();

      if (!name) {
        errors.push(`Baris ${lineNo}: nama tidak boleh kosong.`);
        continue;
      }

      const matchedDiv = matchKnownDivision(rawDiv);
      if (!matchedDiv) {
        errors.push(
          `Baris ${lineNo}: Biro/Kementerian "${rawDiv || "(kosong)"}" tidak terdaftar di daftar resmi.`
        );
        continue;
      }

      parsed.push({ name, division: matchedDiv });
    }

    if (errors.length > 0) {
      setBatchError(errors.join(" "));
      return;
    }

    setInvolvedPeople((prev) => {
      const cleanedPrev = prev.filter((p) => p.name.trim() !== "");
      return [...cleanedPrev, ...parsed];
    });
    setBatchText("");
    setBatchError("");
    setShowBatch(false);
  };

  const addPhotoRow = () => {
    setDocPhotos((prev) => (prev.length >= 6 ? prev : [...prev, ""]));
  };

  const updatePhoto = (idx, val) => {
    setDocPhotos((prev) => prev.map((p, i) => (i === idx ? val : p)));
  };

  const removePhoto = (idx) => {
    setDocPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <form action={onSubmit}>
      {editing && <input type="hidden" name="id" value={editing.id} />}
      <input
        type="hidden"
        name="involved_people_json"
        value={JSON.stringify(involvedPeople)}
      />
      <input
        type="hidden"
        name="documentation_photos_json"
        value={JSON.stringify(docPhotos.filter((u) => u.trim() !== ""))}
      />

      <div className={styles.formBody}>
        {/* 1. Informasi Utama */}
        <section className={localStyles.sectionBlock} aria-label="Informasi Utama">
          <div className={localStyles.sectionBlockHeader}>
            <div className={localStyles.sectionHeadingGroup}>
              <h3 className={localStyles.sectionStepTitle}>
                <span className={localStyles.sectionStepBadge}>1</span>
                <span>Informasi Utama</span>
              </h3>
              <p className={localStyles.sectionStepDesc}>
                Judul, penyunting, tautan URL, dan ringkasan artikel yang tampil di kartu VokasiPedia.
              </p>
            </div>
          </div>

          <div className={localStyles.fieldGroup}>
            <div className={localStyles.fieldLabelRow}>
              <label htmlFor="article-title" className={`${localStyles.fieldLabel} ${localStyles.fieldRequired}`}>
                Judul Artikel
              </label>
              <span
                className={localStyles.fieldHintInline}
                style={isTitleTooLong ? { color: "var(--red-200)", fontWeight: 700 } : undefined}
              >
                {titleWords} / {MAX_TITLE_WORDS} kata
              </span>
            </div>
            <input
              id="article-title"
              className={styles.input}
              name="title"
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              placeholder="Judul artikel yang jelas dan ringkas (maks. 12 kata)..."
              required
            />
            {isTitleTooLong && (
              <p className={styles.errorBanner} role="alert">
                <DangerTriangleIcon size={16} aria-hidden="true" />
                <span>
                  Judul maksimal {MAX_TITLE_WORDS} kata agar tampilan carousel dan kartu tetap rapi.
                </span>
              </p>
            )}
          </div>

          <div className={styles.grid2}>
            <div className={localStyles.fieldGroup}>
              <div className={localStyles.fieldLabelRow}>
                <label htmlFor="article-author" className={`${localStyles.fieldLabel} ${localStyles.fieldRequired}`}>
                  Author / Penyunting
                </label>
                <span className={localStyles.fieldHintInline}>
                  {isEditor ? "(Terkunci)" : "(Wajib)"}
                </span>
              </div>
              <input
                id="article-author"
                className={styles.input}
                name="author"
                defaultValue={isEditor ? defaultAuthor : editing?.author || defaultAuthor}
                readOnly={isEditor}
                placeholder="Nama penyunting (mis. Ahmad Rizwan Hamka)"
                style={
                  isEditor
                    ? { backgroundColor: "var(--neutral-400)", color: "var(--neutral-900)" }
                    : undefined
                }
                required
              />
            </div>

            <div className={localStyles.fieldGroup}>
              <div className={localStyles.fieldLabelRow}>
                <label htmlFor="article-slug" className={localStyles.fieldLabel}>
                  Slug URL
                </label>
                <span className={localStyles.fieldHintInline}>(Opsional · auto dari judul)</span>
              </div>
              <input
                id="article-slug"
                className={styles.input}
                name="slug"
                defaultValue={editing?.slug || ""}
                placeholder="contoh-slug-artikel"
              />
            </div>
          </div>

          <div className={localStyles.fieldGroup}>
            <div className={localStyles.fieldLabelRow}>
              <label htmlFor="article-excerpt" className={localStyles.fieldLabel}>
                Ringkasan (Excerpt)
              </label>
              <span className={localStyles.fieldHintInline}>(Tampil di daftar &amp; share IG)</span>
            </div>
            <input
              id="article-excerpt"
              className={styles.input}
              name="excerpt"
              defaultValue={editing?.excerpt || ""}
              placeholder="Ringkasan singkat artikel, maksimal 2 kalimat..."
            />
          </div>
        </section>

        {/* 2. Biro / Kementerian Pelaksana */}
        <section className={localStyles.sectionBlock} aria-label="Biro atau Kementerian Pelaksana">
          <div className={localStyles.sectionBlockHeader}>
            <div className={localStyles.sectionHeadingGroup}>
              <h3 className={localStyles.sectionStepTitle}>
                <span className={localStyles.sectionStepBadge}>2</span>
                <span>Biro / Kementerian Pelaksana</span>
              </h3>
              <p className={localStyles.sectionStepDesc}>
                Pilih 1 atau lebih Biro/Kementerian yang berkolaborasi dalam kegiatan atau artikel ini (tampil sebagai chip).
              </p>
            </div>
            <span className={localStyles.countPill}>
              {selectedDivisions.length} dipilih
            </span>
          </div>

          <div className={localStyles.divisionsGrid}>
            {BEM_DIVISIONS.map((div) => {
              const checked = selectedDivisions.includes(div);
              const locked = isEditor && div === lockedDivision;
              return (
                <label
                  key={div}
                  className={`${localStyles.divisionOption} ${
                    checked ? localStyles.divisionOptionChecked : ""
                  } ${locked ? localStyles.divisionOptionLocked : ""}`}
                >
                  <input
                    type="checkbox"
                    name="divisions"
                    value={div}
                    checked={checked}
                    onChange={() => toggleDivision(div)}
                    className={localStyles.hiddenCheckbox}
                  />
                  <span className={localStyles.customBox} aria-hidden="true">
                    {checked && <CheckIcon size={13} />}
                  </span>
                  <span className={localStyles.divisionText}>{div}</span>
                </label>
              );
            })}
          </div>
        </section>

        {/* 3. Pihak yang Terlibat */}
        <section className={localStyles.sectionBlock} aria-label="Pihak yang Terlibat">
          <div className={localStyles.sectionBlockHeader}>
            <div className={localStyles.sectionHeadingGroup}>
              <h3 className={localStyles.sectionStepTitle}>
                <span className={localStyles.sectionStepBadge}>3</span>
                <span className={localStyles.fieldRequired}>Pihak yang Terlibat</span>
              </h3>
              <p className={localStyles.sectionStepDesc}>
                Berbeda dengan penulis — tampil di section teratas artikel dalam format Nama — Asal Biro/Kementerian.
              </p>
            </div>
            <div className={localStyles.subActions}>
              <button
                type="button"
                className={`${localStyles.smallBtn} ${showBatch ? localStyles.smallBtnActive : ""}`}
                onClick={() => setShowBatch((v) => !v)}
              >
                {showBatch ? "Tutup Batch Input" : "Batch Input"}
              </button>
              <button
                type="button"
                className={localStyles.smallBtn}
                onClick={addPersonRow}
              >
                + Tambah Orang
              </button>
            </div>
          </div>

          {showBatch && (
            <div className={localStyles.batchBox}>
              <p className={localStyles.batchHint}>
                Tempel daftar banyak orang sekaligus (1 baris = 1 orang) dengan format{" "}
                <strong>Nama - Asal Biro/Kementerian</strong>:
                <code className={localStyles.batchExample}>
                  Bitha - Biro Kewirausahaan dan Kemitraan
                  <br />
                  Ahmad Rizwan - Biro Media dan Informasi
                </code>
              </p>
              <textarea
                className={styles.textarea}
                rows={4}
                value={batchText}
                onChange={(e) => {
                  setBatchText(e.target.value);
                  if (batchError) setBatchError("");
                }}
                placeholder={"Nama 1 - Biro Media dan Informasi\nNama 2 - Kementerian Kesejahteraan Mahasiswa"}
              />
              {batchError && (
                <p className={styles.errorBanner} role="alert">
                  <DangerTriangleIcon size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                  <span>{batchError}</span>
                </p>
              )}
              <div>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={applyBatchPeople}
                >
                  Terapkan ke Daftar
                </button>
              </div>
            </div>
          )}

          <div className={localStyles.repeaterList}>
            {involvedPeople.map((person, idx) => {
              const isCustomDivision =
                person.division && !BEM_DIVISIONS.includes(person.division);
              const selectOptions = isCustomDivision
                ? [person.division, ...BEM_DIVISIONS]
                : BEM_DIVISIONS;

              return (
                <div key={idx} className={localStyles.personRow}>
                  <span className={localStyles.rowBadge} aria-hidden="true">
                    {idx + 1}
                  </span>
                  <input
                    className={styles.input}
                    value={person.name}
                    onChange={(e) => updatePerson(idx, "name", e.target.value)}
                    placeholder="Nama lengkap"
                    aria-label={`Nama orang terlibat ${idx + 1}`}
                    required={idx === 0}
                  />
                  <select
                    className={styles.select}
                    value={person.division}
                    onChange={(e) => updatePerson(idx, "division", e.target.value)}
                    aria-label={`Biro atau Kementerian orang terlibat ${idx + 1}`}
                    required={idx === 0}
                  >
                    {selectOptions.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className={localStyles.removeBtn}
                    onClick={() => removePerson(idx)}
                    disabled={involvedPeople.length <= 1}
                  >
                    Hapus
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Konten Artikel */}
        <section className={localStyles.sectionBlock} aria-label="Konten Artikel">
          <div className={localStyles.sectionBlockHeader}>
            <div className={localStyles.sectionHeadingGroup}>
              <h3 className={localStyles.sectionStepTitle}>
                <span className={localStyles.sectionStepBadge}>4</span>
                <span className={localStyles.fieldRequired}>Isi Artikel</span>
              </h3>
              <p className={localStyles.sectionStepDesc}>
                Pisahkan paragraf dengan baris kosong (Enter 2×) agar mudah dibaca di halaman publik.
              </p>
            </div>
          </div>

          <textarea
            className={styles.textarea}
            name="content"
            rows={8}
            defaultValue={editing?.content || ""}
            placeholder="Tulis isi artikel di sini..."
            required
            style={{ minHeight: 180 }}
          />
        </section>

        {/* 5. Media Header/Thumbnail & Dokumentasi Foto Eksternal */}
        <section className={localStyles.sectionBlock} aria-label="Media dan Dokumentasi">
          <div className={localStyles.sectionBlockHeader}>
            <div className={localStyles.sectionHeadingGroup}>
              <h3 className={localStyles.sectionStepTitle}>
                <span className={localStyles.sectionStepBadge}>5</span>
                <span>Media Header &amp; Dokumentasi</span>
              </h3>
              <p className={localStyles.sectionStepDesc}>
                1 gambar utama landscape untuk header/thumbnail + maksimal 6 link foto dokumentasi eksternal.
              </p>
            </div>
          </div>

          <LandscapeImageField
            name="thumbnail"
            label="Gambar Header & Thumbnail Artikel"
            currentUrl={editing?.thumbnail_url}
            onErrorChange={setImageError}
          />

          <div style={{ paddingTop: "var(--spacing-3)", borderTop: "var(--stroke-0) solid var(--neutral-500)" }}>
            <div className={localStyles.sectionBlockHeader} style={{ borderBottom: "none", paddingBottom: "var(--spacing-3)" }}>
              <div className={localStyles.sectionHeadingGroup}>
                <span className={localStyles.fieldLabel}>
                  Dokumentasi Foto Eksternal (Maks. 6 Link)
                </span>
                <p className={localStyles.sectionStepDesc}>
                  Tempel link HTTPS eksternal (mis. Google Drive). Foto tidak dapat diklik di halaman artikel.
                </p>
              </div>
              <button
                type="button"
                className={localStyles.smallBtn}
                onClick={addPhotoRow}
                disabled={docPhotos.length >= 6}
              >
                + Tambah Foto ({docPhotos.length}/6)
              </button>
            </div>

            {docPhotos.length === 0 ? (
              <p className={localStyles.emptyPhotosNote}>
                Belum ada link dokumentasi tambahan. Klik <strong>+ Tambah Foto</strong> jika ingin menyertakan dokumentasi kegiatan.
              </p>
            ) : (
              <div className={localStyles.repeaterList}>
                {docPhotos.map((photoUrl, idx) => (
                  <div key={idx} className={localStyles.photoRow}>
                    <span className={localStyles.rowBadge}>#{idx + 1}</span>
                    <input
                      className={styles.input}
                      type="url"
                      value={photoUrl}
                      onChange={(e) => updatePhoto(idx, e.target.value)}
                      placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                      aria-label={`Link dokumentasi foto ${idx + 1}`}
                    />
                    <button
                      type="button"
                      className={localStyles.removeBtn}
                      onClick={() => removePhoto(idx)}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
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
            <button type="button" className={styles.btnSecondary} onClick={onCancel}>
              Batal
            </button>
          )}
          <button
            type="submit"
            className={styles.btnPrimary}
            disabled={isPending || Boolean(imageError) || isTitleTooLong}
          >
            {isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Artikel"}
          </button>
        </div>
      </div>
    </form>
  );
}

export default function VokasipediaManager({ initialArticles, profile, loadError }) {
  const [viewMode, setViewMode] = useState("list"); // "list" | "create" | "edit"
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "published" | "draft"
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState(
    loadError ? { type: "error", text: loadError } : null
  );
  const [isPending, startTransition] = useTransition();

  const isEditor = profile?.role === "editor";
  const defaultAuthor = profile?.username || "";
  const lockedDivision = profile?.division || "";

  const publishedCount = initialArticles.filter((a) => a.published).length;
  const draftCount = initialArticles.length - publishedCount;

  const filtered = initialArticles.filter((a) => {
    if (statusFilter === "published" && !a.published) return false;
    if (statusFilter === "draft" && a.published) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    const divisionsText =
      Array.isArray(a.divisions) && a.divisions.length > 0
        ? a.divisions.join(" ")
        : a.division || "";
    return (
      a.title.toLowerCase().includes(q) ||
      a.author.toLowerCase().includes(q) ||
      divisionsText.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setNotice(null);
    setEditing(null);
    setViewMode("create");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEdit = (article) => {
    setNotice(null);
    setEditing(article);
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
      const res = await saveArticle(formData);
      if (res?.error) {
        setNotice({ type: "error", text: res.error });
      } else {
        setEditing(null);
        setViewMode("list");
        setNotice({
          type: "success",
          text: isEdit ? "Perubahan artikel berhasil disimpan." : "Artikel baru berhasil disimpan.",
        });
        if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  if (viewMode !== "list") {
    return (
      <div className={styles.wrap}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>
              {viewMode === "edit" ? "Edit Artikel Vokasipedia" : "Tulis Artikel Baru"}
            </h1>
            <p className={styles.sub}>
              {viewMode === "edit" && editing?.title
                ? `Sedang menyunting: ${editing.title}`
                : "Lengkapi informasi artikel, biro pelaksana, pihak terlibat, gambar landscape, dan dokumentasi."}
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
          <ArticleForm
            key={editing ? editing.id : "new"}
            editing={editing}
            isEditor={isEditor}
            defaultAuthor={defaultAuthor}
            lockedDivision={lockedDivision}
            isPending={isPending}
            onSubmit={handleSubmit}
            onCancel={backToList}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola Vokasipedia</h1>
          <p className={styles.sub}>
            Kelola publikasi, sunting artikel, atau tulis artikel baru BEM KM SV UGM.
          </p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openCreate}>
          + Tulis Artikel Baru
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

      {/* ── List card (langsung di atas tanpa perlu scroll) ── */}
      <div className={styles.card}>
        <div className={localStyles.listToolbar}>
          <div className={localStyles.statusTabs} role="tablist" aria-label="Filter status artikel">
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "all"}
              className={`${localStyles.statusTab} ${
                statusFilter === "all" ? localStyles.statusTabActive : ""
              }`}
              onClick={() => setStatusFilter("all")}
            >
              <span>Semua</span>
              <span className={localStyles.statusCount}>{initialArticles.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "published"}
              className={`${localStyles.statusTab} ${
                statusFilter === "published" ? localStyles.statusTabActive : ""
              }`}
              onClick={() => setStatusFilter("published")}
            >
              <span>Published</span>
              <span className={localStyles.statusCount}>{publishedCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "draft"}
              className={`${localStyles.statusTab} ${
                statusFilter === "draft" ? localStyles.statusTabActive : ""
              }`}
              onClick={() => setStatusFilter("draft")}
            >
              <span>Draft</span>
              <span className={localStyles.statusCount}>{draftCount}</span>
            </button>
          </div>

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
            <p>
              {initialArticles.length === 0
                ? "Belum ada artikel. Klik '+ Tulis Artikel Baru' untuk mulai menulis."
                : "Tidak ada artikel yang cocok dengan filter atau pencarian."}
            </p>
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
                {filtered.map((a) => {
                  const divDisplay =
                    Array.isArray(a.divisions) && a.divisions.length > 0
                      ? a.divisions.join(", ")
                      : a.division || "—";
                  return (
                    <tr key={a.id}>
                      <td>
                        <div className={styles.qText}>{a.title}</div>
                        <div className={styles.aText}>/{a.slug}</div>
                      </td>
                      <td>{divDisplay}</td>
                      <td>{a.author}</td>
                      <td style={{ whiteSpace: "nowrap", color: "var(--neutral-900)" }}>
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
                              if (res?.error) setNotice({ type: "error", text: res.error });
                            })
                          }
                          className={a.published ? styles.badgePub : styles.badgeDraft}
                        >
                          {a.published ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td>
                        <div className={styles.actionsCell}>
                          <button type="button" className={styles.linkBtn} onClick={() => openEdit(a)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            disabled={isPending}
                            onClick={() =>
                              startTransition(async () => {
                                const res = await deleteArticle(a.id);
                                if (res?.error) setNotice({ type: "error", text: res.error });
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
