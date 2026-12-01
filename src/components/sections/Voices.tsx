import Link from "next/link";
import mentors from "@/content/mentors.json";
import { Section } from "../Section";

// Chosen for what they offer applicants without a head start; the hero shows other mentors.
const voices = ["carl-audric-guia", "matt-angelo-sareno", "jeff-winxin-collado"].map((id) => mentors.find((m) => m.id === id)!);

export function Voices() {
  return (
    <Section id="voices" surface title="Mentors who have been where you are.">
      <ul className="grid gap-x-12 gap-y-14 lg:grid-cols-3">
        {voices.map((m) => (
          <li key={m.id}>
            <figure className="flex h-full flex-col">
              <blockquote className="font-serif text-2xl leading-snug text-pretty">“{m.words}”</blockquote>
              <figcaption className="mt-auto pt-8">
                <Link href={`/mentors#${m.id}`} className="group flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/mentors/${m.id}.jpg`} alt="" loading="lazy" className="aspect-[4/5] w-16 object-cover" />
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
