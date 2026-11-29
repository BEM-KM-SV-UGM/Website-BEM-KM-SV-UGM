"use client";

import { useEffect, useState, useTransition, useRef } from "react";
import { PaperclipIcon } from "@solar-icons/react/line-duotone/paperclip";
import { CheckCircleIcon } from "@solar-icons/react/line-duotone/check-circle";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { DocumentTextIcon } from "@solar-icons/react/line-duotone/document-text";
import { CheckIcon } from "@solar-icons/react/line-duotone/check";
import { saveArticle, togglePublishArticle, deleteArticle } from "./actions";
import { BEM_DIVISIONS } from "@/lib/bemDivisions";
import { RichArticleBlocks } from "@/lib/articleContent";
import { normalizeExternalPhotoUrl } from "@/lib/articleMedia";
import RichArticleEditor from "./RichArticleEditor";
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
  if (editing && Array.isArray(editing.involved_people)) {
    return editing.involved_people.map((p) => ({
      name: p?.name || "",
      division: p?.division || BEM_DIVISIONS[0],
    }));
  }
  return [];
}

const DIVISION_ALIASES = {
  inti: "Pengurus Inti",
  pi: "Pengurus Inti",
  sekab: "Biro Sekretaris Kabinet",
  sekretaris: "Biro Sekretaris Kabinet",
  benkab: "Biro Bendahara Kabinet",
  bendahara: "Biro Bendahara Kabinet",
  psdm: "Biro Pengembangan Sumber Daya Manusia",
  kwu: "Biro Kewirausahaan dan Kemitraan",
  kewirus: "Biro Kewirausahaan dan Kemitraan",
  medinfo: "Biro Media dan Informasi",
  kastrat: "Kementerian Kajian Strategis",
  kesma: "Kementerian Kesejahteraan Mahasiswa",
  adkesma: "Kementerian Kesejahteraan Mahasiswa",
  miop: "Kementerian Manajemen Isu dan Opini",
  mikab: "Kementerian Minat dan Bakat",
  minbak: "Kementerian Minat dan Bakat",
  rak: "Kementerian Riset Aplikatif dan Keilmuan",
  riset: "Kementerian Riset Aplikatif dan Keilmuan",
  sinergi: "Kementerian Sinergi Mahasiswa",
  jarek: "Kementerian Jaringan Eksternal",
  eksternal: "Kementerian Jaringan Eksternal",
  sosmas: "Kementerian Sosial Masyarakat",
};

function matchKnownDivision(raw) {
  const clean = String(raw || "").trim().toLowerCase();
  if (!clean) return null;
  const exact = BEM_DIVISIONS.find((d) => d.toLowerCase() === clean);
  if (exact) return exact;
  if (DIVISION_ALIASES[clean]) return DIVISION_ALIASES[clean];
  const partial = BEM_DIVISIONS.filter((d) => d.toLowerCase().includes(clean));
  return partial.length === 1 ? partial[0] : null;
}

function parseBatchPeopleLines(text, fallbackDivision) {
  const nonEmpty = String(text || "")
    .split(/\r?\n/)
    .map((line, index) => ({ line: line.trim(), lineNo: index + 1 }))
    .filter((item) => item.line.length > 0);

  const errors = [];
  const parsed = [];

  for (const { line, lineNo } of nonEmpty) {
    const matchSep = line.match(/\s[-|]\s|\t|,/);
    if (!matchSep) {
      parsed.push({ name: line, division: fallbackDivision });
      continue;
    }

    const sepIdx = matchSep.index;
    const sepLen = matchSep[0].length;
    const name = line.slice(0, sepIdx).trim();
    const rawDiv = line.slice(sepIdx + sepLen).trim();

    if (!name) {
      errors.push(`Baris ${lineNo}: nama tidak boleh kosong.`);
      continue;
    }
    if (!rawDiv) {
      parsed.push({ name, division: fallbackDivision });
      continue;
    }

    const matchedDiv = matchKnownDivision(rawDiv);
    if (!matchedDiv) {
      errors.push(
        `Baris ${lineNo}: "${rawDiv}" tidak cocok dengan Biro/Kementerian resmi.`
      );
      continue;
    }
    parsed.push({ name, division: matchedDiv });
  }

  return { parsed, errors, totalLines: nonEmpty.length };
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
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fieldError, setFieldError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    setFieldError("");
    onErrorChange?.("");

    if (!file) {
      setFileInfo(null);
      setPreviewUrl(null);
      return;
    }

    if (file.size > MAX_BYTES) {
      const msg = `Ukuran file terlalu besar (${(file.size / (1024 * 1024)).toFixed(2)} MB). Maksimal 5 MB.`;
      setFieldError(msg);
      onErrorChange?.(msg);
      setFileInfo(null);
      setPreviewUrl(null);
      e.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;

      if (w <= h) {
        URL.revokeObjectURL(objectUrl);
        const msg = `Gambar wajib landscape (lebar > tinggi). Dimensi file Anda: ${w}×${h} px.`;
        setFieldError(msg);
        onErrorChange?.(msg);
        setFileInfo(null);
        setPreviewUrl(null);
        if (ref.current) ref.current.value = "";
        return;
      }

      if (w < MIN_W || h < MIN_H) {
        URL.revokeObjectURL(objectUrl);
        const msg = `Resolusi gambar terlalu kecil (${w}×${h} px). Minimal ${MIN_W}×${MIN_H} px.`;
        setFieldError(msg);
        onErrorChange?.(msg);
        setFileInfo(null);
        setPreviewUrl(null);
        if (ref.current) ref.current.value = "";
        return;
      }

      if (w > MAX_W || h > MAX_H) {
        URL.revokeObjectURL(objectUrl);
        const msg = `Resolusi gambar terlalu besar (${w}×${h} px). Maksimal ${MAX_W}×${MAX_H} px.`;
        setFieldError(msg);
        onErrorChange?.(msg);
        setFileInfo(null);
        setPreviewUrl(null);
        if (ref.current) ref.current.value = "";
        return;
      }

      setFileInfo({ name: file.name, width: w, height: h });
      setPreviewUrl(objectUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const msg = "File gambar tidak dapat dibaca.";
      setFieldError(msg);
      onErrorChange?.(msg);
      setFileInfo(null);
      setPreviewUrl(null);
      if (ref.current) ref.current.value = "";
    };
    img.src = objectUrl;
  };

  const activePreview = previewUrl || currentUrl || "";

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

      {activePreview && (
        <div className={localStyles.headerPreviewBox}>
          <div className={localStyles.headerPreviewFrame}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePreview}
              alt="Pratinjau gambar header artikel"
              className={localStyles.headerPreviewImg}
            />
          </div>
          <div className={localStyles.headerPreviewMeta}>
            {fileInfo ? (
              <>
                <CheckCircleIcon
                  size={15}
                  style={{ color: "var(--green-200)", flexShrink: 0 }}
                  aria-hidden="true"
                />
                <span>
                  {fileInfo.name} ({fileInfo.width}×{fileInfo.height} px · Landscape · siap dikompres ke WebP)
                </span>
              </>
            ) : (
              <span>Pratinjau gambar header saat ini</span>
            )}
          </div>
        </div>
      )}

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
        <span>{activePreview ? "Ganti gambar landscape" : "Pilih file gambar landscape"}</span>
      </button>

      {fieldError && (
        <p className={styles.errorBanner} role="alert">
          <DangerTriangleIcon size={16} aria-hidden="true" />
          <span>{fieldError}</span>
        </p>
      )}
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
  const [batchDefaultDiv, setBatchDefaultDiv] = useState(
    () => (isEditor && lockedDivision ? lockedDivision : BEM_DIVISIONS[0])
  );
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
    setInvolvedPeople((prev) => prev.filter((_, i) => i !== idx));
  };

  const batchPreview = parseBatchPeopleLines(batchText, batchDefaultDiv);

  const applyBatchPeople = () => {
    setBatchError("");
    if (batchPreview.totalLines === 0) {
      setBatchError("Masukkan minimal 1 baris nama (bisa langsung nama saja atau Nama - Biro/Kementerian).");
      return;
    }
    if (batchPreview.errors.length > 0) {
      setBatchError(batchPreview.errors.join(" "));
      return;
    }

    setInvolvedPeople((prev) => {
      const cleanedPrev = prev.filter((p) => p.name.trim() !== "");
      return [...cleanedPrev, ...batchPreview.parsed];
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
                Judul, penyunting, slug URL, dan ringkasan yang tampil pada kartu artikel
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
              placeholder="Opsional. Jika dikosongkan, otomatis diambil dari isi artikel..."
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
                Pilih satu atau lebih Biro/Kementerian yang berkolaborasi pada artikel ini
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
                <span>Pihak yang Terlibat (Opsional)</span>
              </h3>
              <p className={localStyles.sectionStepDesc}>
                Ditampilkan di bawah isi artikel apabila diisi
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
              <div style={{ display: "grid", gap: "var(--spacing-3)" }}>
                <label className={styles.label}>
                  <span>Biro / Kementerian Default (jika baris hanya berisi nama)</span>
                  <select
                    className={styles.select}
                    value={batchDefaultDiv}
                    onChange={(e) => setBatchDefaultDiv(e.target.value)}
                  >
                    {BEM_DIVISIONS.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                </label>

                <p className={localStyles.batchHint}>
                  Tempel daftar nama (1 baris = 1 orang). Cukup tulis{" "}
                  <strong>Nama saja</strong> (pakai biro default di atas), atau{" "}
                  <strong>Nama - Biro/Singkatan</strong> (mis. <code>Medinfo</code>,{" "}
                  <code>Kastrat</code>, <code>PSDM</code>):
                  <code className={localStyles.batchExample}>
                    Ahmad Rizwan Hamka
                    <br />
                    Bitha - Kewirausahaan
                    <br />
                    Nadia - Medinfo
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
                  placeholder={"Ahmad Rizwan Hamka\nBitha - Kewirausahaan\nNadia - Medinfo"}
                />

                {batchPreview.totalLines > 0 && !batchError && (
                  <p style={{ margin: 0, fontSize: "var(--text-b4)", color: batchPreview.errors.length > 0 ? "var(--secondary-600)" : "var(--green-200)", fontWeight: 600 }}>
                    {batchPreview.errors.length > 0
                      ? `${batchPreview.parsed.length} valid, ${batchPreview.errors.length} baris perlu dicek (${batchPreview.errors[0]})`
                      : `${batchPreview.parsed.length} orang siap ditambahkan ke daftar.`}
                  </p>
                )}

                {batchError && (
                  <p className={styles.errorBanner} role="alert">
                    <DangerTriangleIcon size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                    <span>{batchError}</span>
                  </p>
                )}

                <div style={{ display: "flex", gap: "var(--spacing-2)", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={applyBatchPeople}
                  >
                    {batchPreview.parsed.length > 0
                      ? `Tambahkan ${batchPreview.parsed.length} Orang`
                      : "Terapkan ke Daftar"}
                  </button>
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    onClick={() => {
                      setBatchText("");
                      setBatchError("");
                      setShowBatch(false);
                    }}
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          )}

          {involvedPeople.length === 0 ? (
            <p style={{ margin: 0, fontSize: "var(--text-b3)", color: "var(--neutral-800)" }}>
              Belum ada pihak terlibat yang ditambahkan (opsional). Klik{" "}
              <strong>+ Tambah Orang</strong> atau <strong>Batch Input</strong> jika ingin menambahkan.
            </p>
          ) : (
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
                      placeholder="Nama lengkap (opsional)"
                      aria-label={`Nama orang terlibat ${idx + 1}`}
                    />
                    <select
                      className={styles.select}
                      value={person.division}
                      onChange={(e) => updatePerson(idx, "division", e.target.value)}
                      aria-label={`Biro atau Kementerian orang terlibat ${idx + 1}`}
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
                    >
                      Hapus
                    </button>
                  </div>
                );
              })}
            </div>
          )}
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
                Gunakan toolbar untuk format tebal, miring, subjudul, daftar poin, penomoran, kutipan, atau tautan
              </p>
            </div>
          </div>

          <RichArticleEditor
            key={editing?.id || "new"}
            name="content"
            defaultValue={editing?.content || ""}
            required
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
                Satu gambar utama landscape untuk header dan maksimal 6 tautan foto dokumentasi eksternal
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
                  Tempel link HTTPS eksternal (mis. Google Drive). Foto dapat diperbesar di halaman artikel.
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
                Gambar header artikel otomatis menjadi foto dokumentasi pertama. Klik <strong>+ Tambah Foto</strong> bila ingin menambahkan foto kegiatan lain.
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
        {isEditor ? (
          <p className={localStyles.draftNotice}>
            Artikel disimpan sebagai draf dan perlu persetujuan admin sebelum tayang.
          </p>
        ) : (
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              name="published"
              defaultChecked={editing ? editing.published : false}
            />
            <span>Publikasikan sekarang</span>
          </label>
        )}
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
            {isPending
              ? "Menyimpan..."
              : isEditor
                ? editing
                  ? "Simpan ke Draf"
                  : "Kirim ke Draf"
                : editing
                  ? "Simpan Perubahan"
                  : "Simpan Artikel"}
          </button>
        </div>
      </div>
    </form>
  );
}

function FilterDropdown({ label, value, options, activeWhenNot, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const currentOption = options.find((opt) => opt.value === value) || options[0];
  const isFiltered = activeWhenNot !== undefined && value !== activeWhenNot;

  return (
    <div ref={wrapRef} className={localStyles.dropdown}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${localStyles.dropdownTrigger} ${
          isFiltered ? localStyles.dropdownTriggerActive : ""
        }`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={localStyles.dropdownTriggerLabel}>{currentOption?.label}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          className={`${localStyles.dropdownChevron} ${
            open ? localStyles.dropdownChevronOpen : ""
          }`}
        >
          <path
            d="M3 4.5L6 7.5L9 4.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul className={localStyles.dropdownMenu} role="listbox" aria-label={label}>
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <li key={opt.value} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`${localStyles.dropdownItem} ${
                    selected ? localStyles.dropdownItemActive : ""
                  }`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  {opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function VokasipediaManager({ initialArticles, profile, loadError }) {
  const [viewMode, setViewMode] = useState("list"); // "list" | "create" | "edit"
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "published" | "draft"
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest"); // "newest" | "oldest" | "title_asc" | "title_desc"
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

  const filtered = initialArticles
    .filter((a) => {
      if (statusFilter === "published" && !a.published) return false;
      if (statusFilter === "draft" && a.published) return false;

      if (divisionFilter !== "all") {
        const divList =
          Array.isArray(a.divisions) && a.divisions.length > 0
            ? a.divisions
            : a.division
              ? [a.division]
              : [];
        if (!divList.includes(divisionFilter)) return false;
      }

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
    })
    .sort((a, b) => {
      if (sortBy === "title_asc") return a.title.localeCompare(b.title, "id");
      if (sortBy === "title_desc") return b.title.localeCompare(a.title, "id");
      const timeA = new Date(a.published_at || a.created_at).getTime() || 0;
      const timeB = new Date(b.published_at || b.created_at).getTime() || 0;
      return sortBy === "oldest" ? timeA - timeB : timeB - timeA;
    });

  const [confirmState, setConfirmState] = useState(null);
  const [previewArticle, setPreviewArticle] = useState(null);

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

  const executeSave = (formData) => {
    setNotice(null);
    const isEdit = Boolean(editing);
    startTransition(async () => {
      const res = await saveArticle(formData);
      setConfirmState(null);
      if (res?.error) {
        setNotice({ type: "error", text: res.error });
      } else {
        setEditing(null);
        setViewMode("list");
        setNotice({
          type: "success",
          text: isEditor
            ? isEdit
              ? "Perubahan artikel disimpan sebagai draf dan menunggu persetujuan admin."
              : "Artikel berhasil dikirim sebagai draf dan menunggu persetujuan admin."
            : isEdit
              ? "Perubahan artikel berhasil disimpan."
              : "Artikel baru berhasil disimpan.",
        });
        if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  const handleSubmit = (formData) => {
    const title = String(formData.get("title") || "").trim() || "Artikel tanpa judul";
    const isEdit = Boolean(editing);
    setConfirmState({
      kind: "save",
      title: isEditor
        ? isEdit
          ? "Simpan perubahan ke draf?"
          : "Kirim artikel ke draf?"
        : isEdit
          ? "Simpan perubahan artikel?"
          : "Simpan artikel baru?",
      articleTitle: title,
      description: isEditor
        ? "Artikel berikut akan disimpan sebagai draf dan menunggu persetujuan admin sebelum tayang:"
        : isEdit
          ? "Perubahan pada artikel di bawah ini akan langsung diperbarui:"
          : "Artikel berikut akan ditambahkan ke daftar Vokasipedia:",
      confirmLabel: isEditor ? "Simpan ke Draf" : "Simpan",
      danger: false,
      onConfirm: () => executeSave(formData),
    });
  };

  useEffect(() => {
    if (!confirmState && !previewArticle) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isPending) {
        if (confirmState) setConfirmState(null);
        else if (previewArticle) setPreviewArticle(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmState, previewArticle, isPending]);

  const previewModal = previewArticle ? (() => {
    const previewDivs =
      Array.isArray(previewArticle.divisions) && previewArticle.divisions.length > 0
        ? previewArticle.divisions
        : previewArticle.division
          ? [previewArticle.division]
          : [];
    const previewPeople = Array.isArray(previewArticle.involved_people)
      ? previewArticle.involved_people
      : [];
    const rawPreviewDocs = Array.isArray(previewArticle.documentation_photos)
      ? previewArticle.documentation_photos
      : [];
    const previewDocs = Array.from(
      new Set([
        ...(previewArticle.thumbnail_url ? [previewArticle.thumbnail_url] : []),
        ...rawPreviewDocs,
      ])
    );

    return (
      <div
        className={localStyles.confirmBackdrop}
        role="dialog"
        aria-modal="true"
        aria-labelledby="vokasi-preview-title"
        onClick={() => {
          if (!isPending) setPreviewArticle(null);
        }}
      >
        <div className={localStyles.previewModal} onClick={(e) => e.stopPropagation()}>
          <div className={localStyles.previewHeader}>
            <div className={localStyles.previewHeaderLeft}>
              <h2 id="vokasi-preview-title" className={localStyles.confirmTitle}>
                {!isEditor && !previewArticle.published
                  ? "Tinjau & Approve Artikel"
                  : "Pratinjau Artikel"}
              </h2>
              <span
                className={`${previewArticle.published ? styles.badgePub : styles.badgeDraft} ${localStyles.statusReadonly}`}
              >
                {previewArticle.published ? "Published" : "Pending"}
              </span>
            </div>
            <button
              type="button"
              className={localStyles.confirmClose}
              disabled={isPending}
              onClick={() => setPreviewArticle(null)}
              aria-label="Tutup pratinjau"
            >
              ×
            </button>
          </div>

          <div className={localStyles.previewBody}>
            <div className={localStyles.previewHero}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewArticle.thumbnail_url || "/images/news/placeholder.svg"}
                alt={previewArticle.title}
                className={localStyles.previewHeroImg}
              />
            </div>

            {previewDivs.length > 0 && (
              <div className={localStyles.previewChips}>
                {previewDivs.map((div) => (
                  <span key={div} className={localStyles.previewChip}>
                    {div}
                  </span>
                ))}
              </div>
            )}

            <h3 className={localStyles.previewArticleTitle}>{previewArticle.title}</h3>

            <div className={localStyles.previewMetaRow}>
              <span>
                Penulis: <strong>{previewArticle.author || "-"}</strong>
              </span>
              <span>
                {new Date(previewArticle.published_at || previewArticle.created_at).toLocaleDateString(
                  "id-ID",
                  { day: "numeric", month: "long", year: "numeric" }
                )}
              </span>
              <span>/{previewArticle.slug}</span>
            </div>

            {previewArticle.excerpt && (
              <p className={localStyles.previewExcerpt}>{previewArticle.excerpt}</p>
            )}

            <div className={localStyles.previewContent}>
              <RichArticleBlocks
                content={previewArticle.content}
                emptyText={<p style={{ color: "var(--neutral-800)" }}>Belum ada isi artikel.</p>}
              />
            </div>

            {previewPeople.length > 0 && (
              <div className={localStyles.previewSubSection}>
                <p className={localStyles.previewSubLabel}>Pihak yang Terlibat</p>
                <ul className={localStyles.previewPeopleList}>
                  {previewPeople.map((person, idx) => (
                    <li key={`${person.name}-${idx}`}>
                      <strong>{person.name}</strong> ({person.division})
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {previewDocs.length > 0 && (
              <div className={localStyles.previewSubSection}>
                <p className={localStyles.previewSubLabel}>
                  Dokumentasi Foto Eksternal ({previewDocs.length} foto)
                </p>
                <div className={localStyles.previewDocGrid}>
                  {previewDocs.map((url, idx) => {
                    const imgSrc = normalizeExternalPhotoUrl(url);
                    return (
                      <div key={`${url}-${idx}`} className={localStyles.previewDocItem}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgSrc || url}
                          alt={`Dokumentasi ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className={localStyles.previewDocImg}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className={localStyles.previewFooter}>
            <button
              type="button"
              className={styles.btnSecondary}
              disabled={isPending}
              onClick={() => {
                const target = previewArticle;
                setPreviewArticle(null);
                openEdit(target);
              }}
            >
              Edit Artikel
            </button>

            <div className={localStyles.previewFooterRight}>
              <button
                type="button"
                className={styles.btnSecondary}
                disabled={isPending}
                onClick={() => setPreviewArticle(null)}
              >
                Tutup
              </button>
              {!isEditor && !previewArticle.published && (
                <button
                  type="button"
                  className={localStyles.btnApprovePrimary}
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      const target = previewArticle;
                      const res = await togglePublishArticle(target.id, true);
                      setPreviewArticle(null);
                      if (res?.error) {
                        setNotice({ type: "error", text: res.error });
                      } else {
                        setNotice({
                          type: "success",
                          text: `Artikel "${target.title}" berhasil disetujui dan diterbitkan.`,
                        });
                      }
                    })
                  }
                >
                  {isPending ? "Memproses..." : "Approve & Terbitkan"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  })() : null;

  const confirmModal = confirmState ? (
    <div
      className={localStyles.confirmBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vokasi-confirm-title"
      onClick={() => {
        if (!isPending) setConfirmState(null);
      }}
    >
      <div className={localStyles.confirmModal} onClick={(e) => e.stopPropagation()}>
        <div className={localStyles.confirmHead}>
          <div className={localStyles.confirmIdentity}>
            <span
              className={
                confirmState.danger ? localStyles.confirmIconDanger : localStyles.confirmIcon
              }
              aria-hidden="true"
            >
              {confirmState.danger ? (
                <DangerTriangleIcon size={18} />
              ) : (
                <CheckCircleIcon size={18} />
              )}
            </span>
            <h2 id="vokasi-confirm-title" className={localStyles.confirmTitle}>
              {confirmState.title}
            </h2>
          </div>
          <button
            type="button"
            className={localStyles.confirmClose}
            disabled={isPending}
            onClick={() => setConfirmState(null)}
            aria-label="Tutup dialog"
          >
            ×
          </button>
        </div>

        <p className={localStyles.confirmDesc}>{confirmState.description}</p>
        {confirmState.articleTitle && (
          <div
            className={
              confirmState.danger
                ? localStyles.confirmArticleBoxDanger
                : localStyles.confirmArticleBox
            }
          >
            {confirmState.articleTitle}
          </div>
        )}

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
  ) : null;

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
        {confirmModal}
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
              <span>Menunggu Approval</span>
              <span className={localStyles.statusCount}>{draftCount}</span>
            </button>
          </div>

          <div className={localStyles.toolbarControls}>
            <FilterDropdown
              label="Filter biro atau kementerian"
              value={divisionFilter}
              activeWhenNot="all"
              onChange={setDivisionFilter}
              options={[
                { value: "all", label: "Semua Biro / Kementerian" },
                ...BEM_DIVISIONS.map((div) => ({ value: div, label: div })),
              ]}
            />

            <FilterDropdown
              label="Urutkan artikel"
              value={sortBy}
              onChange={setSortBy}
              options={[
                { value: "newest", label: "Urutkan: Terbaru" },
                { value: "oldest", label: "Urutkan: Terlama" },
                { value: "title_asc", label: "Urutkan: Judul A-Z" },
                { value: "title_desc", label: "Urutkan: Judul Z-A" },
              ]}
            />

            <input
              type="search"
              placeholder="Cari judul, author, atau biro..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.search}
            />
          </div>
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
            <table className={`${styles.table} ${localStyles.articlesTable}`}>
              <thead>
                <tr>
                  <th style={{ width: 290 }}>Artikel</th>
                  <th style={{ width: 230 }}>Biro / Kementerian</th>
                  <th style={{ width: 120 }}>Author</th>
                  <th style={{ width: 116 }}>Tanggal</th>
                  <th style={{ width: 104 }}>Status</th>
                  <th style={{ width: isEditor ? 116 : 196 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => {
                  const divDisplay =
                    Array.isArray(a.divisions) && a.divisions.length > 0
                      ? a.divisions.join(", ")
                      : a.division || "-";

                  const openPublishConfirm = (nextPub) => {
                    setConfirmState({
                      kind: "publish",
                      title: nextPub ? "Setujui dan terbitkan artikel?" : "Simpan sebagai draf?",
                      articleTitle: a.title,
                      description: nextPub
                        ? "Artikel berikut akan disetujui dan langsung tayang di halaman publik Vokasipedia:"
                        : "Artikel berikut akan ditarik dari halaman publik dan kembali berstatus draf:",
                      confirmLabel: nextPub ? "Setujui & Terbitkan" : "Jadikan Draf",
                      danger: false,
                      onConfirm: () =>
                        startTransition(async () => {
                          const res = await togglePublishArticle(a.id, nextPub);
                          setConfirmState(null);
                          if (res?.error) {
                            setNotice({ type: "error", text: res.error });
                          } else {
                            setNotice({
                              type: "success",
                              text: nextPub
                                ? `Artikel "${a.title}" berhasil disetujui dan diterbitkan.`
                                : `Artikel "${a.title}" dikembalikan ke draf.`,
                            });
                          }
                        }),
                    });
                  };

                  return (
                    <tr key={a.id}>
                      <td>
                        <button
                          type="button"
                          className={localStyles.articleTitleBtn}
                          onClick={() => setPreviewArticle(a)}
                          title="Klik untuk melihat pratinjau artikel"
                        >
                          <div className={localStyles.articleTitleCell}>{a.title}</div>
                          <div className={localStyles.articleSlugCell}>/{a.slug}</div>
                        </button>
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
                        {isEditor ? (
                          <span
                            className={`${a.published ? styles.badgePub : styles.badgeDraft} ${localStyles.statusReadonly}`}
                            title={a.published ? "Sudah tayang" : "Menunggu approval admin"}
                          >
                            {a.published ? "Published" : "Pending"}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              a.published ? openPublishConfirm(false) : setPreviewArticle(a)
                            }
                            className={a.published ? styles.badgePub : styles.badgeDraft}
                            title={a.published ? "Klik untuk kembalikan ke draf" : "Tinjau & approve artikel"}
                          >
                            {a.published ? "Published" : "Pending"}
                          </button>
                        )}
                      </td>
                      <td>
                        <div className={styles.actionsCell}>
                          {!isEditor && !a.published && (
                            <button
                              type="button"
                              className={localStyles.approveBtn}
                              disabled={isPending}
                              onClick={() => setPreviewArticle(a)}
                            >
                              Approve
                            </button>
                          )}
                          <button type="button" className={styles.linkBtn} onClick={() => openEdit(a)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            disabled={isPending}
                            onClick={() =>
                              setConfirmState({
                                kind: "delete",
                                title: "Hapus artikel ini?",
                                articleTitle: a.title,
                                description:
                                  "Artikel berikut akan dihapus dan tidak tampil lagi di Vokasipedia:",
                                confirmLabel: "Hapus Artikel",
                                danger: true,
                                onConfirm: () =>
                                  startTransition(async () => {
                                    const res = await deleteArticle(a.id);
                                    setConfirmState(null);
                                    if (res?.error) {
                                      setNotice({ type: "error", text: res.error });
                                    } else {
                                      setNotice({
                                        type: "success",
                                        text: `Artikel "${a.title}" berhasil dihapus.`,
                                      });
                                    }
                                  }),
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
      {previewModal}
      {confirmModal}
    </div>
  );
}
