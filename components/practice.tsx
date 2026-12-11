"use client";
import { useSite } from "./site-provider";
import { Media } from "./media";
import { BrandMark } from "./brand-mark";
import { RevealText } from "./editorial-motion";
import type { Project } from "@/lib/types";
export function Practice({ projects }: { projects: Project[] }) {
  const { home, brand, profile, approach, capabilities } = useSite();

  const real = projects.filter((p) => !p.placeholder);
  const published = real.length ? real : projects;
  const interlude =
    home.interludeImage ?? published[2]?.hero ?? published[0]?.hero;
  const aboutImage =
    home.aboutImage ?? published[1]?.hero ?? published[0]?.hero;
  return (
    <>
      {interlude && (
        <section
          className="material-interlude"
          data-nav-tone="dark"
          aria-label="A study in light and material"
        >
          <Media media={interlude} sizes="100vw" />
          <div>
            <span className="eyebrow">
              {interlude.credit.includes("AI-generated")
                ? "An exploration, not a commission"
                : "A study in light and material"}
            </span>
            <p>
              {home.interludeTitle}
              <br />
              <em>{home.interludeEmphasis}</em>
            </p>
            <span>
              {interlude.credit.includes("AI-generated")
                ? "AI-generated demonstration imagery"
                : interlude.credit}
            </span>
          </div>
        </section>
      )}
      <section
        id="about"
        className="about-section section-anchor"
        aria-labelledby="about-title"
      >
        <div className="about-art">
          {aboutImage && <Media media={aboutImage} />}
          <div className="about-art-caption">
            <span>Form, material, possibility.</span>
            <span>
              {aboutImage?.credit.includes("AI-generated")
                ? "AI-generated demonstration image"
                : aboutImage?.credit}
            </span>
          </div>
          <BrandMark className="about-mark" />
        </div>
        <div className="about-copy" data-arrival>
          <span className="eyebrow section-index">02 / A point of view</span>
          <h2 id="about-title">
            <RevealText text={home.aboutTitle + " " + home.aboutEmphasis} />
          </h2>
          <p className="about-lead">{profile.introduction}</p>
          <p>{profile.body}</p>
          <div className="designer-line">
            <span className="designer-monogram">D.</span>
            <div>
              <strong>{brand.designer}</strong>
              <span>{brand.title}</span>
            </div>
          </div>
          <p className="profile-note">{profile.note}</p>
        </div>
      </section>
      <section
        id="approach"
        data-nav-tone="dark"
        className="approach-section section-anchor"
        aria-labelledby="approach-title"
      >
        <div className="service-list" id="services">
          <h2>
            <RevealText text="Design services" />
          </h2>
          {capabilities.map((item, i) => {
            const project =
              published.find(
                (p) => p.discipline.toLowerCase() === item.title.toLowerCase(),
              ) ?? published[i % published.length];
            return (
              <article
                className="service-row"
                key={item.title}
                style={
                  { "--service-index": Math.min(i, 3) } as React.CSSProperties
                }
              >
                <span className="service-number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {project && (
                  <Media
                    media={project.hero}
                    sizes="(max-width:809px) 100vw, 30vw"
                  />
                )}
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            );
          })}
        </div>
        <div className="section-heading" data-arrival>
          <div>
            <span className="eyebrow section-index">
              03 / The way of working
            </span>
            <h2 id="approach-title">
              <RevealText
                text={home.approachTitle + " " + home.approachEmphasis}
              />
            </h2>
          </div>
          <p>{home.approachDescription}</p>
        </div>
        <div className="approach-grid">
          {approach.map((item) => (
            <article key={item.number} data-arrival>
              <span className="approach-number">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
