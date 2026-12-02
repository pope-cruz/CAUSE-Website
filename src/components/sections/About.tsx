import { about } from "@/content/site";
import { ReachMap } from "../ReachMap";
import { Section } from "../Section";

export function About() {
  return (
    <Section
      id="about"
      title={about.title}
      beside={
        <div className="letter paper" style={{ "--tilt": "0.8deg", "--pin-x": "12%" } as React.CSSProperties}>
          {about.history.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
          <p className="text-muted">{about.reach}</p>
        </div>
      }
    >
      <ReachMap />
    </Section>
  );
}
