import Link from "next/link";
import logos from "@/content/logos.json";
import { collaborations, featuredSchools, gallery, reported, SHOW_UNCONFIRMED_METRICS, universities } from "@/content/site";
import { getMentors } from "@/lib/mentors";
import { Section } from "../Section";

// Logos drawn in white, which would vanish on this band.
const LIGHT = ["Case Western Reserve University"];
const logo = (name: string) => (LIGHT.includes(name) ? undefined : logos.find((l) => l.name === name));
const rank = (name: string) => (featuredSchools.includes(name) ? featuredSchools.indexOf(name) : featuredSchools.length);
const admitted = universities.map((name) => ({ name, logo: logo(name) }));
const SHOWN = 18;
// Wide wordmarks drawn shorter and crests taller, so each logo carries about the same weight.
const size = (width: number) => Math.round(Math.min(64, Math.max(26, 44 * Math.sqrt(3 / (width / 120)))));

export async function Impact() {
  const mentors = await getMentors();
  const count = (name: string) => mentors.filter((m) => m.school === name).length;
  // Every school with a mentor this year, the best known first, then by how many mentors study there.
  const studying = [...new Set(mentors.map((m) => m.school).filter(Boolean))].sort((a, b) => rank(a) - rank(b) || count(b) - count(a));
  const credited = admitted.flatMap((i) => (i.logo ? [i.logo] : []));
  const orgs = collaborations.map((org) => ({ ...org, logo: logo(org.name) }));
  return (
    <Section
      id="impact"
      tilt="1.4deg"
      title="Where CAUSE mentees were admitted, and where mentors study now."
      intro={
        SHOW_UNCONFIRMED_METRICS ? (
          <p>
            {reported.text}
            <small>{reported.note}</small>
          </p>
        ) : undefined
      }
    >
      <div className="letter paper" style={{ "--tilt": "-0.5deg" } as React.CSSProperties}>
        <h3 className="text-xl font-bold text-ink">Universities where mentees have been admitted</h3>
        <ul className="mt-8 flex flex-wrap items-center gap-x-12 gap-y-8 sm:gap-x-16">
          {admitted.map((u) => (
            <li key={u.name}>
              {u.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/logos/${u.logo.id}.png`}
                  alt={u.name}
                  height={120}
                  width={u.logo.width}
                  loading="lazy"
                  className="logo w-auto"
                  style={{ "--h": `${size(u.logo.width)}px` } as React.CSSProperties}
                />
              ) : (
                <span className="text-2xl">{u.name}</span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[44em] text-sm text-muted">
          Examples from past years; these universities are not CAUSE partners. Logos from Wikimedia Commons, each the property of its
          institution:{" "}
          {credited.map((l, i) => (
            <span key={l.id}>
              {i ? "; " : ""}
              <a href={l.url} className="underline">
                {l.name}
              </a>{" "}
              ({l.license})
            </span>
          ))}
          .
        </p>
      </div>

      <div className="mt-16 grid items-start gap-x-10 gap-y-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="index paper px-7 pt-5 pb-6" style={{ "--tilt": "0.6deg" } as React.CSSProperties}>
          <h3>Where this year&apos;s mentors study</h3>
          <ul className="columns-1 gap-x-10 sm:columns-2">
            {studying.slice(0, SHOWN).map((name) => (
              <li key={name} className="break-inside-avoid">
                <Link href={`/mentors?school=${encodeURIComponent(name)}`} className="flex items-baseline justify-between gap-4 no-underline hover:underline">
                  <span className="truncate">{name}</span>
                  <span className="tally">{count(name)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/mentors" className="more">
              All {studying.length} universities in the directory
            </Link>
          </p>
        </div>

        <div className="paper px-7 pt-9 pb-7" style={{ "--tilt": "-1.2deg", "--pin-x": "80%" } as React.CSSProperties}>
          <h3 className="text-xl font-bold text-ink">Organizations we have worked with</h3>
          <ul className="mt-6 space-y-8">
            {orgs.map((org) => (
              <li key={org.name}>
                {org.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/logos/${org.logo.id}.png`} alt={org.name} height={120} width={org.logo.width} loading="lazy" className="h-11 w-auto" />
                ) : (
                  <p className="text-xl font-bold text-ink">{org.name}</p>
                )}
                <p className="mt-3 text-pretty">{org.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {gallery.length > 0 ? (
        <ul className="mt-16 grid grid-cols-2 gap-6 lg:grid-cols-3">
          {gallery.map((photo) => (
            <li key={photo.src} className="paper p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </li>
          ))}
        </ul>
      ) : null}
    </Section>
  );
}
