import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Media } from "@/components/media";
import { isStaticExport } from "@/lib/build-mode";
import { getContent } from "@/lib/content";
import { publicUrl } from "@/lib/seo";
import type { Media as MediaAsset } from "@/lib/types";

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
      ...(article.cover ? { images: [{ url: publicUrl(settings, article.cover.src), alt: article.cover.alt }] } : {}),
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
        {article.cover && <JournalFigure media={article.cover} priority />}
        <div className="article-body">
          {article.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
        {article.images?.length ? (
          <div className="journal-figures">
            {article.images.map((media) => <JournalFigure key={media.src} media={media} />)}
          </div>
        ) : null}
        <Link className="text-button" href="/contact/">Discuss your project</Link>
      </article>
    </main>
  );
}

function JournalFigure({ media, priority = false }: { media: MediaAsset; priority?: boolean }) {
  return (
    <figure>
      <Media media={media} priority={priority} contain signature={false} sizes="(max-width: 740px) 96vw, 960px" />
      <figcaption>
        {media.caption && <span>{media.caption}</span>}
        {media.credit && media.credit !== media.caption && <span>{media.credit}</span>}
      </figcaption>
    </figure>
  );
}
