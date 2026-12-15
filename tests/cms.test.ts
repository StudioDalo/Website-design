import { test } from "node:test";
import { automaticHeroProjects } from "../lib/hero-projects";
import { instagramProfile } from "../lib/social";
import { shouldSignImage } from "../lib/image-signature";
import assert from "node:assert/strict";
import {
  mediaFromCms,
  projectsFromCms,
  settingsFromCms,
  fetchCmsContent,
  contentQuery,
} from "../lib/cms";

const media = {
  src: "https://cdn.sanity.io/images/example/production/stone-1600x1000.webp",
  type: "image",
  width: 1600,
  height: 1000,
  alt: "Warm stone courtyard in afternoon light",
  caption: "Courtyard",
  credit: "Approved creator",
  focalX: 0.3,
  focalY: 0.6,
};
const project = {
  _id: "public-study",
  slug: "new-courtyard",
  title: "New courtyard",
  discipline: "Architecture",
  sector: "Residential",
  introduction: "A study in light and material.",
  hero: media,
  gallery: [media],
  approved: true,
  placeholder: false,
  featuredOrder: 1,
  tags: ["stone"],
};
test("the previous published hero description displays the new offer and future edits take precedence", () => {
  const oldCopy = "Explorations in space, light and the things we live with.";
  const offer =
    "Architecture and technical design for hospitality, refurbishment, and private residences.";
  const customCopy = "Architecture for the way you live.";
  assert.equal(settingsFromCms({}).home.heroDescription, offer);
  assert.equal(
    settingsFromCms({ home: { heroDescription: oldCopy } }).home.heroDescription,
    offer,
  );
  assert.equal(
    settingsFromCms({ home: { heroDescription: customCopy } }).home.heroDescription,
    customCopy,
  );
});
test("signatures follow studio image credits and optional published exceptions", () => {
  const owned = { ...media, credit: "Studio Da’lo by Darlington Orji" };
  const external = { ...media, credit: "Previous practice image from Darlington’s portfolio" };
  assert.equal(shouldSignImage(mediaFromCms(owned)), true);
  assert.equal(shouldSignImage(mediaFromCms(external)), false);
  assert.equal(shouldSignImage(mediaFromCms({ ...owned, studioSignature: false })), false);
  assert.equal(shouldSignImage(mediaFromCms({ ...external, studioSignature: true })), true);
  assert.equal(shouldSignImage({ ...mediaFromCms(owned), type: "video" }), false);
});
test("CMS boundary excludes drafts, releases and unapproved records before parsing private fields", () => {
  const output = projectsFromCms([
    project,
    { _id: "drafts.secret", approved: true, secret: "DO_NOT_SERIALISE" },
    { _id: "versions.release.secret", approved: true },
    { _id: "hidden", approved: false },
  ]);
  assert.equal(output.length, 1);
  assert.equal(output[0].slug, "new-courtyard");
  assert.ok(!JSON.stringify(output).includes("DO_NOT_SERIALISE"));
  assert.equal(output[0].gallery.length, 1);
});
test("CMS changes can publish a new project, reorder and remove all projects", () => {
  const second = {
    ...project,
    _id: "second",
    slug: "second",
    featuredOrder: 0,
  };
  assert.equal(projectsFromCms([project, second])[0].slug, "second");
  assert.deepEqual(projectsFromCms([]), []);
  assert.throws(() => projectsFromCms([project, project]), /unique/);
  assert.throws(
    () => projectsFromCms([{ ...project, slug: "../draft" }]),
    /slug/,
  );
});
test("the automatic hero keeps the first, second and sixth available project covers", () => {
  assert.deepEqual(automaticHeroProjects(["a", "b", "c", "d", "e", "f", "g"]), [
    "a",
    "b",
    "f",
  ]);
  assert.deepEqual(automaticHeroProjects(["a", "b", "c"]), ["a", "b"]);
  assert.deepEqual(automaticHeroProjects([]), []);
});

test("archived experience does not reach the public settings and a custom biography remains editable", () => {
  assert.ok(!contentQuery.includes("experience[]"));
  const settings = settingsFromCms({
    experience: [{ title: "Archived project" }],
    profile: { body: "Edited biography", note: "Edited biography note" },
  });
  assert.ok(!("experience" in settings));
  assert.equal(settings.profile.body, "Edited biography");
  assert.equal(settings.profile.note, "Edited biography note");
});

test("the old service list gains technical design without discarding edited services", () => {
  const settings = settingsFromCms({ capabilities: [
    { title: "Architecture", body: "A custom service description." },
    { title: "Interiors", body: "Atmosphere, material palettes and the experience of a room." },
    { title: "Design", body: "Objects, visual studies and ideas beyond the scale of a building." },
  ] });
  assert.deepEqual(settings.capabilities.map(({ title }) => title), ["Architecture", "Technical Design", "Interiors", "Renovation Design"]);
  assert.equal(settings.capabilities[0].body, "A custom service description.");
});

test("public CMS projects map the old Accra URL and keep real imagery out of the demonstration filter", async () => {
  const inheritedCredit = "Original SVG illustration created for this demonstration. No built project is depicted.";
  const result = await fetchCmsContent(
    { SANITY_PROJECT_ID: "example", SANITY_DATASET: "production" },
    async () => Response.json({ result: { projects: [{
      ...project,
      slug: "tower-accra",
      title: "K-San Tower, Accra",
      status: "For approval",
      introduction: "A commercial building project. The images explore the K-San tower visual representation; these are Darlington’s work, a completed commission.",
      hero: { ...media, alt: "9th and 10th floor of K-San Tower" },
      gallery: [
        { ...media, src: "https://cdn.sanity.io/images/example/production/a0d79396dcb2d219cd128152f4b029dc03ae238b-689x1493.jpg", credit: inheritedCredit },
        { ...media, src: "https://cdn.sanity.io/images/example/production/seed-1600x1000.webp", credit: inheritedCredit },
      ],
    }] } }),
  );
  const accra = result?.projects[0];
  assert.equal(accra?.title, "Commercial Tower, Accra, Ghana");
  assert.equal(accra?.slug, "commercial-tower-accra");
  assert.equal(accra?.sector, "Commercial");
  assert.equal(accra?.status, "Design study");
  assert.equal(accra?.gallery.length, 2);
  assert.equal(accra?.gallery[1].type, "drawing");
  assert.doesNotMatch(JSON.stringify(accra), /K-San|demonstration|completed commission/i);
});

test("published hero references follow project covers in editor order alongside uploaded stills", async () => {
  const reference = (_ref: string) => ({ _type: "reference", _ref });
  const second = {
    ...project,
    _id: "second",
    slug: "second",
    hero: { ...media, alt: "Updated second cover" },
  };
  const result = await fetchCmsContent(
    { SANITY_PROJECT_ID: "example", SANITY_DATASET: "production" },
    async () =>
      Response.json({
        result: {
          settings: {
            hero: {
              images: [
                reference("second"),
                reference("withdrawn"),
                reference("missing"),
                { ...media, alt: "Uploaded still" },
                reference(project._id),
              ],
            },
          },
          projects: [project, second, { _id: "withdrawn", approved: false }],
        },
      }),
  );
  assert.deepEqual(
    result?.settings.hero.images.map((item) => item.alt),
    ["Updated second cover", "Uploaded still", media.alt],
  );
});

test("CMS media requires HTTPS approved CDN, dimensions, descriptions and video poster", () => {
  assert.equal(mediaFromCms(media).aspectRatio, 1.6);
  assert.equal(mediaFromCms(media).focalX, 0.3);
  for (const bad of [
    { src: "https://example.org/private" },
    { width: 0 },
    { alt: "" },
    { credit: "" },
    { src: "javascript:alert(1)" },
    { src: "https://user:password@cdn.sanity.io/images/a.png" },
    { src: "https://cdn.sanity.io:444/images/a.png" },
  ])
    assert.throws(() => mediaFromCms({ ...media, ...bad }));
  assert.throws(() => mediaFromCms({ ...media, type: "video" }));
  assert.equal(
    mediaFromCms({ ...media, type: "video", poster: media.src }).type,
    "video",
  );
});
test("settings restrict font choices and size presets while accepting edited homepage and contact text", () => {
  const settings = settingsFromCms({
    appearance: {
      bodyFont: "evil url()",
      headingFont: "georgia",
      textSize: "tiny",
    },
    home: { introTitle: "New introduction" },
    brand: { email: "owner@example.org" },
    hero: { images: [media] },
  });
  assert.equal(settings.appearance.bodyFont, "manrope");
  assert.equal(settings.appearance.headingFont, "georgia");
  assert.equal(settings.appearance.textSize, "comfortable");
  assert.equal(settings.home.introTitle, "New introduction");
  assert.equal(settings.brand.email, "owner@example.org");
  assert.equal(settings.hero.images.length, 1);
  assert.throws(() => settingsFromCms({ brand: { email: "invalid" } }));
  assert.throws(() =>
    settingsFromCms({ brand: { siteUrl: "javascript:alert(1)" } }),
  );
});
test("CMS is optional only when unconfigured; incomplete configuration and fetch failure stop the build", async () => {
  assert.equal(await fetchCmsContent({}), null);
  assert.equal(
    await fetchCmsContent({
      SANITY_PROJECT_ID: "example",
      SANITY_DATASET: "production",
      SANITY_CONTENT_ENABLED: "0",
    }),
    null,
  );
  await assert.rejects(
    fetchCmsContent({ SANITY_PROJECT_ID: "example" }),
    /both/,
  );
  const env = { SANITY_PROJECT_ID: "example", SANITY_DATASET: "production" };
  const fetcher: typeof fetch = async () =>
    new Response("unavailable", { status: 503 });
  await assert.rejects(fetchCmsContent(env, fetcher), /503/);
});
test("CMS uses published perspective and keeps the read token in the server request only", async () => {
  let requested = false;
  const fetcher: typeof fetch = async (input, init) => {
    requested = true;
    const url = new URL(String(input));
    assert.equal(url.searchParams.get("perspective"), "published");
    assert.equal(url.searchParams.get("query"), contentQuery);
    assert.ok(!url.href.includes("unit-test-secret"));
    assert.equal(
      new Headers(init?.headers).get("authorization"),
      "Bearer unit-test-secret",
    );
    return Response.json({ result: { projects: [project], settings: {} } });
  };
  const result = await fetchCmsContent(
    {
      SANITY_PROJECT_ID: "example",
      SANITY_DATASET: "production",
      SANITY_READ_TOKEN: "unit-test-secret",
    },
    fetcher,
  );
  assert.ok(requested);
  assert.equal(result?.projects.length, 1);
  assert.ok(!JSON.stringify(result).includes("unit-test-secret"));
});

test("Instagram links accept the owner's profile and reject executable or unrelated destinations", () => {
  assert.deepEqual(
    instagramProfile("https://www.instagram.com/studiodalo_london/#"),
    {
      url: "https://www.instagram.com/studiodalo_london/",
      handle: "@studiodalo_london",
    },
  );
  assert.equal(instagramProfile(""), null);
  for (const url of [
    "javascript:alert(1)",
    "https://example.org/studiodalo_london/",
    "https://www.instagram.com.evil.org/studiodalo_london/",
    "https://www.instagram.com/direct/inbox/",
  ]) {
    assert.throws(() => settingsFromCms({ brand: { instagram: url } }));
  }
});
