import type { Article, Project, Media } from "./types";
import { defaultSettings, type SiteSettings } from "./site-settings";
import { instagramProfile, linkedinUrl, socialUrl } from "./social";
import { brand, capabilities, renovation } from "./settings";
import { isStaticExport } from "./build-mode";
import { accraSlug, previousAccraSlug } from "./accra-project";
import { publishedProject } from "./editorial-projects";

type RecordValue = Record<string, unknown>;
// Unique for this build process: prevent a host's restored fetch cache from
// serving the previous publication when the CMS webhook starts a new build.
const buildTag = `studio-dalo.${Date.now().toString(36)}`;
const record = (value: unknown): RecordValue =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as RecordValue)
    : {};
const text = (value: unknown) => (typeof value === "string" ? value : "");
const displayText = (value: unknown) => text(value).replace(
  /\bDarlington(?:\s+(?:Ugo|U\.?))?\s+Orji\b|\bDarlington(?=['’]s (?:work|portfolio)\b)/gi,
  brand.designer,
);
const requiredText = (value: unknown, field: string) => {
  const result = text(value).trim();
  if (!result) throw new Error(`Published CMS content is missing ${field}.`);
  return result;
};
export function mediaFromCms(value: unknown): Media {
  const m = record(value);
  const src = requiredText(m.src, "media source");
  // Only Sanity's asset CDN can supply CMS media. No arbitrary URL or HTML execution.
  const url = new URL(src);
  if (
    url.protocol !== "https:" ||
    url.hostname !== "cdn.sanity.io" ||
    url.username ||
    url.password ||
    url.port
  )
    throw new Error("CMS media must use the Sanity HTTPS asset CDN.");
  const width = Number(m.width),
    height = Number(m.height);
  if (!(width > 0 && height > 0 && width <= 50000 && height <= 50000))
    throw new Error("CMS media needs valid dimensions.");
  const type =
    m.type === "video" ? "video" : m.type === "drawing" ? "drawing" : "image";
  const poster = text(m.poster);
  if (type === "video") {
    const p = new URL(poster);
    if (
      p.protocol !== "https:" ||
      p.hostname !== "cdn.sanity.io" ||
      p.username ||
      p.password ||
      p.port
    )
      throw new Error("Hero videos need a Sanity poster image.");
  }
  return {
    src,
    type,
    width,
    height,
    aspectRatio: width / height,
    alt: displayText(requiredText(m.alt, "image description")),
    caption: displayText(m.caption),
    credit: displayText(requiredText(m.credit, "image credit")),
    ...(typeof m.studioSignature === "boolean" ? { studioSignature: m.studioSignature } : {}),
    ...(poster ? { poster } : {}),
    ...(Number.isFinite(m.focalX) && Number.isFinite(m.focalY)
      ? { focalX: Number(m.focalX), focalY: Number(m.focalY) }
      : {}),
  };
}
function stillImageFromCms(value: unknown): Media {
  const image = mediaFromCms(value);
  if (image.type === "video")
    throw new Error("Use a still image for logos and sharing.");
  return image;
}
export function projectsFromCms(values: unknown): Project[] {
  if (!Array.isArray(values))
    throw new Error("CMS did not return a project collection.");
  const seen = new Set<string>();
  return values
    .filter((v) => {
      const p = record(v);
      return (
        p.approved === true &&
        !text(p._id).startsWith("drafts.") &&
        !text(p._id).startsWith("versions.")
      );
    })
    .map((value) => {
      const p = record(value);
      const rawSlug = requiredText(p.slug, "project URL");
      const slug = rawSlug === previousAccraSlug ? accraSlug : rawSlug;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has(slug))
        throw new Error("CMS project URLs must be unique lowercase slugs.");
      seen.add(slug);
      const hero = mediaFromCms(p.hero);
      if (hero.type === "video")
        throw new Error(
          "Project covers must be still images; use the gallery or homepage hero for film.",
        );
      const gallery = Array.isArray(p.gallery)
        ? p.gallery.map(mediaFromCms)
        : [];
      const project: Project = {
        id: requiredText(p._id, "project ID"),
        slug,
        title: requiredText(p.title, "title"),
        discipline: requiredText(p.discipline, "discipline"),
        sector: requiredText(p.sector, "sector"),
        introduction: displayText(requiredText(p.introduction, "introduction")),
        coverLabel: text(p.coverLabel).trim() || undefined,
        hero,
        gallery: [hero, ...gallery.filter((m) => m.src !== hero.src)],
        featuredOrder: Number.isFinite(p.featuredOrder)
          ? Number(p.featuredOrder)
          : 999,
        approved: true,
        placeholder: p.placeholder === true,
        seo: p.seo
          ? {
              title: text(record(p.seo).title),
              description: displayText(record(p.seo).description),
              ...(record(p.seo).image
                ? { image: stillImageFromCms(record(p.seo).image) }
                : {}),
            }
          : undefined,
        tags: Array.isArray(p.tags)
          ? p.tags.filter((t): t is string => typeof t === "string")
          : [],
      };
      for (const key of [
        "location",
        "status",
        "overview",
        "challenge",
        "approach",
        "outcome",
      ] as const) {
        if (text(p[key])) project[key] = displayText(p[key]);
      }
      if (typeof p.year === "number" && Number.isInteger(p.year))
        project.year = p.year;
      return project;
    })
    .toSorted((a, b) => a.featuredOrder - b.featuredOrder);
}
function mergeText<T extends object>(base: T, input: unknown): T {
  const result = { ...base };
  const source = record(input);
  for (const key of Object.keys(base) as (keyof T)[]) {
    if (
      typeof base[key] === "string" &&
      typeof source[key as string] === "string"
    )
      result[key] = source[key as string] as T[keyof T];
  }
  return result;
}
export function settingsFromCms(
  value: unknown,
  projects: Project[] = [],
): SiteSettings {
  const s = record(value);
  const result: SiteSettings = {
    ...defaultSettings,
    brand: mergeText(defaultSettings.brand, s.brand),
    profile: mergeText(defaultSettings.profile, s.profile),
    home: mergeText(defaultSettings.home, s.home),
    appearance: { ...defaultSettings.appearance },
    labels: mergeText(defaultSettings.labels, s.labels),
    logos: { ...defaultSettings.logos },
    seo: {
      ...defaultSettings.seo,
      ...mergeText({ title: "", description: "" }, s.seo),
    },
    hero: { ...defaultSettings.hero },
  };
  result.brand.designer = result.brand.designer.trim() === "Darlington"
    ? brand.designer
    : displayText(result.brand.designer);
  result.brand.description = /^Architecture, interiors and design by Darlington(?: Ugochukwu Orji)?\.$/.test(result.brand.description)
    ? brand.description
    : displayText(result.brand.description);
  result.profile.body = displayText(result.profile.body);
  if (result.profile.introduction === "A considered way of seeing. A thoughtful way of making.") result.profile.introduction = defaultSettings.profile.introduction;
  if (/^Studio Da'lo is a space for architecture, interiors and wider design by .*\. This portfolio is being shaped around the work, the thinking behind it, and the details that make a difference(?: in lifestyle and culture)?\.$/.test(result.profile.body)) {
    result.profile.body = defaultSettings.profile.body;
  }
  if (result.home.collectionTitle === "A collection of" && result.home.collectionEmphasis === "possibilities.") {
    result.home.collectionTitle = defaultSettings.home.collectionTitle;
    result.home.collectionEmphasis = "";
  }
  if (result.home.collectionDescription === "Move between spaces, objects and ideas. A closer look is always worth taking.") result.home.collectionDescription = defaultSettings.home.collectionDescription;
  if (result.home.aboutTitle === "Thoughtful spaces." && result.home.aboutEmphasis === "Human stories.") {
    result.home.aboutTitle = defaultSettings.home.aboutTitle;
    result.home.aboutEmphasis = "";
  }
  result.seo.description = displayText(result.seo.description);
  if (
    result.home.heroDescription.trim() ===
    "Explorations in space, light and the things we live with."
  ) {
    result.home.heroDescription = defaultSettings.home.heroDescription;
  }
  if (
    result.brand.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.brand.email)
  )
    throw new Error("The published contact email is invalid.");
  if (result.brand.siteUrl) {
    const origin = new URL(result.brand.siteUrl);
    if (origin.protocol !== "https:")
      throw new Error("The website origin must use HTTPS.");
    result.brand.siteUrl = origin.origin;
  }
  result.brand.instagram = instagramProfile(result.brand.instagram)?.url || "";
  result.brand.linkedin = linkedinUrl(result.brand.linkedin) || "";
  const socialLinks = record(s.brand).socialLinks;
  if (Array.isArray(socialLinks)) {
    result.brand.socialLinks = socialLinks.flatMap((value) => {
      const link = record(value);
      const label = text(link.label).trim();
      const url = socialUrl(text(link.url));
      return label && url ? [{ label, url }] : [];
    });
  }
  const profile = record(s.profile);
  const portrait = record(profile.portrait);
  if (portrait.src) {
    result.profile.portrait = stillImageFromCms({
      ...portrait,
      alt: text(portrait.alt).trim() || `Portrait of ${result.brand.designer}`,
      credit: "Profile photograph",
    });
  }
  const years = profile.yearsOfExperience;
  if (typeof years === "number" && Number.isInteger(years) && years > 0)
    result.profile.yearsOfExperience = years;
  if (
    result.profile.note === "Profile in progress. Confirmed biography and project experience will be added with the first collection of work."
  ) {
    result.profile.note = "";
  }
  if (result.labels.work.trim().toLowerCase() === "work" || !result.labels.work.trim())
    result.labels.work = defaultSettings.labels.work;
  if (result.labels.discussProject === "Discuss a similar project") result.labels.discussProject = defaultSettings.labels.discussProject;
  if (Array.isArray(s.questions)) {
    result.questions = s.questions.map(entry => ({
      question: text(record(entry).question).trim(),
      answer: text(record(entry).answer).trim(),
    })).filter(entry => entry.question && entry.answer);
  }
  for (const key of ["approach", "capabilities"] as const) {
    const values = s[key];
    if (Array.isArray(values)) {
      const mapped = values.map((v, i) => ({
        number: String(i + 1).padStart(2, "0"),
        title: requiredText(record(v).title, key),
        body: requiredText(record(v).body, key),
      }));
      result[key] = mapped;
    }
  }
  const legacyServices: Record<string, string> = {
    Architecture: "Space, form and the relationship between a building and its setting.",
    Interiors: "Atmosphere, material palettes and the experience of a room.",
    Design: "Objects, visual studies and ideas beyond the scale of a building.",
  };
  result.capabilities = result.capabilities.flatMap((service) => {
    if (legacyServices[service.title] !== service.body) return [service];
    if (service.title === "Design") return [];
    return [capabilities.find(({ title }) => title === service.title) ?? service];
  });
  if (!result.capabilities.some(({ title }) => /\btechnical design\b/i.test(title))) {
    result.capabilities.splice(1, 0, capabilities[1]);
  }
  if (!result.capabilities.some(({ title }) => /\brenovations?\b/i.test(title)))
    result.capabilities = [...result.capabilities, renovation];
  for (const key of ["light", "dark", "icon"] as const) {
    const image = record(s.logos)[key];
    if (image) {
      result.logos[key] = stillImageFromCms(image);
      if (result.logos[key]?.type === "video")
        throw new Error("Logos must be still images.");
    }
  }
  if (record(s.seo).image) {
    result.seo.image = stillImageFromCms(record(s.seo).image);
    if (result.seo.image.type === "video")
      throw new Error("Sharing images must be still images.");
  }
  const appearance = record(s.appearance);
  if (["manrope", "system", "georgia"].includes(text(appearance.bodyFont)))
    result.appearance.bodyFont = text(appearance.bodyFont);
  if (
    ["instrument", "georgia", "manrope"].includes(text(appearance.headingFont))
  )
    result.appearance.headingFont = text(appearance.headingFont);
  if (appearance.textSize === "larger") result.appearance.textSize = "larger";
  const hero = record(s.hero);
  if (Array.isArray(hero.images))
    result.hero.images = hero.images
      .flatMap((item) => {
        const entry = record(item);
        if (entry._type === "reference") {
          const project = projects.find((p) => p.id === entry._ref);
          return project ? [project.hero] : [];
        }
        return [mediaFromCms(entry)];
      })
      .filter((m) => m.type !== "video")
      .slice(0, 6);
  if (hero.mode === "video" && hero.video) {
    result.hero.video = mediaFromCms(hero.video);
    if (result.hero.video.type !== "video")
      throw new Error("Video mode needs a video asset.");
    result.hero.mode = "video";
  }
  const home = record(s.home);
  if (home.aboutImage) result.home.aboutImage = mediaFromCms(home.aboutImage);
  if (home.interludeImage)
    result.home.interludeImage = mediaFromCms(home.interludeImage);
  return result;
}

// Explicit projection: no raw drafts, credentials or unrelated document fields reach the site.
const mediaProjection = `type,alt,caption,credit,studioSignature,"src":select(type == "video" => video.asset->url, image.asset->url),"width":select(type == "video" => width,image.asset->metadata.dimensions.width),"height":select(type == "video" => height,image.asset->metadata.dimensions.height),"poster":poster.asset->url,"focalX":image.hotspot.x,"focalY":image.hotspot.y`;
export const contentQuery = `{
"projects":*[_type == "project" && approved == true && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]{_id,title,"slug":slug.current,discipline,sector,year,location,status,introduction,overview,challenge,approach,outcome,featuredOrder,approved,placeholder,tags,coverLabel,seo{title,description,image{${mediaProjection}}},hero{${mediaProjection}},gallery[]{${mediaProjection}}},
"articles":*[_type == "article" && !(_id in path("drafts.**")) && !(_id in path("versions.**")) && dateTime(publishedAt) <= dateTime(now())] | order(publishedAt desc, _id asc){title,"slug":slug.current,summary,body,publishedAt,cover{${mediaProjection}},images[]{${mediaProjection}}},
"settings":*[_type == "siteSettings" && _id == "siteSettings"][0]{brand,profile{introduction,body,note,yearsOfExperience,portrait{alt,"src":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height,"focalX":hotspot.x,"focalY":hotspot.y}},questions[]{question,answer},approach,capabilities,appearance,labels,logos{light{${mediaProjection}},dark{${mediaProjection}},icon{${mediaProjection}}},seo{title,description,image{${mediaProjection}}},hero{mode,images[]{_type,_ref,${mediaProjection}},video{${mediaProjection}}},home{heroEyebrow,heroIntro,heroIntroEmphasis,heroStatement,heroStatementEmphasis,heroDescription,introEyebrow,introTitle,introEmphasis,collectionTitle,collectionEmphasis,collectionDescription,aboutTitle,aboutEmphasis,approachTitle,approachEmphasis,approachDescription,contactTitle,contactEmphasis,contactDescription,interludeTitle,interludeEmphasis,aboutImage{${mediaProjection}},interludeImage{${mediaProjection}}}}
}`;

function articlesFromCms(values: unknown): Article[] {
  if (!Array.isArray(values)) return [];
  const articles = new Map<string, Article>();
  for (const value of values) {
    const item = record(value);
    const { slug, title, summary, body, publishedAt } = item;
    if (
      typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      typeof title !== "string" || !title.trim() ||
      typeof summary !== "string" || !summary.trim() ||
      typeof body !== "string" || !body.trim() ||
      typeof publishedAt !== "string" || !Number.isFinite(Date.parse(publishedAt)) ||
      articles.has(slug)
    ) continue;
    articles.set(slug, {
      slug, title, summary, publishedAt,
      paragraphs: body.trim().split(/\n\s*\n/),
      cover: item.cover ? stillImageFromCms(item.cover) : undefined,
      images: Array.isArray(item.images) ? item.images.map(stillImageFromCms) : undefined,
    });
  }
  return [...articles.values()];
}

export async function fetchCmsContent(
  env: Record<string, string | undefined> = process.env,
  fetcher: typeof fetch = fetch,
) {
  // Bootstrap the dashboard without replacing the current collection with an empty dataset.
  if (env.SANITY_CONTENT_ENABLED === "0") return null;
  const projectId = env.SANITY_PROJECT_ID,
    dataset = env.SANITY_DATASET;
  if (!projectId && !dataset) return null;
  if (
    !projectId ||
    !dataset ||
    !/^[a-z0-9]+$/.test(projectId) ||
    !/^[a-zA-Z0-9_-]+$/.test(dataset)
  )
    throw new Error("Configure both SANITY_PROJECT_ID and SANITY_DATASET.");
  const url = new URL(
    `https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`,
  );
  url.searchParams.set("query", contentQuery);
  url.searchParams.set("perspective", "published");
  const staticExport = isStaticExport(env);
  url.searchParams.set("tag", staticExport ? buildTag : "studio-dalo");
  // Next refreshes the shared published snapshot on request after five minutes.
  // The static Netlify export still consumes one snapshot per build.
  const response = await fetcher(url, {
    signal: AbortSignal.timeout(20000),
    ...(staticExport ? {} : { next: { revalidate: 300 } }),
    headers: env.SANITY_READ_TOKEN
      ? { Authorization: `Bearer ${env.SANITY_READ_TOKEN}` }
      : {},
  });
  if (!response.ok)
    throw new Error(
      `CMS read failed (${response.status}). The existing deployment should be retained.`,
    );
  const json: unknown = await response.json();
  const result = record(record(json).result);
  const projects = projectsFromCms(result.projects).flatMap((project) => publishedProject(project) ?? []);
  return {
    projects,
    settings: settingsFromCms(result.settings, projects),
    articles: articlesFromCms(result.articles),
  };
}
