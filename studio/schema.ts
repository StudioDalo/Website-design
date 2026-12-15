import { defineField, defineType } from "sanity";
import { HeroSequenceInput } from "./hero-sequence-input";
import { instagramProfile, linkedinUrl, socialUrl } from "../lib/social";
const string = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: "string", description });
const prose = (name: string, title: string) =>
  defineField({ name, title, type: "text", rows: 3 });
const stillImageValidation = (value: unknown) =>
  (value as { type?: string } | undefined)?.type === "video"
    ? "Use a still image for logos and sharing."
    : true;
const section = (
  name: string,
  title: string,
  fields: ReturnType<typeof defineField>[],
  group: string,
) => defineField({ name, title, type: "object", fields, group });
export const article = defineType({
  name: "article",
  title: "Journal article",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "Article URL",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required().custom((slug) =>
        !slug?.current || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.current)
          ? true
          : "Use lowercase letters, numbers and single hyphens.",
      ),
    }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 2, validation: (rule) => rule.required() }),
    defineField({
      name: "body",
      title: "Article",
      type: "text",
      rows: 12,
      description: "Leave a blank line between paragraphs.",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "cover", title: "Cover image", type: "mediaItem", validation: (rule) => rule.custom(stillImageValidation) }),
    defineField({
      name: "images",
      title: "Article images and drawings",
      type: "array",
      of: [defineField({ name: "articleImage", type: "mediaItem", validation: (rule) => rule.custom(stillImageValidation) })],
    }),
    defineField({
      name: "publishedAt",
      title: "Publication date",
      type: "datetime",
      description: "The article appears on the site after it is published and this date has passed.",
      validation: (rule) => rule.required(),
    }),
  ],
  initialValue: () => ({ publishedAt: new Date().toISOString() }),
  preview: { select: { title: "title", media: "cover.image" } },
});

export const mediaItem = defineType({
  name: "mediaItem",
  title: "Image, drawing or film",
  type: "object",
  fields: [
    defineField({
      name: "type",
      title: "Media type",
      type: "string",
      options: {
        list: [
          { title: "Image", value: "image" },
          { title: "Drawing", value: "drawing" },
          { title: "Short video", value: "video" },
        ],
        layout: "radio",
      },
      initialValue: "image",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      hidden: ({ parent }) => parent?.type === "video",
      description:
        "Set the focal point to keep the important part visible when cropped.",
      validation: (r) =>
        r.custom((v, ctx) =>
          (ctx.parent as { type?: string })?.type !== "video" && !v
            ? "Upload an image."
            : true,
        ),
    }),
    defineField({
      name: "video",
      title: "Film",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      hidden: ({ parent }) => parent?.type !== "video",
      description:
        "Use a compressed MP4 or WebM, ideally 6–12 seconds and under 8 MB. The hero is always muted.",
      validation: (r) =>
        r.custom((v, ctx) =>
          (ctx.parent as { type?: string })?.type === "video" && !v
            ? "Upload the film."
            : true,
        ),
    }),
    defineField({
      name: "poster",
      title: "Still image for the film",
      type: "image",
      hidden: ({ parent }) => parent?.type !== "video",
      description:
        "Shown before playback, with reduced motion, and when autoplay is unavailable.",
      validation: (r) =>
        r.custom((v, ctx) =>
          (ctx.parent as { type?: string })?.type === "video" && !v
            ? "Choose a still image."
            : true,
        ),
    }),
    ...["width", "height"].map((name) =>
      defineField({
        name,
        title: `Film ${name} in pixels`,
        type: "number",
        hidden: ({ parent }) => parent?.type !== "video",
        validation: (r) =>
          r
            .min(1)
            .integer()
            .custom((v, ctx) =>
              (ctx.parent as { type?: string })?.type === "video" && !v
                ? "Enter the video dimensions."
                : true,
            ),
      }),
    ),
    defineField({
      ...string(
        "alt",
        "Image description",
        "Describe the space, materials and light for visitors who cannot see the image.",
      ),
      validation: (r) => r.required(),
    }),
    prose("caption", "Caption"),
    defineField({
      ...string(
        "credit",
        "Credit and authorship",
        "Include photographer/creator and your permission. Keep AI-generated images labelled as AI-generated.",
      ),
      validation: (r) => r.required(),
    }),
    defineField({
      name: "studioSignature",
      title: "Studio Da’lo image signature",
      type: "boolean",
      description: "Leave unset to follow the image credit. Enable for studio-owned images or disable to show an exception without the signature. Selected Experience uses its own image credits.",
      hidden: ({ parent }) => parent?.type === "video",
    }),
  ],
  preview: { select: { title: "alt", subtitle: "credit", media: "image" } },
});
export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  groups: [
    { name: "main", title: "Project", default: true },
    { name: "story", title: "Story & credits" },
    { name: "media", title: "Images" },
    { name: "publishing", title: "Publishing" },
    { name: "seo", title: "Search & sharing" },
  ],
  initialValue: { approved: false, placeholder: false, featuredOrder: 100 },
  fields: [
    defineField({
      ...string("title", "Project title"),
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "Website address",
      type: "slug",
      group: "main",
      options: { source: "title", maxLength: 90 },
      validation: (r) =>
        r
          .required()
          .custom((v) =>
            !v?.current || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.current)
              ? true
              : "Use lowercase letters, numbers and hyphens.",
          ),
    }),
    defineField({
      ...string("discipline", "Discipline"),
      group: "main",
      options: { list: ["Architecture", "Interiors", "Design"] },
      validation: (r) => r.required(),
    }),
    defineField({
      ...string("sector", "Sector"),
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "year",
      title: "Year",
      type: "number",
      group: "main",
      validation: (r) => r.integer().min(1900).max(2200),
    }),
    ...["location", "status"].map((name) =>
      defineField({
        ...string(name, name[0].toUpperCase() + name.slice(1)),
        group: "main",
      }),
    ),
    defineField({
      ...prose("introduction", "Introduction"),
      group: "main",
      validation: (r) => r.required(),
    }),
    ...[
      "overview",
      "challenge",
      "approach",
      "outcome",
      "role",
      "contribution",
      "practice",
    ].map((name) =>
      defineField({
        ...prose(name, name[0].toUpperCase() + name.slice(1)),
        group: "story",
      }),
    ),
    defineField({
      name: "collaborators",
      title: "Collaborators",
      type: "array",
      of: [{ type: "string" }],
      group: "story",
    }),
    defineField({
      name: "hero",
      title: "Project cover",
      type: "mediaItem",
      group: "media",
      validation: (r) =>
        r
          .required()
          .custom((v) =>
            (v as { type?: string })?.type === "video"
              ? "Use a still image for project covers. Films can go in the gallery or homepage hero."
              : true,
          ),
    }),
    defineField({
      ...string(
        "coverLabel",
        "Cover label",
        'Button text on this project’s cover. Leave blank to use “Explore image”.',
      ),
      group: "media",
    }),
    defineField({
      name: "gallery",
      title: "Gallery",
      type: "array",
      of: [{ type: "mediaItem" }],
      group: "media",
      description:
        "Drag images into the order you want. The cover is included automatically.",
    }),
    section(
      "seo",
      "Search and sharing",
      [
        string("title", "Search title"),
        prose("description", "Search description"),
        defineField({
          name: "image",
          title: "Sharing image",
          type: "mediaItem",
          validation: (rule) => rule.custom(stillImageValidation),
        }),
      ],
      "seo",
    ),
    defineField({
      name: "featuredOrder",
      title: "Collection order",
      type: "number",
      group: "publishing",
      validation: (r) => r.required().min(0).integer(),
    }),
    defineField({
      name: "tags",
      title: "Search tags",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      group: "publishing",
    }),
    defineField({
      name: "placeholder",
      title: "Demonstration / fictional project",
      type: "boolean",
      group: "publishing",
      description:
        "Keep enabled for the generated example collection. It must not be presented as completed client work.",
    }),
    defineField({
      name: "approved",
      title: "Approved for the public website",
      type: "boolean",
      group: "publishing",
      description:
        "Confirm the narrative, your role, image credits and public-display permission, then enable this and Publish. Disable and Publish to remove a project from the next website build.",
    }),
  ],
  orderings: [
    {
      title: "Collection order",
      name: "collection",
      by: [{ field: "featuredOrder", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", approved: "approved", media: "hero.image" },
    prepare: ({ title, approved, media }) => ({
      title,
      media,
      subtitle: approved ? "Approved for website" : "Excluded from website",
    }),
  },
});
const homeTitles: Record<string, string> = {
  heroEyebrow: "Opening label",
  heroIntro: "Opening title",
  heroIntroEmphasis: "Opening title emphasis",
  heroStatement: "Revealed scene heading",
  heroStatementEmphasis: "Revealed heading emphasis",
  heroDescription: "Revealed scene description",
  introEyebrow: "Introduction label",
  introTitle: "Introduction heading",
  introEmphasis: "Introduction emphasis",
  collectionTitle: "Collection heading",
  collectionEmphasis: "Collection emphasis",
  collectionDescription: "Collection introduction",
  aboutTitle: "About heading",
  aboutEmphasis: "About emphasis",
  approachTitle: "Approach heading",
  approachEmphasis: "Approach emphasis",
  approachDescription: "Approach introduction",
  contactTitle: "Contact heading",
  contactEmphasis: "Contact emphasis",
  contactDescription: "Contact introduction",
  interludeTitle: "Image interlude heading",
  interludeEmphasis: "Image interlude emphasis",
};
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Website settings",
  type: "document",
  groups: [
    "Identity",
    "Homepage",
    "Hero",
    "About",
    "Approach",
    "Appearance",
    "Branding",
    "Labels",
    "SEO",
  ].map((title, i) => ({ name: title.toLowerCase(), title, default: i === 0 })),
  fields: [
    section(
      "logos",
      "Logo images",
      [
        ...[
          ["light", "Light logo — for dark backgrounds"],
          ["dark", "Dark logo — for light backgrounds"],
          ["icon", "Browser icon"],
        ].map(([name, title]) =>
          defineField({
            name,
            title,
            type: "mediaItem",
            validation: (rule) => rule.custom(stillImageValidation),
            initialValue: {
              type: "image",
              alt: name === "icon" ? "Studio Da’lo icon" : "Studio Da’lo logo",
              credit: "Studio Da’lo",
              caption: "",
            },
            description:
              "Use a transparent PNG or WebP. Leave empty to keep the original identity.",
          }),
        ),
      ],
      "branding",
    ),
    section(
      "labels",
      "Navigation and calls to action",
      [
        ...Object.entries({
          work: "Project navigation",
          about: "About navigation",
          approach: "Approach navigation",
          contact: "Contact navigation",
          viewWork: "Hero work link",
          startConversation: "Conversation link",
          discussProject: "Project enquiry link",
          footerNote: "Footer note",
        }).map(([name, title]) => string(name, title)),
      ],
      "labels",
    ),
    section(
      "seo",
      "Homepage search and sharing",
      [
        string("title", "Search title"),
        prose("description", "Search description"),
        defineField({
          name: "image",
          title: "Sharing image",
          type: "mediaItem",
          validation: (rule) => rule.custom(stillImageValidation),
        }),
      ],
      "seo",
    ),
    section(
      "brand",
      "Studio identity",
      [
        string("name", "Studio name"),
        string(
          "wordmark",
          "Hero wordmark",
          "Keep this short so it fits the opening window.",
        ),
        string("designer", "Designer"),
        string("title", "Professional title"),
        prose("description", "Short studio description"),
        defineField({
          ...string("email", "Public contact email"),
          validation: (r) => r.email(),
        }),
        defineField({
          name: "instagram",
          title: "Instagram profile",
          type: "url",
          description:
            "The public studio profile. Shown in the footer and mobile menu.",
          validation: (rule) =>
            rule.uri({ scheme: ["https"] }).custom((value) => {
              try {
                instagramProfile(value || "");
                return true;
              } catch {
                return "Enter your Instagram profile URL, for example https://www.instagram.com/studiodalo_london/.";
              }
            }),
        }),
        defineField({
          name: "linkedin",
          title: "LinkedIn profile or company page",
          type: "url",
          description: "Add your LinkedIn URL when ready. Once published, it appears in the footer and menu.",
          validation: (rule) => rule.custom((value) =>
            !value || linkedinUrl(value) ? true : "Enter an HTTPS link to your LinkedIn page.",
          ),
        }),
        defineField({
          name: "socialLinks",
          title: "Additional social links",
          type: "array",
          description: "Add and reorder links for the footer and menu. Publish Website settings to make them live.",
          of: [defineField({
            name: "socialLink",
            type: "object",
            fields: [
              defineField({ name: "label", title: "Link label", type: "string", validation: (rule) => rule.required() }),
              defineField({
                name: "url", title: "Profile URL", type: "url",
                validation: (rule) => rule.required().custom((value) =>
                  !value || socialUrl(value) ? true : "Enter a valid HTTPS URL.",
                ),
              }),
            ],
            preview: { select: { title: "label", subtitle: "url" } },
          })],
        }),
        defineField({
          name: "siteUrl",
          title: "Public website address",
          type: "url",
          validation: (r) => r.uri({ scheme: ["https"] }),
        }),
      ],
      "identity",
    ),
    section(
      "home",
      "Homepage text and imagery",
      [
        ...Object.entries(homeTitles).map(([name, title]) =>
          prose(name, title),
        ),
        defineField({
          name: "interludeImage",
          title: "Large image between Work and About",
          type: "mediaItem",
        }),
        defineField({
          name: "aboutImage",
          title: "About image",
          type: "mediaItem",
        }),
      ],
      "homepage",
    ),
    section(
      "hero",
      "Opening scene",
      [
        defineField({
          name: "mode",
          title: "Opening media",
          type: "string",
          initialValue: "images",
          options: {
            list: [
              { title: "Image sequence", value: "images" },
              { title: "Short film", value: "video" },
            ],
            layout: "radio",
          },
        }),
        defineField({
          name: "images",
          title: "Hero visuals in playback order",
          type: "array",
          of: [
            {
              type: "reference",
              title: "Project cover",
              to: [{ type: "project" }],
              weak: true,
              options: { filter: "approved == true", disableNew: true },
            },
            { type: "mediaItem", title: "Uploaded still" },
          ],
          components: { input: HeroSequenceInput },
          description:
            "Add a project cover or an uploaded still. Drag to set playback order. Use up to six visuals. Clear the list to restore automatic covers.",
          hidden: ({ parent }) => parent?.mode === "video",
          validation: (r) =>
            r
              .max(6)
              .custom((v) =>
                Array.isArray(v) &&
                v.some((m) => (m as { type?: string })?.type === "video")
                  ? "Use still images here; choose Short film for video."
                  : true,
              ),
        }),
        defineField({
          name: "video",
          title: "Hero film",
          type: "mediaItem",
          hidden: ({ parent }) => parent?.mode !== "video",
          validation: (r) =>
            r.custom((v, ctx) =>
              (ctx.parent as { mode?: string })?.mode === "video" &&
              (v as { type?: string })?.type !== "video"
                ? "Choose video media with a poster image."
                : true,
            ),
        }),
      ],
      "hero",
    ),
    section(
      "profile",
      "About Darlington",
      [
        prose("introduction", "Introduction"),
        prose("body", "Biography"),
        prose("note", "Additional note"),
        defineField({
          name: "portrait",
          title: "Founder portrait",
          type: "image",
          description: "Displayed beside the biography on the About page. Use the hotspot to keep the face within the crop.",
          options: { hotspot: true, accept: "image/jpeg,image/png,image/webp" },
          fields: [string("alt", "Image description", "Optional. The website uses the founder’s name when this is blank.")],
        }),
        defineField({
          name: "yearsOfExperience",
          title: "Years of experience",
          type: "number",
          description: "Displayed with a plus sign on the homepage. The website uses 20 when this is blank.",
          validation: (rule) => rule.integer().min(1),
        }),
      ],
      "about",
    ),
    defineField({
      name: "experience",
      title: "Archived experience entries",
      type: "array",
      group: "about",
      description: "Saved entries from the former About section. Publish new career stories as Journal articles.",
      readOnly: true,
      validation: (rule) => rule.max(4),
      of: [defineField({
        name: "experienceEntry",
        type: "object",
        fields: [
          defineField({ ...string("title", "Project title"), validation: (rule) => rule.required() }),
          defineField({ ...string("sector", "Sector"), validation: (rule) => rule.required() }),
          defineField({ ...string("location", "Location"), validation: (rule) => rule.required() }),
          defineField({ ...prose("contribution", "Your contribution"), validation: (rule) => rule.required() }),
          string("projectCredit", "Project credit", "Name the practice, team or client as appropriate."),
          defineField({
            name: "images",
            title: "Project images",
            description: "Add up to two still images in display order. These take precedence over a saved single project image.",
            type: "array",
            of: [defineField({ type: "mediaItem", name: "experienceImage", validation: (rule) => rule.custom(stillImageValidation) })],
            validation: (rule) => rule.max(2),
          }),
          defineField({ name: "image", title: "Project image", type: "mediaItem", validation: (rule) => rule.custom(stillImageValidation) }),
        ],
        preview: { select: { title: "title", subtitle: "sector", media: "image.image" } },
      })],
    }),
    defineField({
      name: "questions",
      title: "Common questions",
      type: "array",
      group: "about",
      description: "Arrange the questions shown on the website. Each answer opens beneath its question.",
      of: [{ type: "object", fields: [string("question", "Question"), prose("answer", "Answer")],
        preview: { select: { title: "question", subtitle: "answer" } } }],
    }),
    ...["approach", "capabilities"].map((name) =>
      defineField({
        name,
        title: name === "approach" ? "Approach steps" : "Capabilities",
        description: name === "capabilities"
          ? "The website includes Renovation Design by default. Add a Renovation Design entry here to edit its copy and place it in the list."
          : undefined,
        type: "array",
        group: "approach",
        of: [
          {
            type: "object",
            fields: [string("title", "Title"), prose("body", "Description")],
          },
        ],
      }),
    ),
    section(
      "appearance",
      "Typography",
      [
        defineField({ name: "bodyFont", type: "string", hidden: true }),
        defineField({ name: "headingFont", type: "string", hidden: true }),
        defineField({
          name: "textSize",
          title: "Text size",
          type: "string",
          description: "Both presets preserve the minimum readable text size.",
          options: {
            list: [
              {
                title: "Balanced — 16px labels, 18–20px body",
                value: "comfortable",
              },
              {
                title: "Larger — 18px labels, 20–22.5px body",
                value: "larger",
              },
            ],
          },
        }),
      ],
      "appearance",
    ),
  ],
  preview: { prepare: () => ({ title: "Studio Da’lo website settings" }) },
});
