import Link from "next/link";
import { Print } from "@/app/mentors/Print";
import campuses from "@/content/campuses.json";
import mentors from "@/content/mentors.json";
import { hero } from "@/content/site";

const lead = mentors.find((m) => m.id === hero.mentor)!;
const campus = campuses.find((c) => c.school === lead.school)!;
const photo = campus.photo!;
const schools = new Set(mentors.map((m) => m.school).filter(Boolean)).size;

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-heading" className="page relative">
      <div className="grid gap-x-16 gap-y-10 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-center lg:pt-12 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <h1 id="hero-heading" className="max-w-[12em] text-[2.6rem] font-bold leading-[0.98] tracking-tight text-balance sm:text-6xl xl:text-7xl">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-[30em] text-lg text-pretty sm:text-xl">
            CAUSE mentors are {mentors.length} Filipino students and graduates at {schools} universities. Find one at a school you are
            curious about and message them directly.
          </p>
          <p className="mt-9 flex flex-wrap items-center gap-x-9 gap-y-5">
            <Link href="/mentors#find" className="seek">
              Find a mentor
            </Link>
            <Link href="/#get-involved" className="more text-lg">
              Get involved
            </Link>
          </p>
        </div>

        <figure className="lead">
          <Print m={lead} large lead to={`/mentors#${lead.id}`} />
          <figcaption className="mt-5 text-muted">
            {lead.majors.join(" and ")}. From {hero.from}.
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
