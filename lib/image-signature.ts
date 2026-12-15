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

function normaliseCredit(credit: string) {
  return credit.toLowerCase()
    .replace(/[’‘']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function isStudioCredit(credit: string) {
  const value = normaliseCredit(credit);
  return studioCredits.has(value) || /^(?:visualisation|film) supplied by studio dalo$/.test(value);
}

export function shouldSignImage(media: Media): boolean {
  if (media.type === "video") return false;
  return media.studioSignature ?? isStudioCredit(media.credit);
}

export function projectImageCaption(media: Media) {
  const caption = media.caption.trim();
  if (isStudioCredit(caption) || normaliseCredit(caption) === "rendered imagery by studio dalo") return "";
  if (isStudioCredit(media.credit)) {
    return caption.replace(/(?:\s+[·—–-]\s*|\s+by\s+)Studio Da[’']lo(?:\s+by Darlington(?:\s+(?:Ugochukwu|Ugo))?\s+Orji)?\s*$/i, "").trim();
  }
  return caption;
}

export function projectImageCredit(media: Media) {
  return isStudioCredit(media.credit) ? "" : media.credit.trim();
}
