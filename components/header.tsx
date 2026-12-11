"use client";
import { RollingLabel } from "./rolling-label";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSite } from "./site-provider";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "./dialog";
import { BrandMark } from "./brand-mark";
import { Icon } from "./icons";
import { instagramProfile } from "@/lib/social";

export function Header({ count }: { count: number }) {
  const { brand, labels } = useSite();
  const instagram = instagramProfile(brand.instagram);
  const [menu, setMenu] = useState(false);
  const header = useRef<HTMLElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const root = document.documentElement;
    let previousY = Math.max(0, window.scrollY);
    let frame = 0;
    const show = () => delete root.dataset.headerHidden;
    const update = () => {
      frame = 0;
      const height = element.offsetHeight;
      const y = Math.max(0, window.scrollY);
      const delta = y - previousY;
      root.style.setProperty("--header-offset", `${height + 20}px`);
      const dialogOpen = document.querySelector("dialog[open]");
      if (y <= height * 2 || element.contains(document.activeElement)) {
        show();
        previousY = y;
      } else if (!dialogOpen && Math.abs(delta) >= 6) {
        if (delta > 0) root.dataset.headerHidden = "true";
        else show();
        previousY = y;
      }
      if (dialogOpen) return;
      const section = document
        .elementsFromPoint(innerWidth / 2, height / 2)
        .map((node) => node.closest<HTMLElement>("[data-nav-tone]"))
        .find(Boolean);
      element.dataset.tone =
        section?.dataset.navTone === "dark" ? "dark" : "light";
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(request);
    resize.observe(element);
    resize.observe(document.body);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    window.addEventListener("dalo-hero-tone", request);
    element.addEventListener("focusin", show);
    show();
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      window.removeEventListener("dalo-hero-tone", request);
      element.removeEventListener("focusin", show);
      root.style.removeProperty("--header-offset");
      show();
    };
  }, [pathname]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header ref={header} className="site-header" data-tone="light">
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/#work" aria-label={labels.work}>
            <RollingLabel text={labels.work} />
            <sup aria-hidden="true">{count}</sup>
          </Link>
          <Link href="/about/">
            <RollingLabel text={labels.about} />
          </Link>
        </nav>
        <Link href="/" className="brand" aria-label={brand.name + " home"}>
          {brand.name}
          <BrandMark />
        </Link>
        <Link href="/contact/" className="header-enquire">
          {labels.contact} <Icon />
        </Link>
        <button
          className="menu-button icon-button"
          onClick={() => setMenu(true)}
          aria-label="Open navigation"
          aria-expanded={menu}
        >
          <Icon name="menu" />
        </button>
      </header>
      {menu && (
        <Dialog
          onClose={() => setMenu(false)}
          titleId="menu-title"
          className="menu-dialog"
          closeLabel="Close navigation"
        >
          <span id="menu-title" className="eyebrow">
            {brand.name} / Menu
          </span>
          <nav aria-label="Mobile navigation">
            {[
              ["/", "Home"],
              ["/work/", labels.work],
              ["/about/", labels.about],
              ["/#approach", labels.approach],
              ["/journal/", "Journal"],
              ["/contact/", labels.contact],
            ].map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setMenu(false)}>
                <RollingLabel text={label} />
                <Icon />
              </Link>
            ))}
          </nav>
          <p>
            Architecture, interiors and design
            <br />
            by Darlington.
          </p>
          {instagram && (
            <a
              className="menu-social"
              href={instagram.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {instagram.handle} <Icon />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </Dialog>
      )}
    </>
  );
}
