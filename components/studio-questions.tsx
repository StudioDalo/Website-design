"use client";
import { useSite } from "./site-provider";
import { Media } from "./media";
import { RevealText } from "./editorial-motion";
import type { Media as MediaAsset } from "@/lib/types";

export function StudioQuestions({ image }: { image?: MediaAsset }) {
  const { questions, hero, approach, home, profile } = useSite();
  const entries = questions ?? [
    {
      question: "What is the studio’s approach?",
      answer: profile.introduction,
    },
    ...(approach[0]
      ? [{ question: "How does a project begin?", answer: approach[0].body }]
      : []),
    {
      question: "How can I discuss a project?",
      answer: home.contactDescription,
    },
  ];
  if (!entries.length) return null;
  return (
    <section className="studio-questions" aria-labelledby="questions-heading">
      <h2 id="questions-heading">
        <RevealText text="Common questions" />
      </h2>
      <div className="question-columns">
        {hero.video ? (
          <Media media={hero.video} />
        ) : (
          image && <Media media={image} sizes="(max-width: 639px) 100vw, (max-width: 900px) 40vw, 33vw" />
        )}
        <div className="questions-list">
          {entries.map((entry, index) => (
            <details
              key={entry.question}
              name="studio-questions"
              open={index === 0}
            >
              <summary>{entry.question}</summary>
              <p>{entry.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
