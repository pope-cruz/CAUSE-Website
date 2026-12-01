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
      title="Guides"
      intro="Slides and guides from past CAUSE workshops and webinars, free to download. Each is dated, so check details such as costs against current sources."
    >
      <ul>
        {guides.map((g) => (
          <li key={g.file} className="border-t border-line py-6 first:border-t-0 first:pt-0">
            <h3 className="text-xl font-semibold">{g.title}</h3>
            <p className="mt-1 font-serif italic text-muted">
              {g.from}, {g.length}
            </p>
            <p className="mt-2 max-w-[34em] text-pretty">{g.summary}</p>
            <a href={`/guides/${g.file}`} className="more mt-3">
              Download PDF ({size(g.file)})
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
