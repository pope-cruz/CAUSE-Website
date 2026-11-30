import { about } from "@/content/site";
import { Section } from "../Section";

export function About() {
  return (
    <Section id="about" title={about.belief}>
      <div className="max-w-[34em] space-y-5 font-serif text-xl leading-relaxed text-pretty">
        {about.history.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>
      <p className="mt-6 max-w-[34em] text-muted text-pretty">{about.reach}</p>
    </Section>
  );
}
