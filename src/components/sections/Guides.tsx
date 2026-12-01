import { statSync } from "node:fs";
import { join } from "node:path";
import { guides } from "@/content/site";
import { Section } from "../Section";

function size(file: string) {
  const kb = statSync(join(process.cwd(), "public/guides", file)).size / 1024;
  return kb < 1000 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

export function Guides() {
  return (
    <Section
      id="guides"
      title="Guides from past workshops."
      intro={
        <p className="text-muted">
          Slides and guides from CAUSE workshops and webinars, free to download. Each is dated, so check details such as costs
          against current sources.
        </p>
      }
    >
      <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => (
          <li key={g.file} className="flex flex-col border-t border-line pt-5">
            <h3 className="text-xl font-semibold">{g.title}</h3>
            <p className="mt-1 font-serif italic text-muted">
              {g.from}, {g.length}
            </p>
            <p className="mt-3 mb-5 text-pretty">{g.summary}</p>
            <a href={`/guides/${g.file}`} className="more mt-auto self-start">
              Download PDF ({size(g.file)})
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
