import { brand, profile, approach, capabilities } from "./settings";
import type { Media } from "./types";

export const defaultSettings = {
  brand,
  profile: { ...profile, portrait: undefined as Media | undefined },
  questions: undefined as { question: string; answer: string }[] | undefined,
  approach,
  capabilities,
  logos: {
    light: undefined as Media | undefined,
    dark: undefined as Media | undefined,
    icon: undefined as Media | undefined,
  },
  labels: {
    work: "Project",
    about: "About",
    approach: "Approach",
    contact: "Contact",
    viewWork: "View selected work",
    startConversation: "Start a conversation",
    discussProject: "Discuss your project",
    footerNote: "Made with intention.",
  },
  seo: { title: "", description: "", image: undefined as Media | undefined },
  appearance: {
    bodyFont: "manrope",
    headingFont: "instrument",
    textSize: "comfortable",
  },
  hero: {
    mode: "images",
    images: [] as Media[],
    video: undefined as Media | undefined,
  },
  home: {
    heroEyebrow: "Studio / Architectural Designer",
    heroIntro: "Space is only",
    heroIntroEmphasis: "the beginning.",
    heroStatement: "Spaces to inhabit.",
    heroStatementEmphasis: "Ideas to live with.",
    heroDescription: brand.description,
    introEyebrow: "A practice of looking closer",
    introTitle: "Space. Light. Material.",
    introEmphasis: "The quiet things that change everything.",
    collectionTitle: "Selected projects",
    collectionEmphasis: "",
    collectionDescription:
      "Hospitality, residential and commercial design, from the brief to the details.",
    aboutTitle: "About Studio Da’lo",
    aboutEmphasis: "",
    approachTitle: "From curiosity",
    approachEmphasis: "to clarity.",
    approachDescription: "The approach evolves with each project.",
    contactTitle: "Good things begin with",
    contactEmphasis: "a conversation.",
    contactDescription:
      "Have a space, an idea, or a question? Let’s find a starting point.",
    interludeTitle: "A little closer",
    interludeEmphasis: "to possibility.",
    interludeImage: undefined as Media | undefined,
    aboutImage: undefined as Media | undefined,
  },
};
export type SiteSettings = typeof defaultSettings;
