"use client";
import { RollingLabel } from "./rolling-label";
import Link from "next/link";
import { useState } from "react";
import type { Media as MediaAsset } from "@/lib/types";
import { useSite } from "./site-provider";
import { Media } from "./media";
import { RevealText } from "./editorial-motion";
import { Icon } from "./icons";
import { SocialLinks } from "./social-links";

export function Footer({
  images,
  demonstration,
}: {
  images: MediaAsset[];
  demonstration: boolean;
}) {
  const { brand, labels, home } = useSite();
  const [paused, setPaused] = useState(false);
  return (
    <footer className="studio-footer">
      <section
        className="footer-inquiry"
        data-nav-tone="dark"
        aria-label={labels.contact}
      >
        <h2>
          <RevealText text={labels.startConversation} />
        </h2>
        <p>{home.contactDescription}</p>
        <Link href="/contact/" className="editorial-link">
          {labels.contact} <Icon />
        </Link>
        {images.length > 0 && (
          <div className="marquee" data-paused={paused}>
            <div className="marquee-track">
              {[0, 1].map((copy) => (
                <div
                  className="marquee-set"
                  key={copy}
                  aria-hidden={copy ? true : undefined}
                >
                  {images.map((media, index) => (
                    <Media
                      key={index}
                      media={media}
                      sizes="(max-width: 639px) 50vw, 26vw"
                    />
                  ))}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-pressed={paused}
            >
              {paused ? "Resume" : "Pause"} image strip
            </button>
          </div>
        )}
      </section>
      <div className="footer-paper">
        <Link href="/" className="footer-wordmark">
          <RevealText text={brand.name} />
        </Link>
        <div className="footer-directory">
          <p>{brand.description}</p>
          <nav aria-label="Footer navigation">
            {[
              ["/", "Home"],
              ["/about/", labels.about],
              ["/work/", labels.work],
              ["/#services", "Services"],
              ["/journal/", "Journal"],
            ].map(([href, label]) => (
              <Link href={href} key={href}>
                <RollingLabel text={label} />
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-contacts">
          <div className="footer-socials">
            {brand.email && <a href={`mailto:${brand.email}`}>{brand.email}</a>}
            <SocialLinks brand={brand} />
          </div>
          <a className="footer-top" href="#top">Back to top ↑</a>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {brand.name}
          </span>
          {demonstration && <span>Demonstration studies are labelled.</span>}
          <span>{labels.footerNote}</span>
          <Link href="/privacy/">Privacy &amp; storage</Link>
          <Link href="/brand/">Brand assets</Link>
        </div>
      </div>
    </footer>
  );
}
