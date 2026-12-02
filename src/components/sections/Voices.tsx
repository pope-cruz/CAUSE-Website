import Link from "next/link";
import mentors from "@/content/mentors.json";
import { quotedMentors } from "@/content/site";
import { Section } from "../Section";

const voices = quotedMentors.map((id) => mentors.find((m) => m.id === id)!);
const names = voices.map((m) => m.name.split(" ")[0]);

export function Voices() {
  return (
    <Section id="voices" surface title={`${names.slice(0, -1).join(", ")}, and ${names.at(-1)}, in their own words.`}>
      <ul className="grid gap-x-12 gap-y-14 lg:grid-cols-3">
        {voices.map((m) => (
          <li key={m.id}>
            <figure className="flex h-full flex-col">
              <blockquote className="font-serif text-2xl leading-snug text-pretty">“{m.words}”</blockquote>
              <figcaption className="mt-auto pt-8">
                <Link href={`/mentors#${m.id}`} className="group flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/mentors/${m.id}.jpg`} alt="" loading="lazy" className="aspect-[4/5] w-[4.5rem] -rotate-2 border-[5px] border-(--paper) object-cover shadow-[0_8px_16px_-8px_rgba(0,0,0,0.7)]" />
                  <span>
                    <span className="block font-semibold group-hover:underline">{m.name}</span>
                    <span className="block text-muted">{m.school}</span>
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
