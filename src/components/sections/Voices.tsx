import Link from "next/link";
import { scatter } from "@/app/mentors/scatter";
import { quotedMentors } from "@/content/site";
import { getMentors, pick } from "@/lib/mentors";
import { Section } from "../Section";

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")}${names.length > 2 ? "," : ""} and ${names.at(-1)}`);

/** Each mentor's own words written on a postcard, their print taped to its corner. */
export async function Voices() {
  // A mentor who has made their profile private, or cleared their quote, drops out.
  const voices = pick(await getMentors(), quotedMentors).filter((m) => m.words);
  if (!voices.length) return null;
  const names = voices.map((m) => m.name.split(" ")[0]);
  return (
    <Section id="voices" tilt="-1deg" title={`${list(names)}, in their own words.`}>
      <ul className="grid items-start gap-x-10 gap-y-16 lg:grid-cols-3">
        {voices.map((m) => (
          <li key={m.id}>
            <figure className="voice paper" style={{ "--tilt": scatter(m.id).between(-1.4, 1.4, "deg"), "--pin-x": "72%" } as React.CSSProperties}>
              <blockquote>“{m.words}”</blockquote>
              <figcaption>
                <Link href={`/mentors#${m.id}`} className="group flex items-center gap-4 no-underline">
                  {m.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.photo} alt="" loading="lazy" />
                  ) : null}
                  <span>
                    <span className="who group-hover:underline">{m.name}</span>
                    <span className="id">{m.school}</span>
                  </span>
                </Link>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
