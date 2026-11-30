import Link from "next/link";
import { nav, OFFICIAL_LINKS, site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="page mt-24 pb-10">
      <div className="grid gap-10 border-t border-line pt-8 text-muted md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-semibold text-ink">{site.name}</p>
          <p className="mt-1 max-w-sm">
            {site.fullName}. A student-run nonprofit founded in {site.founded}.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-ink hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {OFFICIAL_LINKS.length > 0 ? (
            <ul className="space-y-1">
              {OFFICIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-ink hover:underline" rel="noopener">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>Announcements are shared through official CAUSE Philippines channels.</p>
          )}
        </div>
      </div>
      <p className="mt-10 text-sm text-muted">
        © {new Date().getFullYear()} {site.name}
      </p>
    </footer>
  );
}
