"use client";

import { useMemo, useRef, useState } from "react";
import ArticleCard from "@/components/ui/ArticleCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/shared/EmptyState";
import useDebounce from "@/hooks/useDebounce";
import { AltArrowLeftIcon } from "@solar-icons/react/line-duotone/alt-arrow-left";
import { AltArrowRightIcon } from "@solar-icons/react/line-duotone/alt-arrow-right";
import ArticleFilter from "./ArticleFilter";
import styles from "./ArticleList.module.css";

// Jumlah card per halaman (3 kolom x 3 baris sesuai Figma).
const PAGE_SIZE = 9;

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);
  if (left > 2) pages.push("ellipsis-left");
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < totalPages - 1) pages.push("ellipsis-right");
  pages.push(totalPages);
  return pages;
}

export default function ArticleList({ initialArticles, divisions }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDivisions, setSelectedDivisions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const sectionRef = useRef(null);

  const debouncedQuery = useDebounce(searchQuery, 250);

  const filteredArticles = useMemo(() => {
    const query = debouncedQuery.trim().toLowerCase();

    return initialArticles.filter((article) => {
      const articleDivisions =
        article.divisions?.length > 0
          ? article.divisions
          : [article.ministry, article.division].filter(Boolean);

      const matchDivision =
        selectedDivisions.length === 0 ||
        articleDivisions.some((div) => selectedDivisions.includes(div));

      const searchable = [
        article.title,
        article.excerpt,
        article.author,
        ...(article.involvedPeople || []).flatMap((p) => [p.name, p.division]),
        ...articleDivisions,
        ...(article.content || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchDivision && (!query || searchable.includes(query));
    });
  }, [initialArticles, debouncedQuery, selectedDivisions]);

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleArticles = filteredArticles.slice(startIndex, startIndex + PAGE_SIZE);
  const isFiltering = searchQuery.trim() !== "" || selectedDivisions.length > 0;
  const pageNumbers = getPageNumbers(safePage, totalPages);

  // Setiap perubahan pencarian/filter mengembalikan daftar ke halaman pertama.
  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleToggleDivision = (division) => {
    setSelectedDivisions((current) =>
      current.includes(division)
        ? current.filter((item) => item !== division)
        : [...current, division]
    );
    setCurrentPage(1);
  };

  const handleClearDivisions = () => {
    setSelectedDivisions([]);
    setCurrentPage(1);
  };

  const handleResetAll = () => {
    setSearchQuery("");
    handleClearDivisions();
  };

  const handlePageChange = (page) => {
    const next = Math.max(1, Math.min(totalPages, page));
    if (next === safePage) return;
    setCurrentPage(next);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={sectionRef}
      id="artikel"
      className={styles.section}
      style={{ scrollMarginTop: "96px" }}
      aria-label="Daftar artikel"
    >
      <div className={`container ${styles.inner}`}>
        <ArticleFilter
          divisions={divisions}
          selectedDivisions={selectedDivisions}
          onToggleDivision={handleToggleDivision}
          onClearDivisions={handleClearDivisions}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
        />

        <p className={styles.srOnly} role="status" aria-live="polite">
          Menampilkan {visibleArticles.length} dari {filteredArticles.length} artikel (halaman{" "}
          {safePage} dari {totalPages})
        </p>

        {visibleArticles.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState
              title="Artikel tidak ditemukan"
              description="Coba kata kunci lain atau atur ulang filter."
            />
            {isFiltering && (
              <Button variant="outline" onClick={handleResetAll}>
                Atur ulang pencarian
              </Button>
            )}
          </div>
        ) : (
          <div className={styles.grid}>
            {visibleArticles.map((article) => (
              <ArticleCard
                key={article.id}
                image={article.thumbnail}
                imageAlt={`Dokumentasi: ${article.title}`}
                chips={
                  article.divisions?.length > 0
                    ? article.divisions
                    : [article.ministry, article.division].filter(Boolean)
                }
                title={article.title}
                excerpt={article.excerpt}
                date={article.date}
                href={`/vokasipedia/${article.slug}`}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className={styles.paginationWrap} aria-label="Navigasi halaman artikel">
            <span className={styles.paginationInfo}>
              {startIndex + 1}–{startIndex + visibleArticles.length} dari {filteredArticles.length} artikel
            </span>

            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.pageNavBtn}
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage === 1}
                aria-label="Halaman sebelumnya"
              >
                <AltArrowLeftIcon size={16} aria-hidden="true" />
                <span className={styles.pageNavText}>Sebelumnya</span>
              </button>

              <div className={styles.pageNumbers}>
                {pageNumbers.map((item) =>
                  typeof item === "string" ? (
                    <span key={item} className={styles.pageEllipsis} aria-hidden="true">
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      className={`${styles.pageBtn} ${item === safePage ? styles.pageBtnActive : ""}`}
                      onClick={() => handlePageChange(item)}
                      aria-label={`Halaman ${item}`}
                      aria-current={item === safePage ? "page" : undefined}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                className={styles.pageNavBtn}
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage === totalPages}
                aria-label="Halaman berikutnya"
              >
                <span className={styles.pageNavText}>Berikutnya</span>
                <AltArrowRightIcon size={16} aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </div>
    </section>
  );
}
