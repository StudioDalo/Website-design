import type { SocialLink } from "./social";

const designer = "Darlington Ugochukwu Orji";

export const brand = {
  name: "Studio Da'lo",
  wordmark: "Da'lo",
  designer,
  title: "Architectural Designer",
  description: "Architecture and technical design for hospitality, refurbishment, and private residences.",
  // Add genuine, approved destinations only. Empty values render no links.
  email: "",
  instagram: "https://www.instagram.com/studiodalo_london/",
  linkedin: "",
  socialLinks: [] as SocialLink[],
  siteUrl: "https://studio-dalo-private-preview.vercel.app",
};
export const profile = {
  yearsOfExperience: 20,
  introduction: "Studio Da’lo is an independent design studio specialising in architecture and technical design for hospitality, refurbishment and private residences. We help clients define what a space needs to do and work through the decisions that shape how it will be built and used, from the way people move through it to the materials and details they encounter every day.",
  body: `I’m ${designer}, an architectural designer with more than 20 years of experience. Much of my work has involved making a clear design intention work within the constraints of an existing building, a complex brief or a demanding technical detail. I founded Studio Da’lo to bring that practical judgment into the design conversation from the start.`,
  note: "",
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
  body: "Rework existing buildings around better layouts, clearer access and the character worth keeping.",
};

export const capabilities = [
  {
    title: "Architecture",
    body: "Develop the brief, test layouts and establish how a building should sit on its site, work for its users and respond to its setting.",
  },
  {
    title: "Technical Design",
    body: "Resolve the decisions that make a scheme buildable, from floor levels and access to façade details and the junctions between materials.",
  },
  {
    title: "Interiors",
    body: "Shape how rooms are used and experienced through circulation, light, materials and finishes.",
  },
  renovation,
];
