import type { Media } from "./types";
import { brand } from "./settings";

export type Experience = {
  title: string;
  sector: string;
  location: string;
  contribution: string;
  projectCredit?: string;
  image?: Media;
};

const portfolioCredit = `Image from ${brand.designer}’s portfolio`;

function portfolioImage(file: string, width: number, height: number, alt: string): Media {
  return {
    src: `/media/experience/${file}.webp`,
    type: "image",
    width,
    height,
    aspectRatio: width / height,
    alt,
    caption: "",
    credit: portfolioCredit,
  };
}

export const selectedExperience: Experience[] = [
  {
    title: "Admiralty Arch, Waldorf Astoria",
    sector: "Hospitality and heritage",
    location: "The Mall, London",
    contribution: "Led early Stage 4 technical design for the relocated double-height entrance, reworking the floor above to achieve level access. Developed façade details for the ballroom and residential entrances.",
    projectCredit: "Senior Technical Designer · ReardonSmith Architects",
    image: portfolioImage("admiralty-arch", 1192, 499, "The curved stone elevations and central arches of Admiralty Arch"),
  },
  {
    title: "K1 Knightsbridge Estate",
    sector: "Mixed-use refurbishment",
    location: "Knightsbridge, London",
    contribution: "Detailed the façade, roof and dormers at the Knightsbridge station building. Worked on the reconfigured shopfront and the dome and dormers that were designed to match the listed frontage.",
    projectCredit: "Architectural Technician (BIM) · Fletcher Priest Architects",
    image: portfolioImage("k1-knightsbridge", 1500, 630, "The retained stone façades of the Knightsbridge Estate at the junction of Brompton Road and Sloane Street"),
  },
  {
    title: "Phoenix Works",
    sector: "Multi-unit housing",
    location: "Poplar, London",
    contribution: "Developed layouts and elevations for Fairview Homes’ apartments and penthouses, with studies of entrances and balconies.",
    projectCredit: "Revit Technician (BIM) · Silver Architecture",
    image: portfolioImage("phoenix-works", 1258, 847, "The brick apartment buildings and projecting balconies at Phoenix Works"),
  },
  {
    title: "Mandarin Oriental Mayfair",
    sector: "Hospitality and interiors",
    location: "Mayfair, London",
    contribution: "Detailed the inlaid-brick façade and resolved interfaces between the hotel and the private apartments. Coordinated atrium detailing with the Robatayaki restaurant interiors.",
    projectCredit: "Senior Technical Lead · Arney Fender Katsalidis",
    image: portfolioImage("mandarin-oriental-mayfair", 1090, 894, "Portfolio rendering of the illuminated atrium staircase at Mandarin Oriental Mayfair"),
  },
];
