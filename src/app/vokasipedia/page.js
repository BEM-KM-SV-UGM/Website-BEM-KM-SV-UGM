import ArticleHero from "@/features/vokasipedia/components/ArticleHero";
import ArticleList from "@/features/vokasipedia/components/ArticleList";
import {
  getArticles,
  getDivisions,
  pickFeaturedArticles,
} from "@/features/vokasipedia/services/article.service";

export const revalidate = 60;

export const metadata = {
  title: "Vokasipedia",
  description: "Pusat artikel, berita, dan informasi BEM KM Sekolah Vokasi UGM.",
  alternates: { canonical: "/vokasipedia" },
  openGraph: {
    type: "website",
    url: "/vokasipedia",
    title: "Vokasipedia | BEM KM SV UGM",
    description: "Pusat artikel, berita, dan informasi BEM KM Sekolah Vokasi UGM.",
  },
};

export default async function VokasipediaPage() {
  const [articles, divisions] = await Promise.all([
    getArticles(),
    getDivisions(),
  ]);
  const featuredArticles = pickFeaturedArticles(articles);

  return (
    <>
      <ArticleHero articles={featuredArticles} />
      <ArticleList initialArticles={articles} divisions={divisions} />
    </>
  );
}
