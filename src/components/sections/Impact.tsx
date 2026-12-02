import Link from "next/link";
import logos from "@/content/logos.json";
import mentors from "@/content/mentors.json";
import { collaborations, featuredSchools, gallery, reported, SHOW_UNCONFIRMED_METRICS, universities } from "@/content/site";

// Logos drawn in white, which would vanish on this band.
const LIGHT = ["Case Western Reserve University"];
const logo = (name: string) => (LIGHT.includes(name) ? undefined : logos.find((l) => l.name === name));
const rank = (name: string) => (featuredSchools.includes(name) ? featuredSchools.indexOf(name) : featuredSchools.length);
const count = (name: string) => mentors.filter((m) => m.school === name).length;

// Every school with a mentor this year, the best known first, then by how many mentors study there.
const studying = [...new Set(mentors.map((m) => m.school).filter(Boolean))].sort((a, b) => rank(a) - rank(b) || count(b) - count(a));
const admitted = universities.map((name) => ({ name, logo: logo(name) }));
const SHOWN = 18;
// Wide wordmarks drawn shorter and crests taller, so each logo carries about the same weight.
const size = (width: number) => Math.round(Math.min(64, Math.max(26, 44 * Math.sqrt(3 / (width / 120)))));

export function Impact() {
  const credited = admitted.flatMap((i) => (i.logo ? [i.logo] : []));
  const orgs = collaborations.map((org) => ({ ...org, logo: logo(org.name) }));
  return (
    <section id="impact" aria-labelledby="impact-heading" className="scroll-mt-6 bg-ink py-16 text-canvas sm:py-20">
      <div className="page">
        <div className="grid gap-x-24 gap-y-5 lg:grid-cols-2">
          <h2 id="impact-heading" className="max-w-[16em] text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl">
            Where CAUSE mentees were admitted, and where mentors study now.
          </h2>
          {SHOW_UNCONFIRMED_METRICS ? (
            <div className="max-w-[34em] text-pretty lg:pt-2">
              <p className="text-xl">{reported.text}</p>
              <p className="mt-3 text-sm">{reported.note}</p>
            </div>
          ) : null}
        </div>

        <h3 className="mt-14 font-semibold">Universities where mentees have been admitted</h3>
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
                <span className="font-serif text-2xl">{u.name}</span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[34em] text-sm">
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

        <h3 className="mt-14 font-semibold">Where this year&apos;s mentors study</h3>
        <ul className="mt-6 columns-1 gap-x-12 sm:columns-2 lg:columns-3">
          {studying.slice(0, SHOWN).map((name) => (
            <li key={name} className="break-inside-avoid border-t border-canvas/20 py-2.5">
              <Link href={`/mentors?school=${encodeURIComponent(name)}`} className="flex items-baseline justify-between gap-4 hover:underline">
                <span>{name}</span>
                <span className="tabular-nums">{count(name)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6">
          <Link href="/mentors" className="more">
            All {studying.length} universities in the directory
          </Link>
        </p>

        {gallery.length > 0 ? (
          <ul className="mt-16 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {gallery.map((photo) => (
              <li key={photo.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt={photo.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-16 grid gap-x-12 gap-y-8 border-t border-canvas/20 pt-8 lg:grid-cols-[1fr_2fr]">
          <h3 className="font-semibold">Organizations we have worked with</h3>
          <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {orgs.map((org) => (
              <li key={org.name}>
                {org.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/logos/${org.logo.id}.png`} alt={org.name} height={120} width={org.logo.width} loading="lazy" className="h-12 w-auto" />
                ) : (
                  <p className="text-xl font-semibold">{org.name}</p>
                )}
                <p className="mt-3 text-pretty">{org.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
