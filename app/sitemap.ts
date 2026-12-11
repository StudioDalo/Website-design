import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { publicUrl } from "@/lib/seo";
export const dynamic = "force-static";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, settings, articles } = await getContent();
  const real = projects.filter((project) => !project.placeholder);
  return real.length || articles.length
    ? [
        { url: publicUrl(settings) },
        ...["/work/", "/about/", "/contact/"].map(path => ({ url: publicUrl(settings, path) })),
        ...real.map((project) => ({
          url: publicUrl(settings, `/work/${project.slug}/`),
        })),
        ...(articles.length ? [{ url: publicUrl(settings, "/journal/") }] : []),
        ...articles.map((article) => ({
          url: publicUrl(settings, `/journal/${article.slug}/`),
          lastModified: article.publishedAt,
        })),
      ]
    : [];
}
