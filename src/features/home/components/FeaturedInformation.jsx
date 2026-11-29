import { ArrowRightUpIcon } from "@solar-icons/react/line-duotone/arrow-right-up";
import Button from "@/components/ui/Button";
import ArticleCard from "@/components/ui/ArticleCard";
import { getLatestArticles } from "@/features/vokasipedia/services/article.service";
import styles from "./FeaturedInformation.module.css";

export default async function FeaturedInformation({ articles }) {
  const latestArticles = (articles || (await getLatestArticles(4))).slice(0, 4);

  return (
    <section className={`container ${styles.section}`} aria-labelledby="vokasipedia-section-title">
      <div className={styles.header} data-reveal="up">
        <div className={styles.headingGroup}>
          <h2 id="vokasipedia-section-title" className={styles.title}>
            VokasiPedia
          </h2>
          <p className={styles.subtitle}>
            Ruang literasi digital dan kabar terkini seputar dunia kampus, riset terapan,
            pergerakan advokasi, dan prestasi mahasiswa SV UGM.
          </p>
        </div>

        <Button
          href="/vokasipedia"
          variant="primary"
          size="md"
          className={`${styles.cta} ${styles.ctaDesktop}`}
        >
          <span className={styles.ctaInner}>
            <span>Lihat VokasiPedia</span>
            <ArrowRightUpIcon size={18} aria-hidden="true" />
          </span>
        </Button>
      </div>

      <div className={styles.grid} data-reveal="stagger" style={{ "--reveal-delay": "150ms" }}>
        {latestArticles.map((article) => (
          <div key={article.id} style={{ height: "100%", minWidth: 0 }}>
            <ArticleCard
              image={article.thumbnail}
              imageAlt={article.title}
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
          </div>
        ))}
      </div>

      <div className={styles.ctaMobileWrap} data-reveal="up" style={{ "--reveal-delay": "200ms" }}>
        <Button
          href="/vokasipedia"
          variant="primary"
          size="md"
          className={`${styles.cta} ${styles.ctaMobile}`}
        >
          <span className={styles.ctaInner}>
            <span>Lihat VokasiPedia</span>
            <ArrowRightUpIcon size={18} aria-hidden="true" />
          </span>
        </Button>
      </div>
    </section>
  );
}
