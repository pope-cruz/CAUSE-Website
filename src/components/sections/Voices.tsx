import Link from "next/link";
import { scatter } from "@/app/mentors/scatter";
import mentors from "@/content/mentors.json";
import { quotedMentors } from "@/content/site";
import { Section } from "../Section";

const voices = quotedMentors.map((id) => mentors.find((m) => m.id === id)!);
const names = voices.map((m) => m.name.split(" ")[0]);

/** Each mentor's own words written on a postcard, their print taped to its corner. */
export function Voices() {
  return (
    <Section id="voices" tilt="-1deg" title={`${names.slice(0, -1).join(", ")}, and ${names.at(-1)}, in their own words.`}>
      <ul className="grid items-start gap-x-10 gap-y-16 lg:grid-cols-3">
        {voices.map((m) => (
          <li key={m.id}>
            <figure className="voice paper" style={{ "--tilt": scatter(m.id).between(-1.4, 1.4, "deg"), "--pin-x": "72%" } as React.CSSProperties}>
              <blockquote>“{m.words}”</blockquote>
              <figcaption>
                <Link href={`/mentors#${m.id}`} className="group flex items-center gap-4 no-underline">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/mentors/${m.id}.jpg`} alt="" loading="lazy" />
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
