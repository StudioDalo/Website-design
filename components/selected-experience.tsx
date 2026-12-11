import type { Experience } from "@/lib/experience";
import { Media } from "./media";

export function SelectedExperience({
  entries,
  years,
}: {
  entries: Experience[];
  years: number;
}) {
  if (!entries.length) return null;

  return (
    <section id="experience" className="selected-experience section-anchor" aria-labelledby="experience-title">
      <div className="experience-heading">
        <h2 id="experience-title">Selected experience</h2>
        <p>{years}+ years in architecture and design. Selected contributions to housing, hospitality and refurbishment.</p>
      </div>
      <div className="experience-grid">
        {entries.map((entry, index) => (
          <article className="experience-project" key={`${entry.title}-${index}`}>
            {entry.image && (
              <figure>
                <Media media={entry.image} signature={false} sizes="(max-width: 639px) 94vw, 46vw" />
                <figcaption>{entry.image.credit}</figcaption>
              </figure>
            )}
            <p className="experience-sector">{entry.sector} <span aria-hidden="true">/</span> {entry.location}</p>
            <h3>{entry.title}</h3>
            <p>{entry.contribution}</p>
            {entry.projectCredit && <p className="experience-credit">{entry.projectCredit}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
