"use client";

import { useState } from "react";
import { DownloadSquareIcon } from "@solar-icons/react/bold-duotone/download-square";
import { DocumentTextIcon } from "@solar-icons/react/line-duotone/document-text";
import styles from "./Kesekretariatan.module.css";

const TAB_LABELS = {
  midYear: "Laporan Tengah Tahun",
  endYear: "Laporan Akhir Tahun",
};

export default function CabinetLpj({ lpj, reports }) {
  const [activeTab, setActiveTab] = useState("midYear");

  const sourceData = lpj ?? reports;
  const reportData = sourceData?.[activeTab] || null;
  const rawUrl = reportData?.fileUrl || "";
  const isSafeDownloadUrl =
    typeof rawUrl === "string" &&
    rawUrl.length > 0 &&
    (rawUrl.startsWith("/") || /^https:\/\//i.test(rawUrl.trim()));

  const handleDownload = () => {
    if (isSafeDownloadUrl) {
      window.open(rawUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section
      id="lpj"
      className={`container ${styles.lpjSection}`}
      style={{ scrollMarginTop: "96px" }}
      aria-label="Laporan Pertanggung Jawaban"
    >
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Laporan Pertanggung Jawaban</h2>
        <p className={styles.sectionSubtitle}>
          Transparansi capaian program kerja dan pengelolaan organisasi BEM KM SV UGM.
        </p>
      </div>

      <div className={styles.lpjTableCard}>
        <div className={styles.lpjToolbar}>
          <div className={styles.tabGroup} role="tablist" aria-label="Pilihan Laporan">
            {Object.entries(TAB_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                className={`${styles.tabBtn} ${
                  activeTab === key ? styles.tabBtnActive : styles.tabBtnInactive
                }`}
                onClick={() => setActiveTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {isSafeDownloadUrl && (
            <button
              type="button"
              onClick={handleDownload}
              className={styles.downloadBtn}
              aria-label="Unduh Dokumen Laporan Pertanggung Jawaban (PDF)"
            >
              <DownloadSquareIcon size={20} className={styles.downloadIcon} />
              <span>Unduh PDF</span>
            </button>
          )}
        </div>

        <div className={styles.lpjViewerContainer}>
          {isSafeDownloadUrl ? (
            <div className={styles.spreadGrid}>
              <div className={styles.pdfPlaceholderPanel} aria-label="Preview Laporan Halaman 1" />
              <div className={styles.pdfPlaceholderPanel} aria-label="Preview Laporan Halaman 2" />
            </div>
          ) : (
            <div className={styles.lpjEmptyState}>
              <span className={styles.lpjEmptyIcon} aria-hidden="true">
                <DocumentTextIcon size={44} />
              </span>
              <p className={styles.lpjEmptyTitle}>{TAB_LABELS[activeTab]} Belum Tersedia</p>
              <p className={styles.lpjEmptyDesc}>
                Laporan ini belum diunggah. Pantau terus laman ini untuk pembaruan terkini.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
