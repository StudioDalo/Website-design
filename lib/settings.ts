import type { SocialLink } from "./social";

export const brand = {
  name: "Studio Da'lo",
  wordmark: "Da'lo",
  designer: "Darlington",
  title: "Architectural Designer",
  description: "Architecture, interiors and design by Darlington.",
  // Add genuine, approved destinations only. Empty values render no links.
  email: "",
  instagram: "https://www.instagram.com/studiodalo_london/",
  linkedin: "",
  socialLinks: [] as SocialLink[],
  siteUrl: "https://studio-dalo-private-preview.vercel.app",
};
export const profile = {
  yearsOfExperience: 20,
  introduction: "A considered way of seeing. A thoughtful way of making.",
  body: `${brand.name} is a space for architecture, interiors and wider design by Darlington. This portfolio is being shaped around the work, the thinking behind it, and the details that make a difference.`,
  note: "Profile in progress. Confirmed biography and project experience will be added with the first collection of work.",
};
export const approach = [
  {
    number: "01",
    title: "Begin with listening.",
    body: "Understand the people, the place and the questions a project needs to answer.",
  },
  {
    number: "02",
    title: "Explore the possibilities.",
    body: "Use sketches, models and material studies to make ideas tangible and open a conversation.",
  },
  {
    number: "03",
    title: "Consider every detail.",
    body: "Bring space, light and materials together with a clear, consistent design intention.",
  },
];
export const renovation = {
  title: "Renovation Design",
  body: "Rework existing spaces through thoughtful layouts, materials and details that make them better to use every day.",
};

export const capabilities = [
  {
    title: "Architecture",
    body: "Space, form and the relationship between a building and its setting.",
  },
  {
    title: "Interiors",
    body: "Atmosphere, material palettes and the experience of a room.",
  },
  {
    title: "Design",
    body: "Objects, visual studies and ideas beyond the scale of a building.",
  },
  renovation,
];
