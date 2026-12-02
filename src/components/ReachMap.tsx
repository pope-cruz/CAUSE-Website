import { geoDistance } from "d3-geo";
import Link from "next/link";
import { HOME, type Place } from "@/app/mentors/earth";
import campuses from "@/content/campuses.json";
import mentors from "@/content/mentors.json";
import { hero } from "@/content/site";
import { DrawIn } from "./DrawIn";
import { frame, projection, viewBox } from "./reach";

const count = new Map<string, number>();
for (const m of mentors) if (m.school) count.set(m.school, (count.get(m.school) ?? 0) + 1);

const places = campuses
  .map((c) => ({ school: c.school, at: [c.lon, c.lat] as Place, mentors: count.get(c.school) ?? 0 }))
  .filter((p) => p.mentors)
  .map((p) => ({ ...p, abroad: geoDistance(HOME, p.at) > 0.12 }))
  .sort((a, b) => geoDistance(HOME, a.at) - geoDistance(HOME, b.at));
const abroad = places.filter((p) => p.abroad).length;
const home = projection(HOME)!;
// A string pinned at both ends runs straight across the paper.
const thread = (at: Place) => `M${home.map(Math.round)}L${projection(at)!.map(Math.round)}`;

// The home page's lead mentor gets the heavier thread to her campus, and her name pinned there.
const lead = mentors.find((m) => m.id === hero.mentor)!;
const leadCampus = campuses.find((c) => c.school === lead.school)!;
const leadAt: Place = [leadCampus.lon, leadCampus.lat];
const [lx, ly] = projection(leadAt)!;
const spot = { left: `${(((lx - frame.x) / frame.w) * 100).toFixed(2)}%`, top: `${(((ly - frame.y) / frame.h) * 100).toFixed(2)}%` };

/** A folded map pinned to the board, with a red thread from home to every campus where a mentor studies. */
export function ReachMap() {
  return (
    <figure className="atlas-map">
      <DrawIn className="reach">
        <Link href="/mentors" aria-label={`Map of the ${places.length} universities where this year's mentors study. Open the mentor directory.`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/world.svg" alt="" width={frame.w} height={frame.h} loading="lazy" className="block h-auto w-full" />
          <svg viewBox={viewBox} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <g fill="none">
              {places.map((p, i) =>
                !p.abroad ? null : (
                  <path key={p.school} className="arc" d={thread(p.at)} pathLength={1} style={{ "--i": i } as React.CSSProperties} />
                ),
              )}
            </g>
            <path className="arc thread" d={thread(leadAt)} pathLength={1} fill="none" style={{ "--i": 20 } as React.CSSProperties} />
            <g className="heads">
              {places.map((p) => {
                const [x, y] = projection(p.at)!;
                return <circle key={p.school} cx={x} cy={y} r={2.5 + 2 * Math.sqrt(p.mentors)} />;
              })}
            </g>
            <circle className="home" cx={home[0]} cy={home[1]} r={9} />
          </svg>
        </Link>
        <Link href={`/mentors?campus=${leadCampus.id}`} className="pinned" style={spot}>
          <i />
          {lead.name.split(" ")[0]}, {lead.school}
        </Link>
      </DrawIn>
      <figcaption className="note paper" data-hold="tape">
        <p>
          Where this year&apos;s mentors study: {abroad} universities abroad and {places.length - abroad} in the Philippines, each
          thread pinned from home. Larger pins have more mentors.
        </p>
        <p className="mt-3">
          <Link href="/mentors" className="more">
            Find a mentor by campus
          </Link>
        </p>
      </figcaption>
    </figure>
  );
}
