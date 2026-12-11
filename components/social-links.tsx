import { studioSocialLinks } from "@/lib/social";
import { Icon } from "./icons";

export function SocialLinks({ brand }: { brand: Parameters<typeof studioSocialLinks>[0] }) {
  return studioSocialLinks(brand).map(({ label, url }) => (
    <a key={url} href={url} target="_blank" rel="noopener noreferrer">
      {label} <Icon />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ));
}
