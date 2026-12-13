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
            {entry.projectCredit ? (
              <>
                <h3 className="experience-role">{entry.projectCredit}</h3>
                <h4 className="experience-name">{entry.title}</h4>
              </>
            ) : (
              <h3 className="experience-name">{entry.title}</h3>
            )}
            <p className="experience-sector">{entry.sector} <span aria-hidden="true">/</span> {entry.location}</p>
            <p>{entry.contribution}</p>
            {entry.images.length > 0 && (
              <div className="experience-media" data-paired={entry.images.length > 1}>
                {entry.images.map((image, index) => (
                  <figure key={`${image.src}-${index}`}>
                    <Media
                      media={image}
                      contain={entry.images.length > 1}
                      signature={false}
                      sizes={entry.images.length > 1 ? "(max-width: 739px) 94vw, 23vw" : "(max-width: 739px) 94vw, 46vw"}
                    />
                    <figcaption>
                      {image.caption && <strong>{image.caption}</strong>}
                      {image.credit}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
