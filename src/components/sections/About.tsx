import { about } from "@/content/site";
import { ReachMap } from "../ReachMap";
import { Section } from "../Section";

export function About() {
  return (
    <Section
      id="about"
      surface
      title={about.belief}
      intro={
        <>
          <div className="space-y-5 font-serif text-xl leading-relaxed">
            {about.history.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-5 text-muted">{about.reach}</p>
        </>
      }
    >
      <ReachMap />
    </Section>
  );
}
