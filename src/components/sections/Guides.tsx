import { statSync } from "node:fs";
import { join } from "node:path";
import { scatter } from "@/app/mentors/scatter";
import { guides } from "@/content/site";
import { Section } from "../Section";

function size(file: string) {
  const kb = statSync(join(process.cwd(), "public/guides", file)).size / 1024;
  return kb < 1000 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

/** Each guide as a handout taped up on the board. */
export function Guides() {
  return (
    <Section
      id="guides"
      tilt="-1.6deg"
      title="Guides from past workshops."
      intro={
        <p>
          Slides and guides from CAUSE workshops and webinars, free to download. Each is dated, so check details such as costs
          against current sources.
        </p>
      }
    >
      <ul className="grid items-start gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => {
          const { between } = scatter(g.file);
          return (
            <li key={g.file} className="handout paper flex flex-col" data-hold="tape" style={{ "--tilt": between(-1.5, 1.5, "deg"), "--pin-x": between(30, 70, "%") } as React.CSSProperties}>
              <h3 className="text-xl font-bold text-ink">{g.title}</h3>
              <p className="mt-1 font-serif italic text-muted">
                {g.from}, {g.length}
              </p>
              <p className="mt-3 mb-5 text-pretty">{g.summary}</p>
              <a href={`/guides/${g.file}`} className="more mt-auto self-start text-ink">
                Download PDF ({size(g.file)})
              </a>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
