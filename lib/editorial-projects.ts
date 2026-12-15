import { accraSlug, accraTitle } from "./accra-project";
import type { Media, Project } from "./types";

const seedStory = {
  overview: "Replace this text with a concise, approved account of the project: its context, brief and the ideas that shaped it.",
  challenge: "Add the actual design question, site conditions or constraints. Be specific about what the project needed to resolve.",
  approach: "Describe the confirmed design process, key decisions and material thinking. Add sketches and process images where publication is approved.",
  outcome: "Add an accurate account of the design or construction outcome when known. No project results are claimed in this demonstration.",
} as const;

const introductions: Record<string, string> = {
  "classic-family-home": "A family home in Freetown, shown through its foyer, ground- and upper-floor layouts, and an outdoor cabana.",
  "residential-multiple": "A multi-unit residential design in England, with travertine and brick defining the approach to the building.",
  "luxury-mansion-mbaise-nigeria": "A family residence in Mbaise, with a courtyard and a series of distinct approaches to the house.",
  "luxury-villa-ghana": "A private residence in Ghana, presented through views of the entrance, foyer and wider site.",
};

export function accraText(value: string) {
  return value.replace(/\bK[‑–-]?San(?:\s+towers?)?(?:,?\s+Accra(?:,\s+Ghana)?)?/gi, "Commercial Tower");
}

function publicMedia(media: Media, project: Project): Media | null {
  // This asset replaced the original seed drawing. Its inherited credit did not change.
  if (project.slug === accraSlug && media.src.includes("a0d79396dcb2d219cd128152f4b029dc03ae238b")) {
    return { ...media, type: "drawing", alt: "Rear elevation of the commercial tower showing its floor levels and façade grid", caption: "Rear elevation", credit: "Studio Da’lo" };
  }
  if (/created for this demonstration|AI-generated mood image created for this demonstration/i.test(media.credit)) return null;
  if (project.slug !== accraSlug) return media;
  if (/9th\s*(?:and|&)\s*10th/i.test(`${media.alt} ${media.caption}`)) {
    return { ...media, alt: "Design visualisation of a double-height terrace halfway up a commercial tower in Accra", caption: "Ninth- and tenth-floor terrace concept · Commercial Tower, Accra, Ghana", credit: "Studio Da’lo" };
  }
  return { ...media, alt: accraText(media.alt), caption: accraText(media.caption), credit: accraText(media.credit) };
}

/** Remove retired seed material from the website while preserving the published CMS records. */
export function publishedProject(project: Project): Project | null {
  if (project.placeholder) return null;
  const gallery = project.gallery.flatMap((media) => publicMedia(media, project) ?? []);
  let hero = publicMedia(project.hero, project) ?? gallery[0];
  if (!hero) return null;
  if (project.slug === "classic-family-home" && hero.alt === "Foyer interior image of a quiet plaster interior overlooking an olive grove") {
    hero = { ...hero, alt: "Panelled entry door and seating in the family home’s foyer", caption: "Entrance foyer" };
  }
  const result = { ...project, hero, gallery: [hero, ...gallery.filter(({ src }) => src !== hero.src)] };
  for (const key of Object.keys(seedStory) as (keyof typeof seedStory)[]) {
    if (result[key]?.trim() === seedStory[key]) delete result[key];
  }
  const opening = introductions[project.slug];
  if (opening && /^(A demonstration slot for a future project story\.|A family home project\. The luxury interior image explores a visual theme\.)/.test(result.introduction)) {
    result.introduction = opening;
  }
  if (opening && result.seo?.description?.startsWith("A demonstration slot")) {
    result.seo = { ...result.seo, description: result.introduction };
  }
  if (project.slug === "residential-multiple" && result.sector === "Concept") result.sector = "Residential";
  if (project.slug === accraSlug) {
    result.title = accraTitle;
    result.sector = "Commercial";
    result.location = "Accra, Ghana";
    if (!result.status || /^(for approval|built|completed)$/i.test(result.status)) result.status = "Design study";
    if (/^A commercial building project\./.test(result.introduction)) {
      result.introduction = "A commercial tower design in Accra, split into two volumes by a double-height terrace overlooking the city.";
    }
    if (result.overview?.startsWith("The project is situated in Accra, Ghana.")) {
      result.overview = "The terrace occupies the ninth and tenth floors. Setting this level back from the main façade gives the tower a break in its vertical rhythm and creates a sheltered place to look out over the city.";
    }
    for (const key of ["introduction", "overview", "challenge", "approach", "outcome", "coverLabel"] as const) {
      if (result[key]) result[key] = accraText(result[key]);
    }
    result.tags = result.tags.map(accraText);
    if (result.seo) {
      result.seo = {
        ...result.seo,
        title: accraTitle,
        description: result.introduction,
        image: result.seo.image ? publicMedia(result.seo.image, result) ?? hero : undefined,
      };
    }
  }
  return result;
}
