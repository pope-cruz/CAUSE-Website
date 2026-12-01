import Link from "next/link";
import campuses from "@/content/campuses.json";
import { CONTACT_EMAIL, involvement, OFFICIAL_LINKS, site } from "@/content/site";

const [mentees, mentors, partners] = involvement;

const panels = [
  {
    ...mentees,
    campus: "university-of-the-philippines-diliman",
    links: [
      { href: "/mentors", label: "Find a mentor" },
      { href: "/#guides", label: "Browse the guides" },
    ],
  },
  {
    ...mentors,
    campus: "university-of-pennsylvania",
    links: [{ href: "/guides/career-basics.pdf", label: "Read the Career Basics guide" }],
  },
].map((p) => ({ ...p, photo: campuses.find((c) => c.id === p.campus)!.photo!, school: campuses.find((c) => c.id === p.campus)!.school }));

export function GetInvolved() {
  return (
    <section id="get-involved" aria-labelledby="get-involved-heading" className="scroll-mt-6 pt-16 sm:pt-20">
      <div className="page grid gap-x-24 gap-y-5 lg:grid-cols-2">
        <h2 id="get-involved-heading" className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
          Get involved
        </h2>
        <p className="max-w-[34em] text-muted text-pretty lg:pt-2">
          Whether you are applying, have been through it, or want to help from your organization, there is a place for you in CAUSE.
        </p>
      </div>

      <div className="mt-12 grid sm:mt-16 lg:grid-cols-2">
        {panels.map((p, i) => (
          <div key={p.id} id={p.id} className={`panel relative isolate flex min-h-[30rem] scroll-mt-6 flex-col justify-end pt-40 pb-8 ${i ? "panel-r" : "panel-l"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/campuses/${p.campus}-wide.jpg`} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" />
            <h3 className="text-4xl font-semibold tracking-tight">{p.heading}</h3>
            <p className="mt-3 max-w-[30em] text-lg text-pretty">{p.body}</p>
            <p className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
              {p.links.map((link) => (
                <Link key={link.href} href={link.href} className="more">
                  {link.label}
                </Link>
              ))}
            </p>
            <p className="credit mt-10">
              {p.school}. Photo: <a href={p.photo.url}>{p.photo.artist}</a>, {p.photo.license}
            </p>
          </div>
        ))}
      </div>

      <div className="page mt-12 grid gap-x-24 gap-y-8 lg:grid-cols-2">
        <div id={partners.id} className="scroll-mt-6">
          <h3 className="text-2xl font-semibold">{partners.heading}</h3>
          <p className="mt-2 max-w-[34em] text-muted text-pretty">{partners.body}</p>
        </div>
        <div className="lg:pt-1">
          {CONTACT_EMAIL ? (
            <a href={`mailto:${CONTACT_EMAIL}`} className="more">
              Email {CONTACT_EMAIL}
            </a>
          ) : (
            <p className="max-w-[30em] text-pretty">{site.applicationNotice}</p>
          )}
          {OFFICIAL_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="more mt-4" rel="noopener">
              Follow CAUSE on {link.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
