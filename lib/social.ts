/** Only the owner's Instagram profile belongs in this public link field. */
export function instagramProfile(value: string) {
  if (!value.trim()) return null;
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    !["instagram.com", "www.instagram.com"].includes(url.hostname) ||
    url.port ||
    url.username ||
    url.password ||
    !/^\/[A-Za-z0-9_.]+\/?$/.test(url.pathname)
  ) {
    throw new Error(
      "Enter an HTTPS Instagram profile URL, such as https://www.instagram.com/studiodalo_london/.",
    );
  }
  const handle = url.pathname.split("/")[1];
  return { url: `https://www.instagram.com/${handle}/`, handle: `@${handle}` };
}

export type SocialLink = { label: string; url: string };

export function socialUrl(value: string): string | undefined {
  const url = URL.parse(value);
  if (url?.protocol === "https:" && !url.username && !url.password)
    return url.href;
}

export function linkedinUrl(value: string): string | undefined {
  const href = socialUrl(value);
  if (!href) return;
  const url = new URL(href);
  if (!/^(?:[a-z]{2,3}\.)?linkedin\.com$/.test(url.hostname) || url.pathname === "/" || url.port) return;
  return href;
}

export function studioSocialLinks(brand: {
  instagram: string;
  linkedin: string;
  socialLinks: SocialLink[];
}): SocialLink[] {
  const instagram = instagramProfile(brand.instagram);
  const links = [...brand.socialLinks];
  if (brand.linkedin) links.unshift({ label: "LinkedIn", url: brand.linkedin });
  if (instagram) links.unshift({ label: instagram.handle, url: instagram.url });
  const seen = new Set<string>();
  return links.filter(({ url }) => {
    const identity = url.replace(/\/$/, "");
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
}
