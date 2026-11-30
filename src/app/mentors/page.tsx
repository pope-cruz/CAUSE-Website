import type { Metadata } from "next";
import mentors from "@/content/mentors.json";
import { Directory } from "./Directory";
import "./directory.css";

export const metadata: Metadata = {
  title: "Mentor Directory",
  description: "Mentors for the 2026-2027 CAUSE Philippines application cycle: where they study, what they can help with, and how to reach them.",
};

const PROGRAM_EMAIL = "causeph@gmail.com";

type Mentor = (typeof mentors)[number];

const sections = [
  { heading: "Regular Mentors", about: "Each is paired with one or more CAUSE mentees for the application cycle.", people: mentors.filter((m) => m.regular) },
  { heading: "General Mentors", about: "Available to all CAUSE mentees for questions and advice.", people: mentors.filter((m) => !m.regular) },
];

const counts = new Map<string, number>();
for (const m of mentors) if (m.school) counts.set(m.school, (counts.get(m.school) ?? 0) + 1);

function Entry({ m }: { m: Mentor }) {
  const facts: [string, React.ReactNode][] = [
    ["Mentor type", m.roles],
    ["Mentors on", m.expertise.join(", ")],
    ["Also admitted to", m.admitted.join(", ")],
    ["Email", m.email && <a href={`mailto:${m.email}`}>{m.email}</a>],
    ["Facebook", m.facebook && <a href={m.facebook} rel="noopener">Facebook profile</a>],
  ];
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
      <div className="profile">
        {m.intro.length ? <p className="source">In their own words, written for an earlier CAUSE directory</p> : null}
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
      </div>
    </details>
  );
}

export default function MentorsPage() {
  return (
    <div className="directory page">
      <header className="mast">
        <div>
          <h1>Mentor Directory</h1>
          <p className="ed">Academic Year 2026-2027</p>
        </div>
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
                <option key={s} value={s} label={`${n} mentor${n > 1 ? "s" : ""}`} />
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
      </header>

      {sections.map((s) => (
        <section key={s.heading}>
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
        Compiled by CAUSE Philippines from mentor applications and past directories. Questions about the mentorship
        program go to <a href={`mailto:${PROGRAM_EMAIL}`}>{PROGRAM_EMAIL}</a>.
      </p>
      <Directory />
    </div>
  );
}
