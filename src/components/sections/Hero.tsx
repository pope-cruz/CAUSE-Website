import Link from "next/link";
import campuses from "@/content/campuses.json";
import mentors from "@/content/mentors.json";
import { hero, site } from "@/content/site";
import { CampusBackdrop, type CampusPhoto } from "../CampusBackdrop";

const faces = mentors.filter((m) => m.photo && m.words).slice(0, 6);
const schools = new Set(mentors.map((m) => m.school).filter(Boolean)).size;
// Campuses of the mentors shown, in order; the first is the opening photograph.
const photos: CampusPhoto[] = faces.flatMap((m) => {
  const c = campuses.find((x) => x.school === m.school);
  return c?.photo?.wide ? [{ id: c.id, school: c.school, artist: c.photo.artist, license: c.photo.license, url: c.photo.url }] : [];
}).filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i);

const figures = [
  { value: mentors.length, label: "mentors this year" },
  { value: schools, label: "universities" },
  { value: site.founded, label: "founded" },
];

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-heading" className="page relative">
      <div className="grid gap-x-20 gap-y-12 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
        <div className="flex flex-col">
          <h1 id="hero-heading" className="text-6xl font-semibold leading-[0.95] tracking-tight text-balance sm:text-7xl xl:text-8xl">
            {hero.title}
          </h1>
          <p className="mt-8 max-w-[26em] text-xl text-pretty sm:text-2xl">{hero.subtitle}</p>
          <p className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-lg">
            <Link href="/mentors" className="more">
              Find a mentor
            </Link>
            <Link href="/#get-involved" className="more">
              Get involved
            </Link>
          </p>
          <dl className="mt-14 grid max-w-[34rem] grid-cols-3 gap-x-6 border-t border-ink/30 pt-6 lg:mt-auto">
            {figures.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1">{f.label}</dt>
                <dd className="font-serif text-4xl leading-none sm:text-6xl">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure>
          <ul className="grid grid-cols-3 gap-x-4 gap-y-5 md:grid-cols-6 lg:grid-cols-3">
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
          <figcaption className="mt-6">
            <Link href="/mentors" className="more">
              Meet all {mentors.length} mentors
            </Link>
          </figcaption>
        </figure>
      </div>
      {photos.length ? <CampusBackdrop photos={photos} /> : null}
    </section>
  );
}
