import {
  collaborations,
  gallery,
  metrics,
  milestones,
  SHOW_UNCONFIRMED_METRICS,
  universities,
} from "@/content/site";
import { Section } from "../Section";

/** Figures appear only once the team confirms them; milestones show until then. */
function Highlights() {
  if (SHOW_UNCONFIRMED_METRICS) {
    return (
      <div>
        <dl className="grid gap-8 sm:grid-cols-3">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="sr-only">{metric.label}</dt>
              <dd className="text-5xl font-semibold">{metric.value}</dd>
              <dd className="mt-2 text-muted">{metric.label}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-muted">
          Figures as reported by CAUSE Philippines (August 2026); not independently audited.
        </p>
      </div>
    );
  }
  return (
    <ul className="grid gap-7 sm:grid-cols-3">
      {milestones.map((item) => (
        <li key={item.label}>
          <h3 className="text-2xl font-semibold">{item.label}</h3>
          <p className="mt-2 text-muted text-pretty">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}

export function Impact() {
  return (
    <Section id="impact" title="Filipino students, admitted around the world.">
      <Highlights />

      <div className="mt-12 border-t border-line pt-7">
        <h3 className="font-semibold">Where our mentees have been admitted</h3>
        <ul className="mt-3 columns-1 gap-x-8 text-xl sm:columns-2">
          {universities.map((name) => (
            <li key={name} className="break-inside-avoid py-1">
              {name}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          Examples of historical mentee admissions. These universities are not CAUSE partners.
        </p>
      </div>

      {gallery.length > 0 ? (
        <ul className="mt-12 grid grid-cols-2 gap-4">
          {gallery.map((photo) => (
            <li key={photo.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-12 border-t border-line pt-7">
        <h3 className="font-semibold">Organizations we have worked with</h3>
        <ul className="mt-4 grid gap-7 md:grid-cols-2">
          {collaborations.map((org) => (
            <li key={org.name}>
              <p className="text-xl font-semibold">{org.name}</p>
              <p className="mt-1 text-muted text-pretty">{org.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
