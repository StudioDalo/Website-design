// Local verification only. Loaded explicitly through NODE_OPTIONS by test:cms.
// It intercepts a synthetic project; ordinary builds never import this file.
const originalFetch = globalThis.fetch;
const image = {
  type: "image",
  src: "https://cdn.sanity.io/images/example/production/test-1600x1000.webp",
  width: 1600,
  height: 1000,
  alt: "CMS test courtyard",
  caption: "Local test image",
  credit: "Studio Da’lo by Darlington Orji",
};
const project = {
  _id: "fixture-courtyard",
  title: "CMS courtyard",
  slug: "cms-courtyard",
  discipline: "Architecture",
  sector: "Residential",
  introduction: "A published project added through the CMS boundary.",
  approved: true,
  placeholder: false,
  featuredOrder: 1,
  hero: image,
  coverLabel: "Explore the courtyard",
  gallery: [
    image,
    {
      ...image,
      type: "video",
      src: "https://cdn.sanity.io/files/example/production/test.mp4",
      poster: image.src,
    },
  ],
  tags: ["stone"],
};
globalThis.fetch = async (input, init) => {
  const url = String(input?.url || input);
  if (url.startsWith("https://example.api.sanity.io/")) {
    return Response.json({
      result: {
        articles: [{
          title: "Working with existing buildings",
          slug: "working-with-existing-buildings",
          summary: "A note on reusing what is already there.",
          body: "Start with the existing structure.\n\nKeep what still works.",
          publishedAt: "2026-01-01T09:00:00Z",
          cover: image,
        }],
        projects: [
          project,
          {
            ...project,
            _id: "fixture-single",
            title: "Single image study",
            slug: "single-image",
            hero: { ...image, credit: "Example collaborating practice" },
            gallery: [],
            coverLabel: undefined,
            featuredOrder: 2,
          },
          {
            _id: "drafts.private",
            approved: true,
            title: "PRIVATE_DRAFT_TEST_MARKER",
          },
        ],
        settings: {
          brand: {
            email: "studio@example.org",
            linkedin: "https://www.linkedin.com/company/example-studio/",
            socialLinks: [{ label: "Behance", url: "https://www.behance.net/example-studio" }],
          },
          profile: {
            yearsOfExperience: 24,
            portrait: {
              src: "https://cdn.sanity.io/images/example/production/portrait-800x1000.webp",
              width: 800,
              height: 1000,
              focalX: 0.45,
              focalY: 0.32,
            },
          },
          capabilities: [{ title: "Architecture", body: "An existing published service." }],
          logos: { light: image, dark: image, icon: image },
          labels: { work: "Work", footerNote: "Edited studio footer" },
          seo: {
            title: "Studio homepage search title",
            description: "A configured homepage description",
            image,
          },
          home: { introTitle: "Content controlled from the dashboard" },
          appearance: {
            bodyFont: "georgia",
            headingFont: "manrope",
            textSize: "larger",
          },
          hero: {
            mode: "video",
            video: {
              ...image,
              type: "video",
              src: "https://cdn.sanity.io/files/example/production/test.mp4",
              poster: image.src,
            },
          },
        },
      },
    });
  }
  return originalFetch(input, init);
};
