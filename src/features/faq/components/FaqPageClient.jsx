"use client";

import { useState } from "react";
import Link from "next/link";
import Chip from "@/components/ui/Chip";
import { siteConfig } from "@/config/site";
import { ChatRoundQuestionMarkIcon } from "@solar-icons/react/line-duotone/chat-round-question-mark";
import { MagnifierIcon } from "@solar-icons/react/line-duotone/magnifier";
import { AltArrowDownIcon } from "@solar-icons/react/line-duotone/alt-arrow-down";
import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
import styles from "./FaqPage.module.css";

export default function FaqPageClient({ faqs = [] }) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(faqs[0]?.id ?? null);

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? faqs.filter(
        (item) =>
          item.question.toLowerCase().includes(normalized) ||
          item.answer.toLowerCase().includes(normalized)
      )
    : faqs;

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <>
      {/* ---- Hero ---- */}
      <section className={styles.heroSection} aria-label="FAQ">
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <Chip variant="primary">Pusat Bantuan</Chip>
            <h1 className={styles.heroTitle}>Frequently Asked Questions</h1>
            <p className={styles.heroDesc}>
              Temukan jawaban cepat mengenai pendaftaran, advokasi, organisasi,
              kegiatan kemahasiswaan, dan layanan BEM KM SV UGM.
            </p>
          </div>

          <div className={styles.heroIllustration} aria-hidden="true">
            <ChatRoundQuestionMarkIcon size={88} />
          </div>
        </div>
      </section>

      {/* ---- Content ---- */}
      <section className={styles.faqSection} aria-label="Daftar Pertanyaan">
        <div className="container">
          <div className={styles.contentWrap}>
            {/* Search Bar */}
            <div className={styles.searchWrap}>
              <span className={styles.searchIcon} aria-hidden="true">
                <MagnifierIcon size={20} />
              </span>
              <input
                type="search"
                className={styles.searchInput}
                placeholder="Cari pertanyaan atau kata kunci..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Cari FAQ"
              />
            </div>

            {filtered.length > 0 && (
              <p className={styles.countText}>
                Menampilkan {filtered.length} dari {faqs.length} pertanyaan
              </p>
            )}

            {/* Accordion List */}
            {filtered.length === 0 ? (
              <div className={styles.emptyState} role="status">
                <ChatRoundQuestionMarkIcon size={48} className={styles.emptyIcon} aria-hidden="true" />
                <p className={styles.emptyText}>
                  {faqs.length === 0
                    ? "Belum ada FAQ yang dipublikasikan."
                    : "Tidak ada pertanyaan yang cocok dengan pencarianmu."}
                </p>
              </div>
            ) : (
              <div className={styles.list}>
                {filtered.map((item) => {
                  const isOpen = openId === item.id;
                  const panelId = `faq-page-panel-${item.id}`;
                  return (
                    <div
                      key={item.id}
                      className={`${styles.card} ${isOpen ? styles.cardOpen : ""}`}
                    >
                      <button
                        type="button"
                        className={styles.trigger}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                      >
                        <span className={styles.accentBar} aria-hidden="true" />
                        <span className={styles.question}>{item.question}</span>
                        <AltArrowDownIcon
                          size={20}
                          className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (
                        <div id={panelId} className={styles.answer}>
                          <p>{item.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Bottom CTA */}
            <div className={styles.ctaBanner}>
              <div className={styles.ctaBannerText}>
                <h2 className={styles.ctaBannerTitle}>Masih punya pertanyaan lain?</h2>
                <p className={styles.ctaBannerDesc}>
                  Sampaikan aspirasi melalui Aduan Vokasi atau hubungi narahubung resmi kami.
                </p>
              </div>
              <div className={styles.ctaBannerActions}>
                <Link href="/aduan-vokasi" className={styles.ctaPrimary}>
                  <span>Layanan Aduan Vokasi</span>
                  <ArrowRightUpIcon size={18} aria-hidden="true" />
                </Link>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.ctaSecondary}
                >
                  <span>Narahubung</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
