import { cache } from "react";
import { fetchCmsContent } from "./cms";
import { getProjects } from "./projects";
import { defaultSettings } from "./site-settings";
import { studioJournal } from "./journal";

// Fetch only on the server. Browser bundles never receive API tokens.
export const getContent = cache(async () => {
  const cms = await fetchCmsContent();
  const source = cms ?? {
    projects: getProjects(),
    settings: defaultSettings,
    articles: [],
  };
  const articles = new Map(studioJournal.map((article) => [article.slug, article]));
  for (const article of source.articles) articles.set(article.slug, article);
  const content = {
    ...source,
    articles: Array.from(articles.values()).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
  };
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!productionHost) return content;
  return {
    ...content,
    settings: {
      ...content.settings,
      brand: {
        ...content.settings.brand,
        siteUrl: new URL(`https://${productionHost}`).origin,
      },
    },
  };
});
