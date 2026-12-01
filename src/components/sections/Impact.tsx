import { collaborations, gallery, metrics, SHOW_UNCONFIRMED_METRICS, universities } from "@/content/site";
import { Section } from "../Section";

export function Impact() {
  return (
    <Section id="impact" surface title="Filipino students, admitted around the world.">
      {SHOW_UNCONFIRMED_METRICS ? (
        <div className="mb-16">
          <dl className="grid gap-8 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-muted">{metric.label}</dt>
                <dd className="font-serif text-6xl">{metric.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-muted">Figures as reported by CAUSE Philippines (August 2026); not independently audited.</p>
        </div>
      ) : null}

      <h3 className="text-muted">Where mentees have been admitted</h3>
      <ul className="mt-4 flex flex-wrap gap-x-10 gap-y-2 font-serif text-3xl leading-tight sm:text-4xl">
        {universities.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted">Examples of historical mentee admissions. These universities are not CAUSE partners.</p>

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

      <div className="mt-16 grid gap-x-12 gap-y-8 border-t border-line pt-8 lg:grid-cols-[1fr_2fr]">
        <h3 className="text-muted">Organizations we have worked with</h3>
        <ul className="grid gap-x-12 gap-y-6 sm:grid-cols-2">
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
