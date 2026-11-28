"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import styles from "./OrgCategoryPage.module.css";

export default function HeroLogoCarousel({ organizations }) {
  const [current, setCurrent] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    if (organizations.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % organizations.length);
      setAnimKey((k) => k + 1);
    }, 2200);
    return () => clearInterval(timer);
  }, [organizations.length]);

  const org = organizations[current];

  return (
    <div className={styles.logoCarousel} aria-hidden="true">
      <div key={animKey} className={styles.logoCarouselItem}>
        <div className={styles.logoCarouselFrame}>
          <Image
            src={org.logo}
            alt={`Logo ${org.shortName || org.name}`}
            fill
            sizes="200px"
            className={styles.logoCarouselImg}
            priority
          />
        </div>
        <span className={styles.logoCarouselLabel}>{org.shortName || org.name}</span>
      </div>

      {/* Dot indicators */}
      {organizations.length > 1 && (
        <div className={styles.logoCarouselDots}>
          {organizations.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`${styles.dot} ${i === current ? styles.dotActive : ""}`}
              onClick={() => { setCurrent(i); setAnimKey((k) => k + 1); }}
              aria-label={`Logo ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
