"use client";

import { useEffect, useRef } from "react";
import { useQuietMotion } from "./motion-preference";

/** The server renders readable text. Motion starts only when the text is visible. */
export function RevealText({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const quiet = useQuietMotion();
  useEffect(() => {
    const node = root.current;
    if (!node || quiet) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.classList.add("letters-arriving");
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.classList.remove("letters-arriving");
    };
  }, [quiet, text]);
  let index = 0;
  return (
    <span ref={root} className="reveal-text">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(/(\s+)/).map((word, i) =>
          word.trim() ? (
            <span className="reveal-word" key={i}>
              {Array.from(word).map((char) => (
                <span
                  className="letter"
                  key={index}
                  style={{ animationDelay: `${Math.min(index++, 55) * 24}ms` }}
                >
                  {char}
                </span>
              ))}
            </span>
          ) : (
            word
          ),
        )}
      </span>
    </span>
  );
}

export function PortfolioFigure({
  count,
  label,
  suffix = "",
}: {
  count: number;
  label: string;
  suffix?: string;
}) {
  const number = useRef<HTMLSpanElement>(null);
  const quiet = useQuietMotion();
  useEffect(() => {
    const node = number.current;
    if (!node || quiet) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now: number) {
        if (!node) return;
        const progress = Math.min(1, (now - start) / 800);
        node.textContent = String(Math.round(count * progress)).padStart(
          2,
          "0",
        );
        if (progress < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      node.textContent = String(count).padStart(2, "0");
    };
  }, [count, quiet]);
  return (
    <div className="portfolio-figure" data-arrival>
      <dt>{label}</dt>
      <dd>
        <span className="sr-only">{count}{suffix}</span>
        <span ref={number} aria-hidden="true">
          {String(count).padStart(2, "0")}
        </span>
        {suffix && <span aria-hidden="true">{suffix}</span>}
      </dd>
    </div>
  );
}
