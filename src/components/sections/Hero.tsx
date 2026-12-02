import Link from "next/link";
import { Print } from "@/app/mentors/Print";
import { Badge, school } from "@/app/mentors/schools";
import campuses from "@/content/campuses.json";
import mentors from "@/content/mentors.json";
import { hero } from "@/content/site";

const lead = mentors.find((m) => m.id === hero.mentor)!;
const campus = campuses.find((c) => c.school === lead.school)!;
const photo = campus.photo!;
const schools = new Set(mentors.map((m) => m.school).filter(Boolean)).size;

/** The opening of the board: the promise on a placard, and one mentor pinned beside it with a snapshot of her campus. */
export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-heading" className="page">
      <div className="opening">
        <div className="promise">
          <div className="placard">
            <h1 id="hero-heading">{hero.title}</h1>
            <p className="lede">
              CAUSE mentors are {mentors.length} Filipino students and graduates at {schools} universities. Find one at a school you
              are curious about and message them directly.
            </p>
            <Badge name="CAUSE" />
          </div>
          <p className="go">
            <Link href="/mentors#find" className="seek">
              Find a mentor
            </Link>
            <Link href="/#get-involved" className="roam">
              Get involved
            </Link>
          </p>
        </div>

        <div className="lead">
          <figure className="snapshot paper" data-hold="tape">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/campuses/${campus.id}.jpg`} alt={`${campus.school} campus`} fetchPriority="high" />
            <figcaption>{school(campus.school).short}</figcaption>
          </figure>
          <Print m={lead} large lead to={`/mentors#${lead.id}`} />
          <p className="note paper" data-hold="tape">
            {lead.majors.join(" and ")}. From {hero.from}.
          </p>
        </div>
      </div>
      <p className="credit mt-6 text-right">
        {campus.school}. Photo: <a href={photo.url}>{photo.artist}</a>, {photo.license}
      </p>
    </section>
  );
}
