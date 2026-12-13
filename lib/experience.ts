import type { Media } from "./types";
import { brand } from "./settings";

export type Experience = {
  title: string;
  sector: string;
  location: string;
  contribution: string;
  projectCredit?: string;
  images: Media[];
};

const portfolioCredit = `Image from ${brand.designer}’s portfolio`;

function portfolioImage(
  file: string,
  width: number,
  height: number,
  alt: string,
  caption = "",
): Media {
  return {
    src: `/media/experience/${file}.webp`,
    type: "image",
    width,
    height,
    aspectRatio: width / height,
    alt,
    caption,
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
    images: [
      portfolioImage("admiralty-arch", 1192, 499, "The curved stone elevations and central arches of Admiralty Arch"),
      portfolioImage(
        "admiralty-arch-section",
        1208,
        796,
        "Architectural section through the three central arches and the connecting floors on either side of Admiralty Arch",
        "Architectural section through Admiralty Arch",
      ),
    ],
  },
  {
    title: "K1 Knightsbridge Estate",
    sector: "Mixed-use refurbishment",
    location: "Knightsbridge, London",
    contribution: "Detailed the façade, roof and dormers at the Knightsbridge station building. Worked on the reconfigured shopfront and the dome and dormers that were designed to match the listed frontage.",
    projectCredit: "Architectural Technician (BIM) · Fletcher Priest Architects",
    images: [
      portfolioImage("k1-knightsbridge", 1500, 630, "The retained stone façades of the Knightsbridge Estate at the junction of Brompton Road and Sloane Street"),
      portfolioImage(
        "k1-knightsbridge-dormer",
        828,
        770,
        "Elevation and section drawings of the Knightsbridge Estate roof, showing the domed turret and proposed dormer detail",
        "Dormer design development",
      ),
    ],
  },
  {
    title: "Phoenix Works",
    sector: "Multi-unit housing",
    location: "Poplar, London",
    contribution: "Developed layouts and elevations for Fairview Homes’ apartments and penthouses, with studies of entrances and balconies.",
    projectCredit: "Revit Technician (BIM) · Silver Architecture",
    images: [
      portfolioImage("phoenix-works", 1258, 847, "The brick apartment buildings and projecting balconies at Phoenix Works"),
      portfolioImage(
        "phoenix-works-facade-drawings",
        1694,
        1302,
        "Façade study with an elevation, two floor plans and axonometric views of the wall and window assembly",
        "Façade elevation, plans and axonometric studies",
      ),
    ],
  },
  {
    title: "Mandarin Oriental Mayfair",
    sector: "Hospitality and interiors",
    location: "Mayfair, London",
    contribution: "Detailed the inlaid-brick façade and resolved interfaces between the hotel and the private apartments. Coordinated atrium detailing with the Robatayaki restaurant interiors.",
    projectCredit: "Senior Technical Lead · Arney Fender Katsalidis",
    images: [
      portfolioImage(
        "mandarin-oriental-mayfair-street",
        1424,
        1286,
        "Street-level view of the brick and glazed façades of Mandarin Oriental Mayfair from Hanover Square",
        "Street view from Hanover Square",
      ),
      portfolioImage(
        "mandarin-oriental-mayfair-aerial",
        1982,
        1696,
        "Aerial view of Mandarin Oriental Mayfair showing its stepped roof terraces and surrounding buildings",
        "Aerial view of the hotel and residences",
      ),
    ],
  },
];
