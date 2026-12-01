import { geoDistance } from "d3-geo";
import Link from "next/link";
import { HOME, type Place } from "@/app/mentors/earth";
import campuses from "@/content/campuses.json";
import mentors from "@/content/mentors.json";
import { DrawIn } from "./DrawIn";
import { frame, path, projection, viewBox } from "./reach";

const count = new Map<string, number>();
for (const m of mentors) if (m.school) count.set(m.school, (count.get(m.school) ?? 0) + 1);

const places = campuses
  .map((c) => ({ school: c.school, at: [c.lon, c.lat] as Place, mentors: count.get(c.school) ?? 0 }))
  .filter((p) => p.mentors)
  .map((p) => ({ ...p, abroad: geoDistance(HOME, p.at) > 0.12 }))
  .sort((a, b) => geoDistance(HOME, a.at) - geoDistance(HOME, b.at));
const abroad = places.filter((p) => p.abroad).length;
const home = projection(HOME)!;

export function ReachMap() {
  return (
    <figure>
      <DrawIn className="reach relative">
        <Link href="/mentors" aria-label={`Map of the ${places.length} universities where this year's mentors study. Open the mentor directory.`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/world.svg" alt="" width={frame.w} height={frame.h} loading="lazy" className="block h-auto w-full" />
          <svg viewBox={viewBox} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <g fill="none" className="stroke-sky">
              {places.map((p, i) =>
                !p.abroad ? null : (
                  <path key={p.school} className="arc" d={path({ type: "LineString", coordinates: [HOME, p.at] }) ?? ""} pathLength={1} style={{ "--i": i } as React.CSSProperties} />
                ),
              )}
            </g>
            <g className="fill-sky stroke-surface">
              {places.map((p) => {
                const [x, y] = projection(p.at)!;
                return <circle key={p.school} cx={x} cy={y} r={2.5 + 2.2 * Math.sqrt(p.mentors)} strokeWidth={1.5} />;
              })}
            </g>
            <circle cx={home[0]} cy={home[1]} r={14} fill="none" className="stroke-ink" strokeWidth={1.5} />
          </svg>
        </Link>
      </DrawIn>
      <figcaption className="mt-6 grid gap-x-24 gap-y-4 text-muted lg:grid-cols-2">
        <p className="max-w-[34em] text-pretty">
          Where this year&apos;s {mentors.length} mentors study: {abroad} universities abroad and{" "}
          {places.length - abroad} in the Philippines, each line drawn from home. Larger dots have more mentors.
        </p>
        <p>
          <Link href="/mentors" className="more text-ink">
            Find a mentor by campus
          </Link>
        </p>
      </figcaption>
    </figure>
  );
}
