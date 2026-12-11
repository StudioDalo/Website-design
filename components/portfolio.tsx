"use client";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import type { Project } from "@/lib/types";
import { disciplines, filterProjects } from "@/lib/catalog";
import { useSite } from "./site-provider";
import { Media } from "./media";
import { StudioQuestions } from "@/components/studio-questions";
import { Practice } from "./practice";
import { PortfolioFigure, RevealText } from "./editorial-motion";
import { Icon } from "./icons";
import { Contact } from "./contact";
import { CinematicHero } from "./cinematic-hero";
import { useQuietMotion } from "./motion-preference";
import { useCollectionMotion } from "./collection-motion";
import { useSectionArrivals } from "./section-arrivals";
function subscribeView(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("dalo-view", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("dalo-view", callback);
  };
}
function subscribeLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}
function getProjectReference() {
  return new URLSearchParams(window.location.search).get("project") || "";
}
function getView(): "wall" | "index" {
  try {
    const value = JSON.parse(localStorage.getItem("dalo-view") || '"wall"');
    return value === "index" ? "index" : "wall";
  } catch {
    return "wall";
  }
}
export function Portfolio({
  projects,
  workOnly = false,
}: {
  projects: Project[];
  workOnly?: boolean;
}) {
  const { brand, home } = useSite();
  const hasDemonstrations = projects.some((p) => p.placeholder);
  const featured =
    projects.find((project) => !project.placeholder) ?? projects[0];
  const published = projects.filter((project) => !project.placeholder);
  const WorkHeading = workOnly ? "h1" : "h2";
  const collection = useRef<HTMLDivElement>(null);
  const quiet = useQuietMotion();
  useSectionArrivals();
  const [discipline, setDiscipline] = useState("All");
  const [query, setQuery] = useState("");
  const view = useSyncExternalStore(
    subscribeView,
    getView,
    () => "wall" as const,
  );
  const [temporaryView, setTemporaryView] = useState<"wall" | "index" | null>(
    null,
  );
  const actualView = temporaryView || view;
  const [motion, setMotion] = useState(false);
  const urlReference = useSyncExternalStore(
    subscribeLocation,
    getProjectReference,
    () => "",
  );
  const [reference, setReference] = useState<string | null>(null);
  const results = filterProjects(projects, discipline, query);
  const captureCollection = useCollectionMotion(
    collection,
    `${actualView}:${discipline}:${query}`,
    quiet,
  );
  function setView(value: "wall" | "index") {
    captureCollection();
    try {
      localStorage.setItem("dalo-view", JSON.stringify(value));
      window.dispatchEvent(new Event("dalo-view"));
      setTemporaryView(null);
    } catch {
      setTemporaryView(value);
    }
  }
  function reset() {
    captureCollection();
    setQuery("");
    setDiscipline("All");
  }
  return (
    <>
      {!workOnly && (
        <>
          <CinematicHero projects={projects} />
          <section
            className="studio-intro"
            aria-labelledby="studio-intro-title"
          >
            <div className="studio-intro-copy" data-arrival>
              <p className="eyebrow">{home.introEyebrow}</p>
              <h2 id="studio-intro-title">
                <RevealText text={home.introTitle + " " + home.introEmphasis} />
              </h2>
              <p>
                {home.heroIntro} <em>{home.heroIntroEmphasis}</em>
              </p>
              <p>{home.heroEyebrow}</p>
              <a href="#about" className="text-button">
                Explore the studio <Icon />
              </a>
            </div>
            <div className="studio-intro-facts">
              {featured && (
                <Link
                  href={`/work/${featured.slug}`}
                  className="studio-intro-feature"
                >
                  <Media
                    media={featured.hero}
                    sizes="(max-width: 767px) 90vw, 44vw"
                  />
                  <span>
                    {featured.title} <Icon />
                  </span>
                </Link>
              )}
              {published.length > 0 && (
                <dl className="portfolio-figures">
                  <PortfolioFigure
                    count={published.length}
                    label="Projects in the portfolio"
                  />
                  <PortfolioFigure
                    count={disciplines(published).length}
                    label="Design disciplines"
                  />
                  <PortfolioFigure
                    count={
                      new Set(published.map((p) => p.sector).filter(Boolean))
                        .size
                    }
                    label="Project sectors"
                  />
                </dl>
              )}
            </div>
          </section>
        </>
      )}
      <section
        id="work"
        className="work-section section-anchor"
        aria-labelledby="work-title"
      >
        <div className="section-heading" data-arrival>
          <div>
            <span className="eyebrow section-index">01 / The collection</span>
            <WorkHeading id="work-title">
              <RevealText
                text={home.collectionTitle + " " + home.collectionEmphasis}
              />
              <sup>({projects.length.toString().padStart(2, "0")})</sup>
            </WorkHeading>
          </div>
          <p>{home.collectionDescription}</p>
        </div>
        {hasDemonstrations && (
          <div className="demo-banner">
            <span className="status-dot" />
            <p>
              {published.length
                ? "The collection includes labelled demonstration studies."
                : "AI-generated demonstration studies · Not completed commissions."}
            </p>
            <a href="#about">
              Meet the studio <Icon />
            </a>
          </div>
        )}
        <div className="collection-tools">
          <div className="work-toolbar">
            <div
              className="filters"
              role="group"
              aria-label="Filter by discipline"
            >
              {["All", ...disciplines(projects)].map((category) => (
                <button
                  key={category}
                  className={discipline === category ? "active" : ""}
                  aria-pressed={discipline === category}
                  onClick={() => {
                    captureCollection();
                    setDiscipline(category);
                  }}
                >
                  {category}
                  <sup>
                    {(category === "All"
                      ? projects.length
                      : projects.filter((p) => p.discipline === category).length
                    )
                      .toString()
                      .padStart(2, "0")}
                  </sup>
                </button>
              ))}
            </div>
            <label className="search">
              <Icon name="search" />
              <span className="sr-only">Search projects</span>
              <input
                type="search"
                placeholder="Search projects"
                value={query}
                onChange={(e) => {
                  captureCollection();
                  setQuery(e.target.value);
                }}
                maxLength={120}
              />
            </label>
          </div>
          <div className="work-controls">
            <span className="result-count" role="status" aria-live="polite">
              {results.length.toString().padStart(2, "0")}{" "}
              {results.length === 1 ? "project" : "projects"}
              {(query || discipline !== "All") && (
                <button className="reset-inline" onClick={reset}>
                  Reset <Icon name="close" />
                </button>
              )}
            </span>
            <div className="view-controls">
              <label className="motion-control">
                <input
                  type="checkbox"
                  checked={motion}
                  onChange={(e) => setMotion(e.target.checked)}
                />
                <span className="switch" />
                <span>Motion previews</span>
                <small>Still-image movement</small>
              </label>
              <div
                className="view-switch"
                role="group"
                aria-label="Collection view"
              >
                <button
                  aria-label="Wall view"
                  aria-pressed={actualView === "wall"}
                  onClick={() => setView("wall")}
                >
                  <Icon name="wall" />
                  <span>Wall</span>
                </button>
                <button
                  aria-label="Index view"
                  aria-pressed={actualView === "index"}
                  onClick={() => setView("index")}
                >
                  <Icon name="index" />
                  <span>Index</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="collection-surface" ref={collection}>
          {!results.length ? (
            <div className="empty-state">
              <span className="eyebrow">A blank canvas</span>
              <h3>No projects found.</h3>
              <p>Try another title, material, sector or discipline.</p>
              <button className="button button-dark" onClick={reset}>
                Reset the collection <Icon name="right" />
              </button>
            </div>
          ) : actualView === "wall" ? (
            <div className="work-grid">
              {results.map((p, i) => (
                <Link
                  className="project-card"
                  data-nav-tone="dark"
                  data-project-id={p.id}
                  href={`/work/${p.slug}`}
                  key={p.id}
                >
                  <div className="card-image">
                    <Media media={p.hero} motion={motion} sizes="100vw" />
                    <span className="card-open" aria-hidden="true">
                      <Icon />
                    </span>
                    <span className="card-demo">
                      {p.hero.credit.includes("AI-generated")
                        ? "AI-generated study"
                        : p.placeholder
                          ? "Demonstration study"
                          : p.hero.credit}
                    </span>
                  </div>
                  <div className="card-caption">
                    <h3>
                      <RevealText
                        text={
                          p.placeholder
                            ? p.title.replace(/ — Placeholder \d+$/, "")
                            : p.title
                        }
                      />
                    </h3>
                    <Icon />
                    <p>
                      {p.discipline}
                      <span>/</span>
                      {p.sector}
                      {p.year && <span>{p.year}</span>}
                    </p>
                  </div>
                  <p className="card-summary">{p.introduction}</p>
                  <span className="sr-only">
                    {p.placeholder
                      ? `Demonstration imagery — replace with ${brand.name} work.`
                      : "View project."}
                    Project {i + 1} of {results.length}.
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="index-view">
              <div className="index-header" aria-hidden="true">
                <span>Project</span>
                <span>Discipline</span>
                <span>Sector</span>
                <span>Year</span>
              </div>
              {results.map((p) => (
                <Link
                  className="index-row"
                  data-project-id={p.id}
                  href={`/work/${p.slug}`}
                  key={p.id}
                >
                  <span className="index-project">
                    <small>{p.featuredOrder.toString().padStart(2, "0")}</small>
                    <Media media={p.hero} sizes="90px" />
                    <span>
                      <strong>
                        {p.placeholder
                          ? p.title.replace(/ — Placeholder \d+$/, "")
                          : p.title}
                      </strong>
                      <small>
                        {p.placeholder
                          ? "Demonstration slot"
                          : p.status || "Project study"}
                      </small>
                      <small className="index-mobile-meta">
                        {p.discipline} / {p.sector}
                        {p.year ? ` / ${p.year}` : ""}
                      </small>
                    </span>
                  </span>
                  <span>{p.discipline}</span>
                  <span>{p.sector}</span>
                  <span>
                    {p.year || "—"}
                    <Icon />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <p className="work-footnote">
          <span>
            {hasDemonstrations
              ? "Generated mood studies & illustrative drawings. Demonstration projects are labelled."
              : "A selection of spaces, materials and ideas."}
          </span>
          <span>
            Space for what comes next. <Icon name="plus" />
          </span>
        </p>
      </section>
      {!workOnly && <Practice projects={projects} />}
      <StudioQuestions image={home.aboutImage ?? featured?.hero} />
      {!workOnly && (
        <Contact
          reference={reference ?? urlReference}
          onClearReference={() => setReference("")}
          projects={projects}
        />
      )}
    </>
  );
}
