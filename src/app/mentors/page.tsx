import { geoGraticule10, geoPath } from "d3-geo";
import type { Metadata } from "next";
import { Graduate } from "next/font/google";
import Link from "next/link";
import allCampuses from "@/content/campuses.json";
import { getMentors, type Mentor } from "@/lib/mentors";
import { Board } from "./Board";
import { Directory } from "./Directory";
import { HOME, LIGHT, SHADE, land, orthographic } from "./earth";
import { Print, initials } from "./Print";
import { scatter } from "./scatter";
import { Badge, Pennant, crest } from "./schools";
import "./board.css";
import "./directory.css";

export const metadata: Metadata = {
  title: "Mentor Directory",
  description: "Mentors for the 2026-2027 CAUSE Philippines application cycle: where they study, what they can help with, and how to reach them.",
};

const PROGRAM_EMAIL = "causeph@gmail.com";

// The varsity letters on the pennants; the handwriting comes from the layout.
const felt = Graduate({ variable: "--font-felt", subsets: ["latin"], weight: "400" });

type Campus = (typeof allCampuses)[number];

const plural = (n: number) => `${n} mentor${n === 1 ? "" : "s"}`;

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/*
 * How each postcard went up, as if pinned by different hands: its angle and drift, its paper, the pen it was written
 * with, what holds it (a push pin from the mixed tin, two pins, or tape), and whether a school button went on it, and where.
 */
const PAPERS = ["cream", "cream", "cream", "white", "manila", "ruled"];
const INKS = ["#13254f", "#13254f", "#223a96", "#26262c"];
const PINS = ["#f96565", "#f96565", "#f96565", "#719aed", "#305db6", "#fcbddf", "#ece7da"]; // the CAUSE swatch, and a white one
const SPOTS = [["100%", "100%"], ["97%", "3%"], ["3%", "98%"], ["82%", "104%"]];

function postcard(id: string) {
  const { next, pick, between } = scatter(id);
  const [bx, by] = pick(SPOTS);
  const style = {
    "--tilt": `${((next() + next() - 1) * 2.4).toFixed(2)}deg`,
    "--dx": between(-12, 12, "px"),
    "--dy": between(0, 22, "px"),
    "--w": between(90, 100, "%"),
    "--self": pick(["start", "center", "end"]),
    "--pin-x": between(24, 76, "%"),
    "--pin": pick(PINS),
    "--ink": pick(INKS),
    "--lean": between(-1.6, 1, "deg"),
    "--bx": bx,
    "--by": by,
    "--bt": between(-24, 24, "deg"),
  } as React.CSSProperties;
  const pin = next() < 0.3 ? "tape" : next() < 0.25 ? "pair" : "tack";
  return { paper: pick(PAPERS), pin, badge: next() < 0.62, style };
}

/** The globe, drawn once at build time so it shows before any script runs. */
function Earth() {
  const path = geoPath(orthographic(HOME, 500, 0, 0)).digits(1);
  const light = (id: string, [from, to]: readonly [string, string]) => (
    <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={LIGHT.x * 500} cy={LIGHT.y * 500} r={LIGHT.reach * 500}>
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </radialGradient>
  );
  return (
    <svg className="earth" viewBox="-500 -500 1000 1000" aria-hidden="true">
      <defs>
        {light("ocean", SHADE.ocean)}
        {light("land", SHADE.land)}
        <linearGradient id="brass" gradientUnits="userSpaceOnUse" x1="-500" y1="-500" x2="500" y2="500">
          {SHADE.ring.map((c, i) => (
            <stop key={c} offset={i / 2} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <circle r="500" fill="url(#ocean)" />
      <path d={path(geoGraticule10()) ?? ""} fill="none" stroke={SHADE.grid} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <path d={path(land) ?? ""} fill="url(#land)" stroke={SHADE.coast} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <circle r="522" fill="none" stroke="url(#brass)" strokeWidth="20" />
    </svg>
  );
}

/** A campus: its name slip and a small stack of the corkboard's prints. */
function CampusPanel({ c, people }: { c: Campus; people: Mentor[] }) {
  const arms = crest(c.school);
  const { between } = scatter(c.id);
  const style = { "--slip": between(-2.6, 1.4, "deg") } as React.CSSProperties;
  return (
    <section className="campus" data-id={c.id} hidden aria-labelledby={`at-${c.id}`} style={style}>
      <header className="slip">
        <h2 id={`at-${c.id}`}>{c.school}</h2>
        <p className="tally">{plural(people.length)}</p>
      </header>
      <div className="pile">
        {people.map((m) => (
          <Print key={m.id} m={m} />
        ))}
      </div>
      <p className="turn" hidden={people.length < 2}>
        <button type="button" aria-label={`Previous mentor at ${c.school}`}>
          <Chevron d="M15 5l-7 7 7 7" />
        </button>
        <span className="count" aria-live="polite">
          1 of {people.length}
        </span>
        <button type="button" aria-label={`Next mentor at ${c.school}`}>
          <Chevron d="M9 5l7 7-7 7" />
        </button>
      </p>
      {c.photo ? (
        <p className="credit">
          Campus photo: <a href={c.photo.url}>{c.photo.artist}</a>, {c.photo.license}
        </p>
      ) : null}
      {arms ? (
        <p className="credit">
          Crest: <a href={arms.url}>{arms.artist}</a>, {arms.license}
        </p>
      ) : null}
    </section>
  );
}

/**
 * A mentor in the roster. Opened, it becomes the back of the print: the introduction and subjects
 * on the broad side, and university, class, roles, and contact in a narrow column.
 */
function Entry({ m }: { m: Mentor }) {
  const subjects: [string, string][] = [
    ["Studies", m.majors.join(", ")],
    ["Mentors on", m.expertise.join(", ")],
  ];
  const facts: [string, React.ReactNode][] = [
    ["University", m.school],
    ["Class", m.class],
    ["Mentor type", m.roles],
    ["Also admitted to", m.admitted.join(", ")],
    ["Email", m.email && <a href={`mailto:${m.email}`}>{m.email}</a>],
    ["Facebook", m.facebook && <a href={m.facebook} rel="noopener">Facebook profile</a>],
  ];
  const look = postcard(m.id);
  return (
    <details
      className="mentor"
      id={m.id}
      data-search={`${m.search} ${m.class}`}
      data-help={m.expertise.join("|")}
      data-school={m.school}
      data-paper={look.paper}
      data-pin={look.pin}
      style={look.style}
    >
      <summary>
        <span className="frame">
          {m.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="photo" src={m.photo} alt="" loading="lazy" />
          ) : (
            <span className="blank" aria-hidden="true">
              {initials(m.name)}
            </span>
          )}
        </span>
        <span className="text">
          <span className="who">{m.name}</span>
          {m.founder ? <span className="founder">CAUSE Founder</span> : null}
          <span className="id">
            {m.school ? <span className="school">{m.school}</span> : "University not yet listed"}
            {m.class ? `, Class of ${m.class}` : ""}
          </span>
          <span className="field">{m.majors.join(", ")}</span>
          {m.words ? <span className="words">“{m.words}”</span> : null}
          <span className="why" hidden />
          <span className="more">
            <span className="opened">Meet {m.name.split(" ")[0]}</span>
            <span className="shut">Close profile</span>
          </span>
        </span>
        {m.school && look.badge ? <Badge name={m.school} /> : null}
      </summary>
      <button type="button" className="x" aria-label={`Close ${m.name}'s profile`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
      <div className="profile">
        <div className="body">
          {m.intro.map((p) => (
            <p className="intro" key={p.slice(0, 40)}>
              {p}
            </p>
          ))}
          <dl className="subjects">
            {subjects
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
        </div>
        <dl className="side">
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
        <p className="next">
          {m.regular
            ? "Regular Mentors are paired with students accepted into the CAUSE mentorship program."
            : "General Mentors support all students in the CAUSE mentorship program."}{" "}
          Questions about the program go to{" "}
          <a href={`mailto:${PROGRAM_EMAIL}?subject=${encodeURIComponent(`Mentor directory: ${m.name}`)}`}>{PROGRAM_EMAIL}</a>.
        </p>
      </div>
    </details>
  );
}

export default async function MentorsPage() {
  const mentors = await getMentors();
  const sections = [
    { heading: "Regular Mentors", about: "Each is paired with one or more CAUSE mentees for the application cycle.", people: mentors.filter((m) => m.regular) },
    { heading: "General Mentors", about: "Available to all CAUSE mentees for questions and advice.", people: mentors.filter((m) => !m.regular) },
  ].filter((s) => s.people.length);
  const counts = new Map<string, number>();
  for (const m of mentors) if (m.school) counts.set(m.school, (counts.get(m.school) ?? 0) + 1);
  // Only campuses where a public mentor studies.
  const campuses = allCampuses.filter((c) => counts.has(c.school));
  return (
    <div className={`directory page ${felt.variable}`} data-view="list">
      <Board mentors={mentors} universities={counts.size} />
      <header className="mast" id="find">
        <h2>Find a mentor</h2>
        <div className="find">
          <div>
            <label htmlFor="q">Search names, fields, or what you need help with</label>
            <input id="q" type="search" autoComplete="off" placeholder="Try engineering or interview" />
          </div>
          <div className="pick">
            <label htmlFor="school">University</label>
            <input id="school" type="search" list="schools" autoComplete="off" placeholder="All universities" />
            <datalist id="schools">
              {[...counts].sort().map(([s, n]) => (
                <option key={s} value={s} label={plural(n)} />
              ))}
            </datalist>
          </div>
        </div>
        <p className="status">
          <span id="count" aria-live="polite">
            {mentors.length} mentors at {counts.size} universities
          </span>
          <button type="button" className="linkish" id="clear" hidden>
            Clear filters
          </button>
        </p>
        <p className="best" id="best" aria-live="polite" hidden>
          Best match:{" "}
          <button type="button" className="linkish" data-campus="" />
          <span />
        </p>
        <p className="views" role="group" aria-label="Show mentors as">
          <button type="button" data-view="list" aria-pressed="true">
            Mentor list
          </button>
          <button type="button" data-campus="" aria-pressed="false">
            Campus map
          </button>
        </p>
      </header>

      <div className="world" role="region" aria-label="Campus map">
        <div className="stage">
          <div className="sky">
            <Earth />
            <canvas aria-hidden="true" hidden />
          </div>
          <p className="zoom">
            <button type="button" data-zoom="2" aria-label="Zoom in">
              <Chevron d="M12 5v14M5 12h14" />
            </button>
            <button type="button" data-zoom="0.5" aria-label="Zoom out">
              <Chevron d="M5 12h14" />
            </button>
          </p>
          {campuses.map((c) => {
            const { between } = scatter(`${c.id} flag`);
            return (
              <span key={c.id} className="flag" data-id={c.id} hidden style={{ "--flag": between(-7, 4, "deg"), "--flag-x": between(-3, 6, "%") } as React.CSSProperties}>
                <Pennant name={c.school} />
              </span>
            );
          })}
          {/* The chosen campus's snapshot, pinned over the chart's other corner. */}
          {campuses.map((c) =>
            c.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={c.id}
                className="snap"
                data-id={c.id}
                hidden
                src={`/campuses/${c.id}.jpg`}
                alt={`${c.school} campus`}
                loading="lazy"
                decoding="async"
                style={{ "--snap": scatter(c.id).between(2, 8, "deg") } as React.CSSProperties}
              />
            ) : null,
          )}
        </div>
        <div className="stacks" aria-live="polite">
          <section className="campus" data-id="" hidden>
            <p className="tally slip">Choose a university on the globe or in the list to see its mentors.</p>
          </section>
          {campuses.map((c) => (
            <CampusPanel key={c.id} c={c} people={mentors.filter((m) => m.school === c.school)} />
          ))}
        </div>
        <div className="atlas">
          <h2>
            Universities<span>{campuses.length}</span>
          </h2>
          <label htmlFor="where">University</label>
          <input id="where" type="search" autoComplete="off" placeholder="Filter by name" />
          <ul>
            {campuses.map((c) => (
              <li key={c.id}>
                <button type="button" data-campus={c.id} data-school={c.school} data-at={`${c.lon},${c.lat}`} aria-pressed="false">
                  {c.school}
                  <span className="n">{counts.get(c.school)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {sections.map((s, i) => (
        <section key={s.heading} className="group" id={i ? undefined : "list"}>
          <header className="tag sign">
            <h2>
              {s.heading}
              <span>{s.people.length}</span>
            </h2>
            <p className="about">{s.about}</p>
          </header>
          <div className="roster">
            {s.people.map((m) => (
              <Entry key={m.id} m={m} />
            ))}
          </div>
        </section>
      ))}

      <div className="none" id="none" hidden>
        <p id="none-text" />
        <button type="button" className="linkish" id="all-schools">
          Search all universities
        </button>
        <button type="button" className="linkish" id="clear-q">
          Clear the search
        </button>
      </div>
      <p className="note">
        Compiled by CAUSE Philippines from mentor applications and past directories. Mentors keep their own profiles up to
        date: <Link href="/mentors/edit">edit your profile</Link>. Campus photographs and university crests are
        from Wikimedia Commons, credited on each campus page. Questions about the mentorship program go to{" "}
        <a href={`mailto:${PROGRAM_EMAIL}`}>{PROGRAM_EMAIL}</a>.
      </p>
      <Directory />
    </div>
  );
}
