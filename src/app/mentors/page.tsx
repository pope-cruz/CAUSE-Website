import { geoGraticule10, geoPath } from "d3-geo";
import type { Metadata } from "next";
import campuses from "@/content/campuses.json";
import mentors from "@/content/mentors.json";
import { Directory } from "./Directory";
import { HOME, LIGHT, SHADE, land, orthographic } from "./earth";
import "./directory.css";

export const metadata: Metadata = {
  title: "Mentor Directory",
  description: "Mentors for the 2026-2027 CAUSE Philippines application cycle: where they study, what they can help with, and how to reach them.",
};

const PROGRAM_EMAIL = "causeph@gmail.com";
// The mentor at the top of the page; scripts/build_directory_site.py exports a larger portrait for them.
const LEAD = "alyza-mari-mendoza";
// Campuses the scrolling tour stops at; each needs a wide photo in campuses.json.
const TOUR = ["Harvard University", "Massachusetts Institute of Technology", "Columbia University"];

type Mentor = (typeof mentors)[number];
type Campus = (typeof campuses)[number];

const sections = [
  { heading: "Regular Mentors", about: "Each is paired with one or more CAUSE mentees for the application cycle.", people: mentors.filter((m) => m.regular) },
  { heading: "General Mentors", about: "Available to all CAUSE mentees for questions and advice.", people: mentors.filter((m) => !m.regular) },
];

const counts = new Map<string, number>();
for (const m of mentors) if (m.school) counts.set(m.school, (counts.get(m.school) ?? 0) + 1);
const plural = (n: number) => `${n} mentor${n === 1 ? "" : "s"}`;

/** The opening globe, drawn once at build time so it shows before any script runs. */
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
      </defs>
      <circle r="500" fill="url(#ocean)" />
      <path d={path(geoGraticule10()) ?? ""} fill="none" stroke={SHADE.grid} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <path d={path(land) ?? ""} fill="url(#land)" stroke={SHADE.coast} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function CampusPanel({ c }: { c: Campus }) {
  const people = mentors.filter((m) => m.school === c.school);
  return (
    <section className="campus" data-id={c.id} hidden aria-labelledby={`at-${c.id}`}>
      {c.photo ? (
        <figure className="shot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/campuses/${c.id}.jpg`} alt={`${c.school} campus`} loading="lazy" decoding="async" />
          <figcaption>
            <Credit c={c} />
          </figcaption>
        </figure>
      ) : null}
      <h2 id={`at-${c.id}`}>{c.school}</h2>
      <p className="tally">{plural(people.length)}</p>
      <ul>
        {people.map((m) => (
          <li key={m.id} data-id={m.id}>
            <a href={`#${m.id}`} data-open>
              <span className="thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.photo ? <img src={`/mentors/${m.id}.jpg`} alt="" loading="lazy" /> : null}
              </span>
              <span className="name">{m.name}</span>
              <span className="meta">{[m.class && `Class of ${m.class}`, m.majors.join(", ")].filter(Boolean).join(", ")}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Credit({ c }: { c: Campus }) {
  return c.photo ? (
    <>
      Photo: <a href={c.photo.url}>{c.photo.artist}</a>, {c.photo.license}
    </>
  ) : null;
}

/** A pinned stretch of the page where each step of scrolling brings up another campus and its mentors. */
function Tour() {
  const stops = TOUR.map((s) => campuses.find((c) => c.school === s)!).filter((c) => c.photo?.wide);
  return (
    <section className="tour" aria-labelledby="tour-h">
      <h2 id="tour-h" className="sr-only">
        Where CAUSE mentors study
      </h2>
      <div className="pin">
        {stops.map((c, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c.id} className={i ? undefined : "on"} src={`/campuses/${c.id}-wide.jpg`} alt="" loading="lazy" decoding="async" />
        ))}
        {stops.map((c, i) => {
          const people = mentors.filter((m) => m.school === c.school);
          const faces = people.filter((m) => m.photo).slice(0, 3);
          return (
            <div key={c.id} className={i ? "stop" : "stop on"}>
              <div className="mid">
                <p className="kick">CAUSE mentors studying at</p>
                <h3>{c.school}</h3>
                <p className="sum">
                  {faces.length ? plural(people.length) : people.map((m) => m.name).join(people.length > 2 ? ", " : " and ")}
                </p>
                <button type="button" className="more" data-campus={c.id}>
                  Show on the globe
                </button>
              </div>
              <div className="faces">
                {faces.map((m) => (
                  <a key={m.id} className="face" href={`#${m.id}`} data-open>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/mentors/${m.id}.jpg`} alt="" loading="lazy" />
                    <span className="name">{m.name}</span>
                    <span className="meta">{[m.class && `Class of ${m.class}`, m.majors.join(", ")].filter(Boolean).join(", ")}</span>
                  </a>
                ))}
              </div>
              <p className="credit">
                <Credit c={c} />
              </p>
            </div>
          );
        })}
      </div>
      <div className="steps" aria-hidden="true">
        {stops.map((c) => (
          <div key={c.id} />
        ))}
      </div>
    </section>
  );
}

function Entry({ m }: { m: Mentor }) {
  const facts: [string, React.ReactNode][] = [
    ["Mentor type", m.roles],
    ["Mentors on", m.expertise.join(", ")],
    ["Also admitted to", m.admitted.join(", ")],
    ["Email", m.email && <a href={`mailto:${m.email}`}>{m.email}</a>],
    ["Facebook", m.facebook && <a href={m.facebook} rel="noopener">Facebook profile</a>],
  ];
  const campus = campuses.find((c) => c.school === m.school);
  return (
    <details className="mentor" id={m.id} data-search={`${m.search} ${m.class}`} data-help={m.expertise.join("|")} data-school={m.school}>
      <summary>
        {m.photo ? (
          <span className="frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="photo" src={`/mentors/${m.id}.jpg`} alt="" loading="lazy" />
          </span>
        ) : null}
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
            <span className="opened">Full profile</span>
            <span className="shut">Close profile</span>
          </span>
        </span>
      </summary>
      {campus?.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="campus" src={`/campuses/${campus.id}${campus.photo.wide ? "-wide" : ""}.jpg`} alt="" loading="lazy" decoding="async" />
      ) : null}
      <button type="button" className="x" aria-label={`Close ${m.name}'s profile`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
      <div className="profile">
        {m.intro.map((p) => (
          <p className="intro" key={p.slice(0, 40)}>
            {p}
          </p>
        ))}
        <dl>
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => [<dt key={`${k}t`}>{k}</dt>, <dd key={`${k}d`}>{v}</dd>])}
        </dl>
        <p className="next">
          {m.regular
            ? "Regular Mentors are paired with students accepted into the CAUSE mentorship program."
            : "General Mentors support all students in the CAUSE mentorship program."}{" "}
          Questions about the program go to{" "}
          <a href={`mailto:${PROGRAM_EMAIL}?subject=${encodeURIComponent(`Mentor directory: ${m.name}`)}`}>{PROGRAM_EMAIL}</a>.
        </p>
        {campus?.photo ? (
          <p className="credit">
            {campus.school}. Photo: <a href={campus.photo.url}>{campus.photo.artist}</a>, {campus.photo.license}
          </p>
        ) : null}
      </div>
    </details>
  );
}

export default function MentorsPage() {
  const lead = mentors.find((m) => m.id === LEAD)!;
  const home = campuses.find((c) => c.school === lead.school)!;
  return (
    <div className="directory page">
      <header className="mast">
        <div className="backdrop" data-id={home.id} aria-hidden="true">
          {home.photo?.wide ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="in" src={`/campuses/${home.id}-wide.jpg`} alt="" decoding="async" />
          ) : null}
        </div>
        <p className="credit" id="credit">
          {home.photo?.wide ? (
            <>
              {home.school}. <Credit c={home} />
            </>
          ) : null}
        </p>
        <div className="intro">
          <h1>Mentor Directory</h1>
          <p className="purpose">
            Filipino students and graduates from {counts.size} universities, mentoring this year&rsquo;s CAUSE applicants.
          </p>
          <p className="ed">Academic Year 2026-2027</p>
          <div className="find">
            <div>
              <label htmlFor="q">Search names, fields, or what you need help with</label>
              <input id="q" type="search" autoComplete="off" placeholder="Try engineering or interview" />
            </div>
            <div>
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
            <a className="linkish" id="skip" href="#list">
              Skip to the list
            </a>
          </p>
          <p className="best" id="best" aria-live="polite" hidden>
            Best match:{" "}
            <button type="button" className="linkish" data-campus="">
              {home.school}
            </button>
            <span />
          </p>
          <button type="button" className="linkish browse" data-campus="">
            Browse universities on the globe
          </button>
        </div>

        <div className="world">
          <div className="stage">
            <div className="sky">
              <Earth />
              <canvas aria-hidden="true" hidden />
            </div>
            <figure className="lead">
              <a className="frame" href={`#${lead.id}`} data-open aria-label={`${lead.name}, full profile`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/mentors/${lead.id}-large.jpg`} alt="" fetchPriority="high" />
              </a>
              <figcaption>
                <span className="name">{lead.name}</span>
                <span className="where">
                  {lead.school}, Class of {lead.class}
                </span>
                <span className="acts">
                  <a className="more" href={`#${lead.id}`} data-open>
                    Full profile
                  </a>
                  <button type="button" className="more" data-campus={home.id}>
                    Show {lead.school} on the globe
                  </button>
                </span>
              </figcaption>
            </figure>
            <p className="zoom">
              <button type="button" data-zoom="2" aria-label="Zoom in">
                +
              </button>
              <button type="button" data-zoom="0.5" aria-label="Zoom out">
                −
              </button>
            </p>
          </div>
          <div className="panel" aria-live="polite">
            <button type="button" className="linkish close">
              Close the globe
            </button>
            <section className="campus" data-id="" hidden>
              <h2>Universities</h2>
              <p className="tally">Choose a university on the globe or from the list to see its mentors.</p>
            </section>
            {campuses.map((c) => (
              <CampusPanel key={c.id} c={c} />
            ))}
          </div>
          <div className="atlas">
            <h2>
              Universities<span>{campuses.length}</span>
            </h2>
            <ul>
              {campuses.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    data-campus={c.id}
                    data-school={c.school}
                    data-at={`${c.lon},${c.lat}`}
                    data-wide={c.photo?.wide ? "" : undefined}
                  >
                    {c.school}
                    <span className="n">{counts.get(c.school)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      <Tour />

      {sections.map((s, i) => (
        <section key={s.heading} className="group" id={i ? undefined : "list"}>
          <h2>
            {s.heading}
            <span>{s.people.length}</span>
          </h2>
          <p className="about">{s.about}</p>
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
        Compiled by CAUSE Philippines from mentor applications and past directories. Campus photographs are from Wikimedia
        Commons, credited where they appear. Questions about the mentorship program go to{" "}
        <a href={`mailto:${PROGRAM_EMAIL}`}>{PROGRAM_EMAIL}</a>.
      </p>
      <Directory />
    </div>
  );
}
