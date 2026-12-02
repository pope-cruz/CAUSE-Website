import Link from "next/link";
import campuses from "@/content/campuses.json";
import { CONTACT_EMAIL, involvement, OFFICIAL_LINKS, site } from "@/content/site";
import { Section } from "../Section";

const [mentees, mentors, partners] = involvement;

const cards = [
  {
    ...mentees,
    campus: "columbia-university",
    tilt: "-1.4deg",
    links: [
      { href: "/mentors", label: "Find a mentor" },
      { href: "/#guides", label: "Browse the guides" },
    ],
  },
  {
    ...mentors,
    campus: "massachusetts-institute-of-technology",
    tilt: "1.2deg",
    links: [{ href: "/guides/career-basics.pdf", label: "Read the Career Basics guide" }],
  },
].map((p) => ({ ...p, photo: campuses.find((c) => c.id === p.campus)!.photo!, school: campuses.find((c) => c.id === p.campus)!.school }));

/** Two postcards from campus, one for each way in, and an index card for organizations. */
export function GetInvolved() {
  return (
    <Section
      id="get-involved"
      tilt="-1.2deg"
      title="Get involved"
      intro={<p>Whether you are applying, have been through it, or want to help from your organization, there is a place for you in CAUSE.</p>}
    >
      <div className="grid items-start gap-x-12 gap-y-16 lg:grid-cols-2">
        {cards.map((p) => (
          <div key={p.id} id={p.id} className="postcard paper scroll-mt-6" style={{ "--tilt": p.tilt, "--pin-x": "50%" } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/campuses/${p.campus}-wide.jpg`} alt={`${p.school} campus`} loading="lazy" />
            <h3>{p.heading}</h3>
            <p className="max-w-[30em] text-lg text-pretty">{p.body}</p>
            <p className="mt-5 flex flex-wrap gap-x-10 gap-y-3">
              {p.links.map((link) => (
                <Link key={link.href} href={link.href} className="more text-ink">
                  {link.label}
                </Link>
              ))}
            </p>
            <p className="credit mt-8">
              {p.school}. Photo: <a href={p.photo.url}>{p.photo.artist}</a>, {p.photo.license}
            </p>
          </div>
        ))}
      </div>

      <div id={partners.id} className="index paper mt-16 max-w-[52rem] scroll-mt-6 px-7 pt-5 pb-6" style={{ "--tilt": "0.5deg", "--pin-x": "88%" } as React.CSSProperties}>
        <h3>{partners.heading}</h3>
        <p className="max-w-[40em] text-pretty">{partners.body}</p>
        {CONTACT_EMAIL ? (
          <p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="more">
              Email {CONTACT_EMAIL}
            </a>
          </p>
        ) : (
          <p className="max-w-[40em] text-pretty">{site.applicationNotice}</p>
        )}
        {OFFICIAL_LINKS.map((link) => (
          <p key={link.href}>
            <a href={link.href} className="more" rel="noopener">
              Follow CAUSE on {link.label}
            </a>
          </p>
        ))}
      </div>
    </Section>
  );
}
