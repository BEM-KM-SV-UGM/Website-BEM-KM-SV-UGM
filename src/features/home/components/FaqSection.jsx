"use client";

import { useState } from "react";
import { AltArrowDownIcon } from "@solar-icons/react/line-duotone/alt-arrow-down";
import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
import Button from "@/components/ui/Button";
import { homeContent } from "../data/home";
import styles from "./FaqSection.module.css";

export default function FaqSection({ items = [] }) {
  const [openIds, setOpenIds] = useState([]);
  const { title, subtitle, ctaLabel, ctaHref } = homeContent.faq;

  const toggleItem = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className={styles.section} aria-labelledby="faq-section-title">
      <div className="container">
        <div className={styles.header} data-reveal="up">
          <h2 id="faq-section-title" className={styles.title}>
            {title}
          </h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>

        <div className={styles.grid} data-reveal="stagger" style={{ "--reveal-delay": "120ms" }}>
          {items.map((item) => {
            const isOpen = openIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`${styles.card} ${isOpen ? styles.cardOpen : ""}`}
              >
                <button
                  type="button"
                  className={styles.trigger}
                  aria-expanded={isOpen}
                  aria-controls={`${item.id}-panel`}
                  onClick={() => toggleItem(item.id)}
                >
                  <span className={styles.accentBar} aria-hidden="true" />
                  <span className={styles.question}>{item.question}</span>
                  <span className={styles.chevronWrap} aria-hidden="true">
                    <AltArrowDownIcon
                      size={18}
                      className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div id={`${item.id}-panel`} className={styles.answer}>
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className={styles.actions} data-reveal="up" style={{ "--reveal-delay": "200ms" }}>
          <Button href={ctaHref} variant="primary" size="md" className={styles.cta}>
            <span className={styles.ctaInner}>
              <span>{ctaLabel}</span>
              <ArrowRightUpIcon size={18} aria-hidden="true" />
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
