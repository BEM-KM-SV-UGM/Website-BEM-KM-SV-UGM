"use client";

import { useState, useTransition } from "react";
import { DangerTriangleIcon } from "@solar-icons/react/line-duotone/danger-triangle";
import { ArrowLeftIcon } from "@solar-icons/react/line-duotone/arrow-left";
import { ChatRoundQuestionMarkIcon } from "@solar-icons/react/line-duotone/chat-round-question-mark";
import { createFaq, updateFaq, togglePublishFaq, deleteFaq } from "./actions";
import styles from "./faq.module.css";

export default function FaqManager({ initialFaqs, loadError }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [errorMsg, setErrorMsg] = useState(loadError || "");
  const [isPending, startTransition] = useTransition();

  const filtered = initialFaqs.filter(
    (f) =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (formData) => {
    setErrorMsg("");
    startTransition(async () => {
      const res = editing ? await updateFaq(formData) : await createFaq(formData);
      if (res?.error) setErrorMsg(res.error);
      else setEditing(null);
    });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kelola FAQ</h1>
          <p className={styles.sub}>Tambah, edit, dan atur status publikasi FAQ.</p>
        </div>
      </div>

      {errorMsg && (
        <p className={styles.errorBanner} role="alert">
          <DangerTriangleIcon size={18} aria-hidden="true" />
          <span>{errorMsg}</span>
        </p>
      )}

      {/* ── Form card ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            {editing ? "Edit FAQ" : "Tambah FAQ Baru"}
          </h2>
          {editing && (
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => setEditing(null)}
            >
              <ArrowLeftIcon size={16} aria-hidden="true" />
              <span>Batal edit</span>
            </button>
          )}
        </div>

        <form key={editing ? editing.id : "new"} action={handleSubmit}>
          {editing && <input type="hidden" name="id" value={editing.id} />}

          <div className={styles.formBody}>
            {/* Row 1: Pertanyaan + Urutan */}
            <div className={styles.grid2n}>
              <label className={styles.label}>
                <span className={styles.required}>Pertanyaan</span>
                <input
                  className={styles.input}
                  name="question"
                  defaultValue={editing?.question || ""}
                  placeholder="Masukkan pertanyaan..."
                  required
                />
              </label>
              <label className={styles.label}>
                Urutan
                <input
                  className={styles.input}
                  name="order_num"
                  type="number"
                  min="0"
                  defaultValue={editing?.order_num ?? 0}
                />
              </label>
            </div>

            {/* Row 2: Jawaban */}
            <label className={styles.label}>
              <span className={styles.required}>Jawaban</span>
              <textarea
                className={styles.textarea}
                name="answer"
                rows={4}
                defaultValue={editing?.answer || ""}
                placeholder="Tulis jawaban lengkap di sini..."
                required
              />
            </label>
          </div>

          <div className={styles.formFooter}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="published"
                defaultChecked={editing ? editing.published : true}
              />
              <span>Publikasikan sekarang</span>
            </label>
            <div className={styles.btnGroup}>
              {editing && (
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={() => setEditing(null)}
                >
                  Batal
                </button>
              )}
              <button type="submit" className={styles.btnPrimary} disabled={isPending}>
                {isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Tambah FAQ"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ── List card ── */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            Daftar FAQ
            <span style={{ fontSize: "var(--text-b4)", fontWeight: 400, color: "var(--neutral-800)", marginLeft: 8 }}>
              {filtered.length} item
            </span>
          </h2>
          <input
            type="search"
            placeholder="Cari pertanyaan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.search}
          />
        </div>

        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <ChatRoundQuestionMarkIcon size={36} className={styles.emptyIcon} aria-hidden="true" />
            <p>Belum ada data FAQ.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th style={{ width: 48 }}>#</th>
                  <th>Pertanyaan &amp; Jawaban</th>
                  <th style={{ width: 110 }}>Status</th>
                  <th style={{ width: 100 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((faq) => (
                  <tr key={faq.id}>
                    <td style={{ color: "var(--neutral-800)" }}>{faq.order_num}</td>
                    <td>
                      <div className={styles.qText}>{faq.question}</div>
                      <div className={styles.aText}>{faq.answer}</div>
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await togglePublishFaq(faq.id, !faq.published);
                            if (res?.error) setErrorMsg(res.error);
                          })
                        }
                        className={faq.published ? styles.badgePub : styles.badgeDraft}
                      >
                        {faq.published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td>
                      <div className={styles.actionsCell}>
                        <button
                          type="button"
                          className={styles.linkBtn}
                          onClick={() => setEditing(faq)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          disabled={isPending}
                          onClick={() =>
                            startTransition(async () => {
                              const res = await deleteFaq(faq.id);
                              if (res?.error) setErrorMsg(res.error);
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
