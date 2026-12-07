import Link from "next/link";
import { Print } from "@/app/mentors/Print";
import { Badge, school } from "@/app/mentors/schools";
import { hero } from "@/content/site";
import { getMentors, heroLead } from "@/lib/mentors";

/** The opening of the board: the promise on a placard, and one mentor pinned beside it with a snapshot of her campus. */
export async function Hero() {
  const mentors = await getMentors();
  const { mentor: lead, campus, photo, from } = heroLead(mentors);
  const schools = new Set(mentors.map((m) => m.school).filter(Boolean)).size;
  const note = [lead.majors.join(" and "), from && `From ${from}`].filter(Boolean);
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
          {note.length ? (
            <p className="note paper" data-hold="tape">
              {note.join(". ")}.
            </p>
          ) : null}
        </div>
      </div>
      <p className="credit mt-6 text-right">
        {campus.school}. Photo: <a href={photo.url}>{photo.artist}</a>, {photo.license}
      </p>
    </section>
  );
}
