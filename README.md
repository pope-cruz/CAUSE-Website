# CAUSE Philippines website

The public website for **CAUSE Philippines** (Coalition of American University
Student Experiences Philippines): a student-run nonprofit helping low-income
Filipino students navigate pathways to higher education around the world.

This is a **static** site. Mentor profiles live in a Supabase database, which
mentors edit themselves at `/mentors/edit` and the build reads; everything else
lives in files in `src/content/` and changes by pull request. `npm run build`
produces plain HTML, CSS, and JS in `out/` that any static host can serve.

## Stack

- [Next.js 16](https://nextjs.org) App Router with `output: "export"`
- TypeScript, Tailwind CSS 4
- [Supabase](https://supabase.com) for mentor profiles: Postgres with row level
  security, email sign-in codes, and storage for uploaded portraits
- Fonts: Sofia Sans (text and headings) and Newsreader (quotes and mentor
  introductions), self-hosted at build time through `next/font/google`
- Official CAUSE logo in `public/brand/` (wordmark and full lockup, cropped
  from the brand file)

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Checks:

```bash
npm run lint
npm run typecheck
npm run build      # writes the static site to out/
npm start          # serves out/ locally to preview the production build
```

## Deploy

Upload the contents of `out/` to any static host.

- **Vercel:** import the repository. The Next.js preset detects the static
  export automatically.
- **Netlify / Cloudflare Pages:** build command `npm run build`, publish
  directory `out`.
- **GitHub Pages:** publish `out/`. If the site is served from a sub-path
  (e.g. `/CAUSE-Website`), add `basePath` to `next.config.ts` first.

Social previews need absolute URLs on a domain that resolves. On Vercel the
site uses https://cause-website-three.vercel.app (`layout.tsx`) until
causephilippines.org works. Elsewhere, set `SITE_URL`
(e.g. `SITE_URL=https://example.org npm run build`); it defaults to
`http://localhost:3000`.

## Editing content

All copy lives in [`src/content/site.ts`](src/content/site.ts). Layout
components in `src/components/` only read from it.

Switches at the top of that file control content that still needs sign-off:

| Setting | Default | What it does |
| --- | --- | --- |
| `SHOW_UNCONFIRMED_METRICS` | `true` | When `true`, the admissions band shows the August 2026 figures in `reported` (250+ mentees, 160+ mentors at 90+ universities, $13.2M in scholarships reported by mentees) as one sentence with a note that they are reported, not audited. When `false`, the sentence is left out. |
| `hero` | Ayen Rodrigo | `hero.mentor` is the mentor shown large in the hero, over their campus photograph; `hero.from` is the hometown from their own introduction. The portrait is `public/mentors/<id>-large.jpg` (760 by 950). |
| `featuredSchools` | 20 names | Best-known universities first; sets the order of the admissions band's list of mentors' schools. |
| `quotedMentors` | 3 ids | Mentors quoted on the home page; their first names make the section's heading. |
| `CONTACT_EMAIL` | `null` | When set, each "Get involved" card gets a `mailto:` link. Until then, cards say that applications will be announced through official CAUSE channels. |
| `OFFICIAL_LINKS` | `[]` | Verified social or web links shown in the footer. |
| `gallery` | `[]` | Photos for the Impact section. Put files in `public/photos/` and list each one with `src` and descriptive `alt` text. |

## Mentor directory

`/mentors` lists this year's mentors with search, a university filter, and an
open profile for each mentor. Its data is the `mentors` table in Supabase
(see [Mentor profiles in Supabase](#mentor-profiles-in-supabase)), one record per mentor,
with portraits in `public/mentors/<id>.jpg` (480 by 600). The home page shows
six of the portraits in the hero, three mentors' own words under "Mentors who
have been where you are" (ids listed in `Voices.tsx`), and a map of their
campuses.

| Field | Meaning |
| --- | --- |
| `id` | URL fragment and photo filename, e.g. `/mentors#andre-perez` |
| `regular` | `true` for Regular Mentors (paired with mentees), `false` for General Mentors |
| `founder`, `roles` | CAUSE Founder flag and the mentor type shown in the profile |
| `school`, `class`, `majors` | Identity line; an empty `school` shows "University not yet listed" |
| `expertise` | Mentoring areas; searchable and shown as "Mentors on" |
| `words` | Short quote shown in the roster, taken from `intro` |
| `intro` | Paragraphs in the mentor's own words |
| `admitted` | Other schools the mentor was admitted to |
| `email`, `facebook` | Contact rows in the profile; leave empty to hide |
| `photo` | Whether `public/mentors/<id>.jpg` exists |
| `search` | Extra search terms, such as `nyu` or `upenn penn` |

Mentors edit their own records; see
[Mentor profiles in Supabase](#mentor-profiles-in-supabase).

### The corkboard

`/mentors` opens on a corkboard. Three mentors' prints sit in a box (`PRINTS`
in `src/app/mentors/Board.tsx`, front first), and scrolling past the board puts
the front print away and brings the next one up; scrolling back undoes it, and
the arrows on the ledge do the same. A red thread runs from the front print's
pin to its university on a folded map of the Pacific, and clicking the campus
name opens the campus map at that university. On phones the map gives way to a
small campus label beside the print. Board prints use the larger portraits in
`public/mentors/<id>-large.jpg` (760 by 950), which the CAUSE team's export
script makes for each id in its `LARGE` list; a print on the board needs one.
A snapshot of the front mentor's campus, credited on the ledge, shows on wide
screens.

### The mentor list and the campus map

Below the board, "Find a mentor" searches names, fields, and mentoring areas,
with an optional university filter. "Mentor list" and "Campus map" are two
views of the same results, and the search carries across both. The campus map
is a globe beside an index of every university; choosing a campus on either
turns the globe to it and shows that campus's mentors as a small stack of the
same prints, which the arrows or a click on a print behind it leafs through.
The first time the map opens it turns to the mentor in front on the board, or
to the campus a search most likely means (a university the search names,
otherwise the one with the most matching mentors). The index keeps working
when the globe cannot be drawn.

"Meet" on any print, or a mentor in the list, opens that mentor's profile: the
back of the print, with the introduction and subjects on one side and
university, class, mentor type, other admissions, and contact on the other.
Back or the close button returns to the same print or place in the list.

Campus data is in [`src/content/campuses.json`](src/content/campuses.json),
one record per university where mentors study:

| Field | Meaning |
| --- | --- |
| `school` | Must match a mentor's `school` |
| `id` | URL value (`/mentors?campus=williams-college`) and photo filename |
| `wiki` | Wikipedia article the coordinates and photo were taken from |
| `lat`, `lon` | Campus coordinates from Wikidata |
| `photo` | `file`, `artist`, `license`, and `url` of the Wikimedia Commons image saved as `public/campuses/<id>.jpg`, or `null` for none |

Only photos released as public domain, CC0, CC BY, or CC BY-SA are used, and
each is credited with its author and license, linked to its Commons page,
wherever it appears. The CAUSE team's fetch script refreshes the file; check a
new school's coordinates and photo by hand before publishing.

The address bar keeps `q`, `school`, and `campus` in step with the search, the
university filter, and the chosen campus; `#<id>` opens a profile and Back or
its close button shuts it. Land outlines come from `world-atlas` (Natural Earth, public domain): the
coarse outline is drawn into the page at build time, and the detailed one loads
only when the globe is zoomed in.

## Mentor profiles in Supabase

Mentor records live in the `mentors` table of the CAUSE Supabase project, with
the fields above plus `login_email` (the address the mentor signs in with;
private), `is_public`, and `photo_updated_at`. The schema, permissions, and
sign-in gate are in [`supabase/migrations/`](supabase/migrations/).

**How it fits together.** The site stays a static export. At build time every
page reads the public profiles with the publishable key; row level security
returns only rows with `is_public = true` and never the sign-in email. A
mentor who makes their profile private disappears from every page (the
directory, the home page's quotes, hero, map, and counts) at the next build;
featured spots (`hero.mentor`, `quotedMentors`, `PRINTS`) skip them and fall
back to other public mentors.

**Mentors edit their own profile** at `/mentors/edit`: they enter their email,
receive a 6-digit code, and can then change their name, university, class,
fields of study, quote, introduction, mentoring areas, other admissions,
contact email and Facebook link, upload a photo, and switch between public
and private. The database enforces what they may touch: only their own row,
only those columns, and checked values (a Facebook link must be on
facebook.com, a quote at most 280 characters, and so on). Mentor type,
founder flag, search terms, and the sign-in email are for the CAUSE team only.
Only emails in `login_email` can sign in at all.

**The CAUSE team edits** in the Supabase dashboard (Table Editor > mentors):
add a row for a new mentor (with `login_email` so they can sign in), change
someone's sign-in email, or fix anything. Portraits that mentors upload go to
the `mentor-photos` storage bucket at 760 by 950 and replace the one in
`public/mentors/` everywhere; clearing `photo_updated_at` goes back to it.

### Environment

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL, e.g. `https://abcd.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The project's publishable (or legacy anon) key |

Both are public by design. Copy [`.env.example`](.env.example) to `.env.local`
for local work. Without them a local or preview build uses fictional profiles
from [`supabase/mentors.seed.json`](supabase/mentors.seed.json), and
`/mentors/edit` says editing isn't switched on. Vercel Production requires
both variables and fails the build if either is missing, rather than publishing
sample profiles. On other production build hosts set
`REQUIRE_MENTOR_SUPABASE=1` before running the build.

### Setting up the hosted project (once)

1. Create a Supabase project, then run
   [`supabase/migrations/20261207000000_mentors.sql`](supabase/migrations/20261207000000_mentors.sql)
   in the SQL editor (or `npx supabase link` and `npx supabase db push` without
   seeds). If setting up a new hosted database, import the team-approved roster
   from private storage directly into Supabase. Never commit the roster, an
   import script that embeds it, or a database export. Do not run the sample
   seed against a hosted database.
2. **Authentication > Hooks:** add a *Before User Created* hook, type
   Postgres, function `public.hook_mentors_only`.
3. **Authentication > Emails:** in both *Confirm signup* and *Magic Link*, set
   the subject to "Your CAUSE mentor sign-in code" and the body to
   [`supabase/templates/code.html`](supabase/templates/code.html), so the
   email carries the code (`{{ .Token }}`). Supabase's built-in mailer sends
   only a few emails an hour; add custom SMTP (Authentication > Emails > SMTP
   settings) before inviting every mentor.
4. **Authentication > URL Configuration:** set the site URL to the live site.
5. Before merging a build that requires Supabase, make sure Vercel Production
   has the two variables above and that a staging build against an approved
   dataset renders the directory. Use a separate Supabase project or fictional
   fixtures for previews.
6. **Publish edits automatically:** create a Deploy Hook in Vercel (Project
   Settings > Git > Deploy Hooks, branch `main`), then in Supabase add a
   Database Webhook (Integrations > Database Webhooks) on `public.mentors`
   for Insert, Update, and Delete that POSTs to that hook's URL. Each saved
   edit then rebuilds the site, live in a few minutes. Keep the hook URL out
   of the repository.

### Local development with Supabase

With Docker running, `npx supabase start` runs the whole stack with the
migration, fictional seed, hook, and email templates from `supabase/`. Try a
sample address such as `sample-mentor-01@example.test`. Codes arrive in
the local mail viewer at http://127.0.0.1:54324. Put the printed API URL and
publishable key in `.env.local`. After changing
`supabase/mentors.seed.json`, run `node scripts/seed-sql.mjs` to regenerate
`supabase/seed.sql`.

### What the Private toggle covers

A private profile is excluded from the next successful site rebuild. It does
not remove previously published copies, historical Git snapshots, or standalone
portrait files. Treat removal of any such copies as a separate review with the
CAUSE team. Before inviting mentors, verify on a consenting test account that
saving Private triggers a rebuild and the profile is absent when signed out.

## Guides

The Guides section on the home page lists PDFs in `public/guides`, described in
`guides` in `src/content/site.ts`. They are exports of past CAUSE workshop and
webinar decks (2021 to 2025) and the July 2024 Career Basics guide. For the
public copies, the Zoom-name slides and two slides of third-party material
(College Essay Guy examples and an active-verbs chart) were removed, and the
authors' personal emails in Career Basics were replaced with
causeph@gmail.com. To add a guide, check it for personal details and
third-party content first, then add the file and an entry.

## Page structure

The home page runs, top to bottom: the hero (title, "Browse mentors", and one
mentor, `hero.mentor`, with portrait, school, class year, and their own words, in
front of their campus); About, with the reach map;
Programs, with the four steps of mentorship; mentor quotes; Guides; an ivory band
with the reported figures, logos of universities where mentees have been
admitted, the 18 best-known schools where this year's mentors study (each linked
to the directory filtered to that school), and the organizations CAUSE has
worked with; and
Get involved, two full-bleed campus photographs for mentees (Columbia) and
mentors (MIT), each credited, then partners and the one application notice.
Anchors: `#about`, `#programs` (`#mentorship`, `#workshops`, `#outreach`,
`#how-it-works`), `#voices`, `#guides`, `#impact`, `#get-involved` (`#mentees`,
`#mentors`, `#partners`).

The reach map (`ReachMap.tsx`) is drawn at build time from `campuses.json` and
the mentor list: a dot per campus sized by its mentors and a great-circle line
to each campus abroad, on a Natural Earth projection centered on the Pacific.
The land is served separately as `/world.svg` (`src/app/world.svg/route.ts`) so
it stays out of the page's HTML. The lines draw out once when the map scrolls
into view, unless the visitor prefers reduced motion.

Logos (`Impact.tsx`) are the Wikidata logo (P154) of each university, kept only
when Commons lists an open license, sized by shape so wordmarks and crests
carry similar weight, and credited beneath. The CAUSE team's local
`fetch_logos.py` trims them to 120px tall PNGs in `public/logos/` and writes
`src/content/logos.json`; only the logos the page shows are kept. A school
without a usable logo is shown by name.

`/mentors` is the directory. The header collapses into a disclosure menu on small screens.
There is also a custom 404 page.

## Sources

Copy comes from the approved editorial brief
([issue #1](https://github.com/pope-cruz/CAUSE-Website/issues/1)) and these
CAUSE Philippines documents. Access to them is restricted to the team.

- [About Us (Aug 2026)](https://docs.google.com/document/d/1-CHGjjfZqY2Ofw_vfQ6n0LcOlcrCDSgDgULgdB01rkE/edit): history, values, founders, and candidate metrics
- [Logo and color swatches](https://drive.google.com/drive/folders/1ZToQp3cPCnuFhZ9KFAVUj246XEuAL810): the official logo and `cause-swatch.aco`
- [2026-27 Webinar Curriculum](https://docs.google.com/document/d/1as5l7CdaD5ybN6pnCiyKqFzS_iW_SBw6x9LFqTf5d5U/edit): workshop topics (speakers and dates are deliberately not published)
- Photo archives: [site photos](https://drive.google.com/drive/folders/1EAYIrwTHqnxolL3bNep55yNbIV9GAsCf), [CAUSE takeover photos](https://drive.google.com/drive/folders/1-2H41DScO1-5x1IGqJ2W3u8OvKU3kkRo)

## Design

The whole site is one corkboard in a walnut frame: honey cork, navy placards
and ink, cream paper, and the mentors' and campuses' photos. Accents come from
the CAUSE swatch (`cause-swatch.aco` in the brand Drive folder), chiefly
periwinkle `#719AED` and coral `#F96565`, set as variables at the top of
`src/app/globals.css`:

| Variable | Hex | Use |
| --- | --- | --- |
| `--navy` | `#13254f` | Text (5.9:1 on cork, 13.6:1 on paper), placards |
| `--paper` | `#f8f4ea` | Prints, notes, cards |
| `--blue` | `#719AED` | Tacks on the placards, the "Find a mentor" button, text selection, highlights on navy |
| `--blue-pale` | `#C3DFF4` | Map paper (board map, reach map) |
| `--red` | `#F96565` | Thread, tacks, link underlines, the rule on index cards |
| `--red-deep` | `#D94949` | Display-size coral text on paper (3.8:1) and lines drawn over a map |
| `--red-ink` | `#a24242` | Small coral text on paper (5.6:1) |

Periwinkle and coral are about as light as each other and as the cork, so
neither is used for body text on paper or cork, and coral lines never sit on
periwinkle. Tacks derive their highlight and shadow from `--red` and `--blue`,
so changing a variable recolors them. The pennants keep each university's own
colors (`src/app/mentors/schools.tsx`).

On the home page, motion is limited to the hero's campus crossfade and the reach
map's lines drawing out once. Everything else that moves is in the directory. While the page first scrolls, the globe
swells slightly and the lead portrait settles toward the roster; section rules
draw in and portraits open once as rows arrive; the globe turns the short way
round to a chosen campus; and an opening profile carries its portrait and name
into place. All of it is skipped when the visitor prefers reduced motion.

Logo files in `public/brand/`: `*-light.webp` have a transparent background
for light surfaces (the lockup's subtitle is recolored to midnight so it stays
legible); `cause-logo.webp` and `cause-wordmark.webp` keep the original
midnight field. The header uses `cause-wordmark-light.webp`, whose letters
read well on the charcoal page.

## Outstanding confirmations

Before launch, the CAUSE team should confirm:

1. **Impact figures.** 250+ mentees, 160+ mentors, 90+ universities, and
   $13.2M (₱630M) in reported scholarship awards since 2018 come from the
   August 2026 draft and are not audited. They are shown in the admissions band
   with a note saying so; set `SHOW_UNCONFIRMED_METRICS` to `false` to hide them.
2. **Official contact address.** Choose the address to publish for mentee,
   mentor, and partner inquiries, then set `CONTACT_EMAIL`.
3. **Official social links.** Facebook (facebook.com/CAUSEPhilippines) is listed
   in `OFFICIAL_LINKS`. CAUSE decks also name Instagram @causephilippines; add
   it once confirmed.
4. **Past collaborations.** The site describes EducationUSA Philippines and
   Workbean as organizations CAUSE "has worked with", not as current partners.
   Confirm that this wording is accurate and what the Workbean relationship was.
5. **University examples.** Harvard, MIT, Yale, Princeton, Stanford,
   Cambridge, NYU, Smith, and Wesleyan are listed as historical mentee
   admissions. Yale-NUS (closed in 2025) is omitted.
6. **Program descriptions.** The bullet points under Mentorship and Community
   & Outreach were written from the brief. Review them against how programs
   currently run.
7. **Founders.** Names only, shown with initials. Add photos or bios only with
   each founder's permission.
8. **Production domain.** The Vercel project points at causephilippines.org,
   which has no DNS yet. Once it serves the site, switch the Vercel address in
   `layout.tsx` back to `SITE_URL`.

## Assets needed

- **Logo as SVG** (nice to have). The site uses raster crops of the logo
  (`public/brand/`); the transparent versions were keyed out of the JPEG, so a
  vector original would be sharper.
- **Photos** for the gallery, with consent from everyone pictured. The 2021
  website plan (*About site layout* doc) points to images that could be added
  once approved: `CAUSE Founders.jpg`, four `with EdUSA` event photos, the
  EducationUSA and Workbean logos, and `Brag Sheet 2018-2021.jpeg`. Drop
  approved files into `public/photos/` and list them in `gallery`.
- **Brand fonts.** The brand kit includes TT Chocolates and Appetite, which are
  commercial fonts and are not copied here. If CAUSE holds web licenses, they
  can replace Caveat (all text) and Sofia Sans Semi Condensed (pennant and
  button lettering) in `src/app/layout.tsx`, loaded with `next/font/local`.
