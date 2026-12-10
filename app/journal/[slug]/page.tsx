import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Media } from "@/components/media";
import { isStaticExport } from "@/lib/build-mode";
import { getContent } from "@/lib/content";
import { publicUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { articles } = await getContent();
  // Static exports require one parameter even when the journal has no articles.
  // This reserved slug cannot match a CMS article and resolves to notFound().
  if (isStaticExport() && !articles.length) {
    return [{ slug: "_empty" }];
  }
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { articles, settings } = await getContent();
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();
  const url = publicUrl(settings, `/journal/${slug}/`);
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      url,
      publishedTime: article.publishedAt,
      ...(article.cover ? { images: [{ url: article.cover.src, alt: article.cover.alt }] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const { articles } = await getContent();
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();
  const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(article.publishedAt));
  return (
    <main id="main" className="information-page journal-article">
      <Link href="/journal/">Back to the journal</Link>
      <article>
        <header className="editorial-masthead">
          <time dateTime={article.publishedAt}>{date}</time>
          <h1>{article.title}</h1>
          <p>{article.summary}</p>
        </header>
        {article.cover && (
          <figure>
            <Media media={article.cover} priority />
            <figcaption>{article.cover.caption || article.cover.credit}</figcaption>
          </figure>
        )}
        <div className="article-body">
          {article.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
      </article>
    </main>
  );
}
