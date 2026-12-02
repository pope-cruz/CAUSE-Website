import Link from "next/link";
import { nav, OFFICIAL_LINKS, site } from "@/content/site";

/** The bottom of the board's walnut frame. */
export function SiteFooter() {
  return (
    <footer className="wood mt-24 border-t-[7px] border-[#7a4e28]">
      <div className="page grid gap-10 pt-10 pb-8 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-lg font-bold">{site.name}</p>
          <p className="mt-1 max-w-sm font-serif text-[#e9dcc0]">
            {site.fullName}. A student-run nonprofit founded in {site.founded}.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {OFFICIAL_LINKS.length > 0 ? (
            <ul className="space-y-1">
              {OFFICIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} rel="noopener">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>Announcements are shared through official CAUSE Philippines channels.</p>
          )}
        </div>
        <p className="text-sm text-[#e9dcc0] md:col-span-3">
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
