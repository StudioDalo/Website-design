import type { Media } from "./types";
import { brand } from "./settings";

const designer = brand.designer.toLowerCase();

const studioCredits = new Set([
  "studio dalo",
  "studio dalo london",
  "studio dalo by darlington orji",
  "darlington orji for studio dalo",
  "darlington orji",
  "darlington u orji",
  "darlington ugo orji",
  designer,
  `studio dalo by ${designer}`,
  `${designer} for studio dalo`,
]);

export function shouldSignImage(media: Media): boolean {
  if (media.type === "video") return false;
  const credit = media.credit.toLowerCase()
    .replace(/[’‘']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return media.studioSignature ?? studioCredits.has(credit);
}
