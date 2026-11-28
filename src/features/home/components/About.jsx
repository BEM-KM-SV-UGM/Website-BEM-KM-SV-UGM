import Image from "next/image";
import { Home2Icon } from "@solar-icons/react/bold-duotone/home-2";
import { KeyIcon } from "@solar-icons/react/bold-duotone/key";
import { LayersIcon } from "@solar-icons/react/bold-duotone/layers";
import { DocumentTextIcon } from "@solar-icons/react/bold-duotone/document-text";
import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
import Button from "@/components/ui/Button";
import { homeContent } from "../data/home";
import styles from "./About.module.css";

const HIGHLIGHT_ICONS = {
  home: Home2Icon,
  key: KeyIcon,
  layers: LayersIcon,
  document: DocumentTextIcon,
};

export default function About() {
  const { title, ctaLabel, ctaHref, image, imageAlt, description, highlights } =
    homeContent.about;

  return (
    <section className={styles.section} aria-labelledby="cabinet-section-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.media} data-reveal="zoom">
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className={styles.photo}
          />
        </div>

        <div className={styles.content}>
          <div className={styles.header} data-reveal="right" style={{ "--reveal-delay": "120ms" }}>
            <h2 id="cabinet-section-title" className={styles.title}>
              {title}
            </h2>
            <Button
              href={ctaHref}
              variant="white"
              size="md"
              className={styles.cta}
            >
              <span className={styles.ctaInner}>
                <span>{ctaLabel}</span>
                <ArrowRightUpIcon size={18} aria-hidden="true" />
              </span>
            </Button>
          </div>

          <p className={styles.description} data-reveal="up" style={{ "--reveal-delay": "220ms" }}>{description}</p>

          <ul className={styles.highlights} data-reveal="stagger" style={{ "--reveal-delay": "300ms" }}>
            {highlights.map((item) => {
              const Icon = HIGHLIGHT_ICONS[item.icon];
              return (
                <li key={item.id} className={styles.highlightItem}>
                  <span className={styles.iconBox} aria-hidden="true">
                    {Icon && <Icon size={24} />}
                  </span>
                  <span className={styles.highlightLabel}>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
