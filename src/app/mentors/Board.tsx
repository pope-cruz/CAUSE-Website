import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import campuses from "@/content/campuses.json";
import { pick, standIns, type Mentor } from "@/lib/mentors";
import { land } from "./earth";
import { Print } from "./Print";
import { scatter } from "./scatter";
import { Badge, Pennant, school } from "./schools";
import { Sequence } from "./Sequence";

// The prints in the box, front first; scripts/build_directory_site.py exports a -large portrait for each.
// A mentor who has made their profile private, or moved to a campus not on the map, is left out.
const PRINTS = ["carl-audric-guia", "matt-angelo-sareno", "aryenne-ysabelle-rodrigo", "miguel-concha"];
// Pennants on the cork, each from a university where CAUSE mentors study.
const PENNANTS = ["Harvard University", "Yale University", "Princeton University", "Stanford University"];

// A Pacific map from the Philippines to New England, drawn once at build time.
const [W, H] = [600, 400];
const projection = geoNaturalEarth1()
  .rotate([-170, 0])
  .fitExtent([[0, 0], [W, H]], { type: "MultiPoint", coordinates: [[88, -8], [-62, -8], [88, 50], [-62, 50]] })
  .clipExtent([[0, 0], [W, H]]);
const path = geoPath(projection).digits(1);

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function Board({ mentors, universities }: { mentors: Mentor[]; universities: number }) {
  const pennants = PENNANTS.filter((s) => mentors.some((m) => m.school === s));
  const onMap = (m: Mentor) => campuses.some((c) => c.school === m.school);
  const chosen = pick(mentors, PRINTS).filter((m) => m.photo && onMap(m));
  const withPortrait = standIns(mentors, onMap);
  // The print component can show initials when no listed mentor has a portrait.
  const prints = (chosen.length ? chosen : withPortrait.length ? withPortrait : mentors.filter(onMap)).slice(0, PRINTS.length);
  const first = prints[0];
  const places = [...new Set(prints.map((m) => m.school))].map((school) => {
    const c = campuses.find((x) => x.school === school)!;
    const [x, y] = projection([c.lon, c.lat])!;
    return { ...c, x: (x / W) * 100, y: (y / H) * 100 };
  });
  const campus = (school: string) => places.find((p) => p.school === school)!.id;
  return (
    <section className="board" aria-labelledby="board-h">
      <div className="stage">
        <div className="corner">
          <div className="placard">
            <p className="org">CAUSE Philippines</p>
            <h1 id="board-h">Mentor directory</h1>
            <p className="lede">
              Filipino students and graduates at {universities} universities, mentoring this year&rsquo;s CAUSE applicants.
              <span className="year"> Academic Year 2026-2027.</span>
            </p>
            <Badge name="CAUSE" />
          </div>
          <p className="go">
            <a className="seek" href="#find">
              Find a mentor
            </a>
            {first && (
              <button type="button" className="roam" data-campus={campus(first.school)}>
                Explore campuses
              </button>
            )}
          </p>
        </div>

        {places.map((p) =>
          p.photo ? (
            <figure key={p.id} className={p.school === first?.school ? "snap on" : "snap"} data-school={p.school} aria-hidden="true" style={{ "--turn": scatter(p.id).between(-6, 3, "deg") } as React.CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/campuses/${p.id}.jpg`} alt="" loading="lazy" decoding="async" />
              <figcaption>{school(p.school).short}</figcaption>
            </figure>
          ) : null,
        )}
        <div className="pennants">
          {pennants.map((name) => (
            <Pennant key={name} name={name} />
          ))}
        </div>
        <div className="map">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <path className="grid" d={path(geoGraticule10()) ?? ""} />
            <path className="land" d={path(land) ?? ""} />
          </svg>
          {places.map((p) => (
            <span key={p.id} className="pin" data-school={p.school} data-side={p.x > 60 ? "left" : undefined} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
              <i className="mark" />
              <i className="head" />
              <button type="button" className="tag" data-campus={p.id}>
                {p.school}
              </button>
            </span>
          ))}
        </div>
        <i className="brass" />

        <i className="wall back" />
        <i className="wall inside" />
        {prints.map((m, i) => (
          <Print key={m.id} m={m} large lead={!i} data-school={m.school} data-campus={campus(m.school)} inert={i > 0} />
        ))}
        <i className="wall side" />
        <i className="wall front" />
        {places.map((p) => (
          <button key={p.id} type="button" className="label" data-school={p.school} data-campus={p.id}>
            <i />
            {p.school}
          </button>
        ))}
        <svg className="thread" aria-hidden="true">
          <path pathLength="1" />
        </svg>

        <div className="ledge">
          <p className="turn" hidden={!first}>
            <button type="button" aria-label="Previous mentor" disabled>
              <Chevron d="M15 5l-7 7 7 7" />
            </button>
            <span className="count" aria-live="polite">
              {first ? 1 : 0} of {prints.length}
            </span>
            <button type="button" aria-label="Next mentor" disabled={prints.length < 2}>
              <Chevron d="M9 5l7 7-7 7" />
            </button>
          </p>
          <p className="credit">
            {places.map((p) =>
              p.photo ? (
                <span key={p.id} className={p.school === first?.school ? "on" : undefined} data-school={p.school}>
                  {p.school}. Photo: <a href={p.photo.url}>{p.photo.artist}</a>, {p.photo.license}
                </span>
              ) : null,
            )}
          </p>
        </div>
      </div>
      {first && <Sequence />}
    </section>
  );
}
