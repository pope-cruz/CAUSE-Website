import { statSync } from "node:fs";
import { join } from "node:path";
import { scatter } from "@/app/mentors/scatter";
import { guides } from "@/content/site";
import { Section } from "../Section";

function size(file: string) {
  const kb = statSync(join(process.cwd(), "public/guides", file)).size / 1024;
  return kb < 1000 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

/** Each guide as its own pages pinned to the board, with a note taped over the corner. */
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
      <ul className="grid items-start gap-x-12 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => {
          const { between } = scatter(g.file);
          const name = g.file.replace(".pdf", "");
          // Slides are landscape; the one document is a letter-size page.
          const [w, h] = g.length.endsWith("slides") ? [760, 428] : [760, 984];
          return (
            <li key={g.file} className="guide" style={{ "--tilt": between(-2.5, 2.5, "deg"), "--under": between(-4, 4, "deg"), "--note": between(-2, 2, "deg") } as React.CSSProperties}>
              <a href={`/guides/${g.file}`} className="pages" data-shape={h > w ? "tall" : undefined} tabIndex={-1} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/guides/pages/${name}-back.jpg`} alt="" width={w} height={h} loading="lazy" className="paper" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/guides/pages/${name}-front.jpg`} alt="" width={w} height={h} loading="lazy" className="paper" />
              </a>
              <div className="note paper" data-hold="tape">
                <h3 className="text-xl font-bold text-ink">{g.title}</h3>
                <p className="mt-1 text-muted">
                  {g.from}, {g.length}
                </p>
                <p className="mt-3 mb-4 text-pretty">{g.summary}</p>
                <a href={`/guides/${g.file}`} className="more text-ink">
                  Download PDF ({size(g.file)})
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
