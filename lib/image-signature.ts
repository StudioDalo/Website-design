import type { Media } from "./types";

const studioCredits = new Set([
  "studio dalo",
  "studio dalo london",
  "studio dalo by darlington orji",
  "darlington orji for studio dalo",
  "darlington orji",
  "darlington u orji",
  "darlington ugo orji",
]);

export function shouldSignImage(media: Media): boolean {
  if (media.type === "video") return false;
  const credit = media.credit.toLowerCase()
    .replace(/[’‘']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return media.studioSignature ?? studioCredits.has(credit);
}
