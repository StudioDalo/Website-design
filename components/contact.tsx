"use client";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { enquiryEmailHref } from "@/lib/contact";
import { accraSlug, previousAccraSlug } from "@/lib/accra-project";
import type { Project } from "@/lib/types";
import { useSite } from "./site-provider";
import { instagramProfile } from "@/lib/social";
import { RevealText } from "./editorial-motion";
import { Icon } from "./icons";
const subscribe = () => () => {};
export function Contact({
  reference = "",
  onClearReference,
  projects,
}: {
  reference?: string;
  onClearReference?: () => void;
  projects: Project[];
}) {
  const { brand, home, labels, capabilities } = useSite();
  const slug = reference === previousAccraSlug ? accraSlug : reference;
  const project = projects.find((p) => p.slug === slug);
  const instagram = instagramProfile(brand.instagram);
  const subject = project
    ? `Project enquiry — ${project.title}`
    : `Project enquiry — ${brand.name}`;
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const interactive = useSyncExternalStore(subscribe, () => true, () => false);

  async function prepareEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") || "").trim();
    const message = String(fields.get("message") || "").trim();
    if (!name || !message) {
      setStatus("Enter your name and a short project brief.");
      return;
    }
    const reply = String(fields.get("reply") || "").trim();
    const location = String(fields.get("location") || "").trim();
    const service = String(fields.get("service") || "").trim();
    const body = [
      `Name: ${name}`,
      reply && `Reply email: ${reply}`,
      location && `Location: ${location}`,
      service && `Service: ${service}`,
      project && `Project reference: ${project.title}`,
      `\n${message}`,
    ].filter(Boolean).join("\n");
    setDraft(body);
    if (brand.email) {
      window.location.href = enquiryEmailHref(brand.email, subject, body);
      setStatus("Your email draft is ready. Review and send it in your email app.");
      return;
    }
    try {
      await navigator.clipboard.writeText(body);
      setStatus("Enquiry copied. Open Instagram and paste it into a message.");
    } catch {
      setStatus("Copy the prepared enquiry below and send it through Instagram.");
    }
  }
  return (
    <section
      id="contact"
      className="contact-section section-anchor"
      data-nav-tone="light"
    >
      <div className="contact-heading" data-arrival>
        <span className="eyebrow">
          <span className="status-dot" />
          {labels.startConversation}
        </span>
        <h2 id="contact-title" tabIndex={-1}>
          <RevealText text={home.contactTitle + " " + home.contactEmphasis} />
        </h2>
        <p>{home.contactDescription}</p>
      </div>
      <div className="contact-routes">
        {project && (
          <div className="project-reference">
            <div>
              <span>In reference to</span>
              <strong>{project.title}</strong>
            </div>
            <button
              className="icon-button"
              aria-label="Remove project reference"
              onClick={onClearReference}
            >
              <Icon name="close" />
            </button>
          </div>
        )}
        <h3>Tell us about your project</h3>
        <p>
          A little about the space, where it is and what you have in mind is a
          helpful starting point.
        </p>
        {interactive && (brand.email || instagram) && (
          <form className="enquiry-draft" aria-label="Prepare a project enquiry" onSubmit={prepareEnquiry}>
            <div className="enquiry-fields">
              <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>
              <label>Reply email (optional)<input name="reply" type="email" autoComplete="email" maxLength={254} /></label>
            </div>
            <div className="enquiry-fields">
              <label>Project location (optional)<input name="location" maxLength={160} /></label>
              {capabilities.length > 0 && <label>Service (optional)<select name="service" defaultValue="">
                <option value="">Select a service</option>
                {capabilities.map(item => <option key={item.title}>{item.title}</option>)}
              </select></label>}
            </div>
            <label>Project brief<textarea name="message" rows={4} required maxLength={1600} /></label>
            <button className="button button-light" type="submit">
              {brand.email ? "Prepare email" : "Copy enquiry"} <Icon />
            </button>
            {!brand.email && <p>Paste the prepared brief into an Instagram message to the studio.</p>}
            <p role="status">{status}</p>
            {draft && <label>Prepared enquiry<textarea readOnly rows={5} value={draft} /></label>}
          </form>
        )}
        {brand.email && (
          <a
            className="button button-light"
            href={enquiryEmailHref(brand.email, subject)}
          >
            Email the studio <Icon />
          </a>
        )}
        {instagram && (
          <a
            className="text-button"
            href={instagram.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Contact {instagram.handle} on Instagram <Icon />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        {brand.email ? (
          <p>
            {brand.email} · Opens your email app. Your message is sent from
            there.
          </p>
        ) : instagram ? (
          <p>
            Open the studio’s Instagram profile and choose Message to discuss
            your idea.
          </p>
        ) : (
          <p>Contact details will be available here soon.</p>
        )}
        <a href="/privacy/" className="text-button">
          Privacy & storage <Icon />
        </a>
      </div>
    </section>
  );
}
