import { selectedExperience } from "./experience";
import type { Article, Media } from "./types";

function credited(media: Media, practice: string, caption?: string): Media {
  return { ...media, caption: caption ?? media.caption, credit: `Project practice: ${practice}`, studioSignature: false };
}

const [admiralty, knightsbridge, phoenix, mayfair] = selectedExperience;

export const studioJournal: Article[] = [
  {
    slug: "what-an-entrance-has-to-do",
    title: "What an entrance has to do",
    publishedAt: "2026-12-15T00:00:00Z",
    summary: "A change in floor level at Admiralty Arch shows how much a building asks of its front door.",
    cover: credited(admiralty.images[0], "ReardonSmith Architects", "Admiralty Arch, seen from The Mall."),
    images: [credited(admiralty.images[1], "ReardonSmith Architects", "A section through Admiralty Arch showing the central arches and the floors around them.")],
    paragraphs: [
      "The first thing most people notice about Admiralty Arch is the sweep of its stone façade. When I worked on the Waldorf Astoria project at ReardonSmith Architects, I spent time looking at something less obvious: where the floor met the new entrance. The entrance had been relocated, and the challenge was to give visitors a level route into a building whose floors were already set out around a historic structure.",
      "I led the early Stage 4 technical design for that double-height entrance. Making it work meant rethinking the floor above, because changing the level at the door changes the space available around and over it. A plan can tell you where someone goes after coming in. A section lets you follow the same route and see where floor levels, headroom and the fabric of the building begin to constrain it.",
      "I also developed façade details for the ballroom and residential entrances. Each doorway served a different purpose, so the details had to respond to how it would be approached and used. That is part of what makes working on an existing building so interesting to me. Small decisions at the scale of a threshold can have consequences for the way the entire arrival feels.",
      "When a client comes to Studio Da’lo with a refurbishment brief, one of the first things I want to understand is how people will enter and get to where they need to go. That gives us something concrete to test while the scheme is still flexible. If the route makes sense, people can simply get on with using the building. That is a good outcome for a detail most people will never think about.",
    ],
  },
  {
    slug: "why-i-started-studio-dalo",
    title: "Why I started Studio Da’lo",
    publishedAt: "2026-12-15T00:00:00Z",
    summary: "A Knightsbridge dormer and a Mayfair hotel atrium helped shape the way I now start a design brief.",
    cover: credited(mayfair.images[0], "Arney Fender Katsalidis"),
    images: [
      credited(knightsbridge.images[1], "Fletcher Priest Architects", "Roof and dormer design development at K1 Knightsbridge Estate."),
      credited(phoenix.images[1], "Silver Architecture", "Elevation, plan and axonometric studies for Phoenix Works."),
    ],
    paragraphs: [
      "At K1 Knightsbridge Estate, while working with Fletcher Priest Architects, I detailed parts of the façade, roof and dormers at the station building. One of the questions was how new roof elements would sit with the listed frontage. A dormer looks like a small item on a drawing, but it can change the rhythm of a whole elevation. The roof profile and the way it meets the existing fabric had to be considered together.",
      "Mandarin Oriental Mayfair brought a different set of questions. With Arney Fender Katsalidis, I worked on the inlaid-brick façade, the points where the hotel met the private apartments, and the atrium detailing where it met the Robatayaki restaurant interiors. I enjoyed following an idea across those boundaries. A detail might begin as a question on one drawing and only make sense once you see what happens in the space next to it.",
      "Housing taught me the same lesson at another scale. At Phoenix Works, with Silver Architecture, I worked on apartment and penthouse layouts and studied entrances and balconies. The façade and the plan had to work together. Drawings of the wall and window assembly made it easier to see how the design would read from outside and how it would affect the rooms behind it.",
      "I started Studio Da’lo because I wanted that kind of practical thinking to be part of the conversation from the first brief. I like to find out what a client values about a place, what needs to change and where the brief is likely to be tested. Those conversations give the early sketches a job to do. They also make it easier to carry the ideas that matter through to the details that people will live with.",
    ],
  },
];
