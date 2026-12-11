"use client";
import Link from "next/link";
import { useSite } from "./site-provider";
import { useState } from "react";
import type { Media as MediaAsset, Project } from "@/lib/types";
import { projectGallery } from "@/lib/gallery";
import { Media } from "./media";
import { Icon } from "./icons";
import { ProjectGallery } from "./project-gallery";
import { RevealText } from "./editorial-motion";
import { useSectionArrivals } from "./section-arrivals";
export function ProjectStory({
  project,
  previous,
  next,
}: {
  project: Project;
  previous: Project | null;
  next: Project | null;
}) {
  const { brand, labels } = useSite();
  const displayTitle = project.placeholder
    ? project.title.replace(/ — Placeholder \d+$/, "")
    : project.title;
  const slot = project.placeholder
    ? project.title.match(/Placeholder \d+$/)?.[0]
    : undefined;
  const gallery = projectGallery(project);
  const featured = gallery[1]?.type === "image" ? gallery[1] : undefined;
  const gridStart = featured ? 2 : 1;
  useSectionArrivals();
  const [zoom, setZoom] = useState<number | null>(null);
  const [shareFeedback, setShareFeedback] = useState("");
  async function share() {
    const url = `${window.location.origin}/work/${project.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${project.title} — ${brand.name}`,
          url,
        });
        setShareFeedback("Shared.");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setShareFeedback("Project link copied.");
      } else
        setShareFeedback(
          "Copy is unavailable. Use the project URL in your address bar.",
        );
    } catch (error) {
      setShareFeedback(
        error instanceof DOMException && error.name === "AbortError"
          ? "Sharing cancelled."
          : "Could not share. Copy the project URL from your address bar.",
      );
    }
  }
  const neighbor = (p: Project | null, direction: "previous" | "next") =>
    p && (
      <Link
        href={`/work/${p.slug}`}
        className={`project-neighbor ${direction}`}
      >
        <span className="eyebrow">
          {direction === "previous" ? (
            <>
              <Icon name="left" /> Previous project
            </>
          ) : (
            <>
              Next project <Icon name="right" />
            </>
          )}
        </span>
        <span>{p.title}</span>
      </Link>
    );
  return (
    <article className="project-story">
      <div className="story-opening">
        <div className="story-intro">
          <span className="story-slot">
            {slot ? `Demonstration / ${slot}` : project.status}
          </span>
          <h1 id="project-title" tabIndex={-1} aria-label={project.title}>
            <RevealText text={displayTitle} />
          </h1>
          <p className="story-lead">{project.introduction}</p>
        </div>
        <div className="story-meta">
          <span>
            {project.discipline} · {project.sector}
            {project.year && ` · ${project.year}`}
          </span>
          <button className="text-button" onClick={share}>
            Share project <Icon name="share" />
          </button>
        </div>
        <p role="status" className="share-feedback">
          {shareFeedback}
        </p>
        <figure className="story-hero">
          <button
            className="hero-enlarge-button"
            aria-label={`${project.coverLabel || "Enlarge image"}: ${project.hero.alt}`}
            onClick={() => setZoom(0)}
          >
            <Media
              key={project.hero.src}
              media={project.hero}
              priority
              sizes="100vw"
            />
            <span className="enlarge-label">
              <Icon name="expand" />
              {project.coverLabel || "Explore image"}
            </span>
          </button>
          <figcaption>{project.hero.caption}</figcaption>
        </figure>
      </div>
      <dl className="story-facts">
        <div>
          <dt>Field</dt>
          <dd>{project.discipline}</dd>
        </div>
        <div>
          <dt>Sector</dt>
          <dd>{project.sector}</dd>
        </div>
        {project.year && (
          <div>
            <dt>Year</dt>
            <dd>{project.year}</dd>
          </div>
        )}
        {project.location && (
          <div>
            <dt>Location</dt>
            <dd>{project.location}</dd>
          </div>
        )}
        {(project.role || project.placeholder) && (
          <div>
            <dt>Role</dt>
            <dd>{project.role || "Add confirmed role"}</dd>
          </div>
        )}
        {(project.practice || project.placeholder) && (
          <div>
            <dt>Practice</dt>
            <dd>{project.practice || "Add confirmed context"}</dd>
          </div>
        )}
      </dl>
      {project.overview && (
        <StorySection title="Overview" body={project.overview} />
      )}
      {featured && (
        <StoryFigure asset={featured} wide onEnlarge={() => setZoom(1)} />
      )}
      {project.challenge && (
        <StorySection title="The challenge" body={project.challenge} />
      )}
      {project.approach && (
        <StorySection title="Design vision" body={project.approach} />
      )}
      {gallery.length > gridStart && (
        <section
          className="story-gallery-section"
          aria-labelledby="story-gallery-title"
        >
          <h2 id="story-gallery-title">
            <RevealText text="Project gallery" />
          </h2>
          <div className="story-gallery">
            {gallery.slice(gridStart).map((asset, index) => (
              <StoryFigure
                key={asset.src}
                asset={asset}
                onEnlarge={() => setZoom(gridStart + index)}
              />
            ))}
          </div>
        </section>
      )}
      {project.outcome && (
        <StorySection title="Project outcome" body={project.outcome} />
      )}
      <div className="story-content">
        <aside className="project-credits">
          <span className="eyebrow">Role & attribution</span>
          <dl>
            {(project.role || project.placeholder) && (
              <>
                <dt>Role</dt>
                <dd>{project.role || "Add confirmed role"}</dd>
              </>
            )}
            {(project.practice || project.placeholder) && (
              <>
                <dt>Undertaken while at</dt>
                <dd>
                  {project.practice || "Add practice / independent context"}
                </dd>
              </>
            )}
            {(project.contribution || project.placeholder) && (
              <>
                <dt>Contribution</dt>
                <dd>
                  {project.contribution ||
                    "Add confirmed scope of contribution"}
                </dd>
              </>
            )}
            {project.collaborators?.length ? (
              <>
                <dt>Collaborators</dt>
                <dd>{project.collaborators.join(", ")}</dd>
              </>
            ) : null}
            <dt>Images</dt>
            <dd>{project.hero.credit}</dd>
          </dl>
          {project.placeholder && (
            <p className="credits-note">
              Template for completion. No project authorship, employment or
              commission is claimed.
            </p>
          )}
        </aside>
      </div>
      <div className="story-conversation">
        <span className="eyebrow">A starting point for a conversation</span>
        <h2>Something in mind?</h2>
        <Link
          className="button button-dark"
          href={`/?project=${encodeURIComponent(project.slug)}#contact`}
        >
          {labels.discussProject} <Icon />
        </Link>
        <p>
          {project.placeholder
            ? "This reference is a demonstration slot, not a completed project."
            : "Include this project as a reference in your enquiry."}
        </p>
      </div>
      <nav className="project-pagination" aria-label="Project navigation">
        {neighbor(previous, "previous")}
        {neighbor(next, "next")}
      </nav>
      {zoom !== null && (
        <ProjectGallery
          items={gallery}
          initialIndex={zoom}
          onClose={() => setZoom(null)}
        />
      )}
    </article>
  );
}

function StorySection({ title, body }: { title: string; body: string }) {
  return (
    <section className="story-prose">
      <h2>
        <RevealText text={title} />
      </h2>
      <p data-arrival>{body}</p>
    </section>
  );
}

function StoryFigure({
  asset,
  wide = false,
  onEnlarge,
}: {
  asset: MediaAsset;
  wide?: boolean;
  onEnlarge: () => void;
}) {
  const drawing = asset.type === "drawing";
  return (
    <figure
      className={
        wide ? "story-feature" : drawing ? "drawing-figure" : undefined
      }
      data-arrival
    >
      {asset.type === "video" ? (
        <Media media={asset} contain />
      ) : (
        <button
          className="enlarge-button"
          aria-label={`Enlarge ${drawing ? "drawing" : "image"}: ${asset.alt}`}
          onClick={onEnlarge}
        >
          <Media
            media={asset}
            contain={drawing}
            sizes={wide ? "100vw" : "(max-width: 639px) 100vw, 50vw"}
          />
          <span className="enlarge-label">
            <Icon name="expand" />
            {drawing ? "View drawing" : "View image"}
          </span>
        </button>
      )}
      {(asset.caption || asset.credit) && (
        <figcaption>
          {asset.caption}
          {asset.credit && <span>{asset.credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}
