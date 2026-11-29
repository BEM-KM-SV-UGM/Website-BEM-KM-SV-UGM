import { notFound } from "next/navigation";
import ArticleDetail from "@/features/vokasipedia/components/ArticleDetail";
import { getArticleBySlug } from "@/features/vokasipedia/services/article.service";
import {
  absoluteUrl,
  buildArticleDescription,
  buildArticleJsonLd,
  buildArticleKeywords,
  resolveOgImage,
  serializeJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: "Artikel Tidak Ditemukan", robots: { index: false, follow: false } };
  }

  const url = absoluteUrl(`/vokasipedia/${article.slug}`);
  const description = buildArticleDescription(article);
  const image = resolveOgImage(article.thumbnail);
  const people = (article.involvedPeople || []).map((p) => p.name);

  return {
    title: article.title,
    description,
    keywords: buildArticleKeywords(article),
    authors: [{ name: article.author }, ...people.map((name) => ({ name }))],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description,
      siteName: "BEM KM SV UGM",
      locale: "id_ID",
      publishedTime: article.date || undefined,
      modifiedTime: article.updatedAt || article.date || undefined,
      authors: [article.author, ...people],
      tags: article.divisions,
      images: [{ url: image, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: [image],
    },
  };
}

export default async function ArticleDetailPage({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildArticleJsonLd(article)) }}
      />
      <ArticleDetail article={article} />
    </>
  );
}
