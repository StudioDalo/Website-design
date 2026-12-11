import { StudioQuestions } from "@/components/studio-questions";
import Link from "next/link";
import { Practice } from "@/components/practice";
import { SelectedExperience } from "@/components/selected-experience";
import { Media } from "@/components/media";
import { getContent } from "@/lib/content";
export const metadata = {
  title: "About the studio",
  alternates: { canonical: "/about/" },
};
export default async function AboutPage() {
  const { settings, projects } = await getContent();
  const cover =
    settings.home.aboutImage ??
    projects.find((p) => !p.placeholder)?.hero ??
    projects[0]?.hero;
  return (
    <main id="main" className="about-page">
      <header className="studio-cover" data-nav-tone="dark">
        {cover && <Media media={cover} priority sizes="100vw" />}
        <div>
          <h1>{settings.brand.name}</h1>
          <p>{settings.brand.description}</p>
        </div>
      </header>
      <Practice projects={projects}>
        <SelectedExperience entries={settings.experience} years={settings.profile.yearsOfExperience} />
      </Practice>
      {projects.some((p) => !p.placeholder) && (
        <section
          className="practice-gallery"
          aria-labelledby="practice-gallery-title"
        >
          <h2 id="practice-gallery-title">Project gallery</h2>
          <div>
            {projects
              .filter((p) => !p.placeholder)
              .slice(0, 6)
              .map((project, index) => (
                <Link key={project.id} href={`/work/${project.slug}/`}>
                  <Media
                    media={project.hero}
                    sizes={
                      index === 0
                        ? "(max-width:809px) 100vw, 66vw"
                        : "(max-width:809px) 50vw, 33vw"
                    }
                  />
                  <span>{project.title} ↗</span>
                </Link>
              ))}
          </div>
        </section>
      )}
      <StudioQuestions image={cover} />
    </main>
  );
}
