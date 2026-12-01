import Link from "next/link";
import { CONTACT_EMAIL, involvement, OFFICIAL_LINKS, site } from "@/content/site";
import { Section } from "../Section";

export function GetInvolved() {
  return (
    <Section
      id="get-involved"
      title="Get involved"
      intro="Whether you are applying, have been through it, or want to help from your organization, there is a place for you in CAUSE."
    >
      <ul>
        {involvement.map((item) => (
          <li key={item.id} id={item.id} className="border-t border-line py-7 first:border-t-0 first:pt-0">
            <h3 className="text-2xl font-semibold">{item.heading}</h3>
            <p className="mt-2 max-w-[34em] text-muted text-pretty">{item.body}</p>
            <p className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
              {CONTACT_EMAIL ? (
                <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(item.heading)}`} className="more">
                  Email {CONTACT_EMAIL}
                </a>
              ) : (
                <span>{site.applicationNotice}</span>
              )}
              {OFFICIAL_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="more" rel="noopener">
                  Follow CAUSE on {link.label}
                </a>
              ))}
              {item.id === "mentees" ? (
                <Link href="/mentors" className="more">
                  See this year&apos;s mentors
                </Link>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
