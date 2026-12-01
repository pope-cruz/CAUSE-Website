import Link from "next/link";
import campuses from "@/content/campuses.json";
import mentors from "@/content/mentors.json";
import { hero } from "@/content/site";
import { CampusBackdrop, type CampusPhoto } from "../CampusBackdrop";

const faces = mentors.filter((m) => m.photo && m.words).slice(0, 6);
const schools = new Set(mentors.map((m) => m.school).filter(Boolean)).size;
// Campuses of the mentors shown, in order; the first is the opening photograph.
const photos: CampusPhoto[] = faces.flatMap((m) => {
  const c = campuses.find((x) => x.school === m.school);
  return c?.photo?.wide ? [{ id: c.id, school: c.school, artist: c.photo.artist, license: c.photo.license, url: c.photo.url }] : [];
}).filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i);

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-heading" className="page relative">
      <div className="grid gap-x-24 gap-y-12 pt-12 lg:grid-cols-2 lg:pt-16">
        <div>
          <h1 id="hero-heading" className="text-5xl font-semibold leading-none tracking-tight text-balance sm:text-6xl">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-[28em] text-xl text-pretty">{hero.subtitle}</p>
          <p className="mt-10 max-w-[24em] font-serif text-2xl leading-snug">
            “{hero.belief}”
            <span className="mt-2 block font-sans text-base text-muted">The founding belief of CAUSE Philippines</span>
          </p>
          <p className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            <Link href="/mentors" className="more">
              Find a mentor
            </Link>
            <Link href="/#get-involved" className="more">
              Get involved
            </Link>
          </p>
        </div>

        <figure>
          <ul className="grid grid-cols-3 gap-x-4 gap-y-5">
            {faces.map((m) => (
              <li key={m.id}>
                <Link href={`/mentors#${m.id}`} className="group block" data-campus={photos.find((p) => p.school === m.school)?.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/mentors/${m.id}.jpg`} alt="" className="aspect-[4/5] w-full object-cover" />
                  <span className="mt-2 block text-sm font-semibold leading-snug group-hover:underline">{m.name}</span>
                  <span className="block text-sm leading-snug text-muted">{m.school}</span>
                </Link>
              </li>
            ))}
          </ul>
          <figcaption className="mt-6 text-muted">
            {mentors.length} mentors at {schools} universities are guiding this year&apos;s applicants.{" "}
            <Link href="/mentors" className="font-semibold text-ink underline">
              Meet them
            </Link>
          </figcaption>
        </figure>
      </div>
      {photos.length ? <CampusBackdrop photos={photos} /> : null}
    </section>
  );
}
