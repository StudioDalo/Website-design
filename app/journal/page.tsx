import Link from "next/link";
import type { Metadata } from "next";
import { Media } from "@/components/media";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { articles } = await getContent();
  return {
    title: "Journal",
    description: "Notes on architecture, interiors and the work of Studio Da’lo.",
    alternates: { canonical: "/journal/" },
    robots: { index: articles.length > 0, follow: true },
  };
}

export default async function Journal() {
  const { articles } = await getContent();
  return (
    <main id="main" className="information-page journal-page">
      <header className="editorial-masthead">
        <h1>Journal</h1>
        <p>Notes on architecture, interiors and the work of the studio.</p>
      </header>
      {articles.length ? (
        <div className="journal-grid">
          {articles.map((article) => (
            <article key={article.slug}>
              <Link href={`/journal/${article.slug}/`}>
                {article.cover && <Media media={article.cover} sizes="(max-width: 720px) 100vw, 48vw" />}
                <time dateTime={article.publishedAt}>{new Date(article.publishedAt).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" })}</time>
                <h2>{article.title}</h2>
              </Link>
              <p>{article.summary}</p>
            </article>
          ))}
        </div>
      ) : (
        <p>The journal is awaiting its first publication.</p>
      )}
    </main>
  );
}
