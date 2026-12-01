import Link from "next/link";
import campuses from "@/content/campuses.json";
import mentors from "@/content/mentors.json";
import { hero } from "@/content/site";

const lead = mentors.find((m) => m.id === hero.mentor)!;
const campus = campuses.find((c) => c.school === lead.school)!;
const photo = campus.photo!;
const schools = new Set(mentors.map((m) => m.school).filter(Boolean)).size;
const profile = `/mentors#${lead.id}`;

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-heading" className="page relative">
      <div className="grid gap-x-16 gap-y-12 pt-10 sm:pt-14 lg:grid-cols-[1fr_minmax(0,27rem)] lg:items-end lg:pt-20 xl:grid-cols-[1fr_minmax(0,30rem)]">
        <div className="lg:self-start">
          <h1 id="hero-heading" className="max-w-[11em] text-5xl font-semibold leading-[0.98] tracking-tight text-balance sm:text-7xl xl:text-8xl">
            {hero.title}
          </h1>
          <p className="mt-7 max-w-[30em] text-lg text-pretty sm:text-2xl">
            CAUSE mentors are {mentors.length} Filipino students and graduates at {schools} universities. Find one at a school you are
            curious about and message them directly.
          </p>
          <p className="mt-9 flex flex-wrap items-baseline gap-x-10 gap-y-4">
            <Link href="/mentors" className="more text-2xl sm:text-3xl">
              Browse mentors
            </Link>
            <Link href="/#get-involved" className="more text-lg">
              Get involved
            </Link>
          </p>
        </div>

        <figure className="sm:grid sm:grid-cols-[minmax(0,20rem)_1fr] sm:items-end sm:gap-x-10 lg:block">
          <Link href={profile} tabIndex={-1} aria-hidden="true" className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/mentors/${lead.id}-large.jpg`} alt="" width={760} height={950} fetchPriority="high" className="aspect-[4/5] w-full object-cover" />
          </Link>
          <figcaption className="mt-5 sm:mt-0 lg:mt-5">
            <p className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              <Link href={profile} className="hover:underline">
                {lead.name}
              </Link>
            </p>
            <p className="mt-1 text-lg">
              {lead.school}, Class of {lead.class}
            </p>
            <p className="text-muted">
              {lead.majors.join(" and ")}. From {hero.from}.
            </p>
            <blockquote className="mt-5 font-serif text-xl leading-snug text-pretty">&ldquo;{lead.words}&rdquo;</blockquote>
            <Link href={profile} className="more mt-5">
              Read her profile
            </Link>
          </figcaption>
        </figure>
      </div>

      <div className="backdrop" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="in" src={`/campuses/${campus.id}-wide.jpg`} alt="" fetchPriority="high" />
      </div>
      <p className="credit mt-8 text-right">
        {campus.school}. Photo: <a href={photo.url}>{photo.artist}</a>, {photo.license}
      </p>
    </section>
  );
}
