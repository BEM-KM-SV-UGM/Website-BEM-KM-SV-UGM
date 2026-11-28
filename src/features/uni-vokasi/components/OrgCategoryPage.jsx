import Chip from "@/components/ui/Chip";
import OrganizationCard from "./OrganizationCard";
import HeroLogoCarousel from "./HeroLogoGrid";
import styles from "./OrgCategoryPage.module.css";

export default function OrgCategoryPage({ chip, title, description, organizations }) {
  return (
    <>
      <section className={styles.heroSection} aria-label={title}>
        <div className={`container ${styles.heroInner}`}>
          {/* Kiri: teks */}
          <div className={styles.heroText}>
            {chip && <Chip variant="primary">{chip}</Chip>}
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.description}>{description}</p>
          </div>

          {/* Kanan: carousel logo satu per satu */}
          <HeroLogoCarousel organizations={organizations} />
        </div>
      </section>

      <section className={styles.listSection} aria-label={`Daftar ${title}`}>
        <div className={`container ${styles.listInner}`}>
          <div className={styles.grid}>
            {organizations.map((org) => (
              <OrganizationCard
                key={org.id}
                shortName={org.shortName}
                name={org.name}
                logo={org.logo}
                instagramHandle={org.instagramHandle}
                instagramUrl={org.instagramUrl}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
