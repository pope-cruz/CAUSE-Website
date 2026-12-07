# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Filipino students, many from low-income families, who are thinking about
college in the Philippines or abroad and have no one nearby who has done it.
They come to find a mentor at a university they are curious about, see what
that mentor studies, and read their profile. They browse on phones and laptops
in roughly equal measure (school computers, home laptops, phones on mobile
data).

Secondary audiences: university students considering becoming CAUSE mentors,
and organizations or schools looking at CAUSE's work.

## Product Purpose

CAUSE Philippines (Coalition of American University Student Experiences
Philippines) is a student-run nonprofit that helps Filipino students navigate
pathways to higher education around the world. The website explains the
mentorship program, workshops, and outreach, and its main tool is the mentor
directory at `/mentors`.

Success: a student can go from "I wonder what it is like at that university"
to a specific mentor there, understand what they study, open their profile,
and contact them.

## Positioning

The mentors are current university students who came from the same schools and
circumstances as the students using the site, now studying at universities in
the Philippines, the US, the UK, Asia, and elsewhere. The directory shows real
people at real campuses, each with their own words about their path, rather
than a list of programs or a sales pitch.

## Operating Context

- Mentor directory: search by name, school, or major; filter by university;
  browse universities on a globe with campus pins; open a mentor's profile
  (`#<id>` in the address). The list keeps working when the globe cannot be
  drawn.
- After finding a mentor, the student contacts them directly through the email
  or Facebook link on the profile, when the mentor provided one. There is no
  application form or matching flow on the site.
- Guides from past workshops are published as PDFs.
- Mentor records are refreshed each academic year by the CAUSE team from their
  own spreadsheet with local scripts that are not part of the repository.

## Capabilities and Constraints

- Static Next.js export. Mentor profiles live in Supabase: mentors sign in with
  a code emailed to their roster address and edit their own profile, or make
  it private, at `/mentors/edit`; the site picks up changes when it rebuilds.
  Other content lives in `src/content/` and changes by commit. No analytics.
- Hosted on Vercel; the intended domain causephilippines.org has no DNS yet.
- Mentor record fields: name, mentor type and founder flag, school, class year,
  majors, expertise, the mentor's own words, intro, universities admitted to,
  optional email and Facebook, and photo.
- Open decisions: the official CAUSE contact address (`CONTACT_EMAIL` is
  unset); confirmation of the impact figures; confirmation of past
  collaborations; Instagram is not to be added until confirmed.

## Brand Commitments

- Name: CAUSE Philippines. Official logo files in `public/brand/`.
- Universities are named as places where mentors study or mentees were
  admitted, never as partners, supporters, or sponsors. EducationUSA and
  Workbean are organizations CAUSE "has worked with", not current partners.
- Impact figures are presented only with a note that they are reported by CAUSE
  and not independently audited.
- No new superlatives in copy.
- User-stated references for the directory: the earlier directory's dark
  background, candid mentor portraits, and easy-to-scan names and schools;
  campus photography; a globe with university pins; motion that connects
  people to places.

## Evidence on Hand

- `supabase/mentors.seed.json`: the 96 mentor records the Supabase table was
  first filled from, for academic year 2026 to 2027,
  with portraits in `public/mentors/`.
- `src/content/campuses.json`: campus coordinates and photographs, each with a
  verified open license (public domain, CC0, CC BY, or CC BY-SA) and credit.
- `src/content/logos.json` and `public/logos/`: university and organization
  logos from Wikimedia Commons under open licenses, with credits.
- Guides from past workshops in `public/guides/`, checked for personal details
  and third-party material.
- August 2026 figures (250+ mentees, 160+ mentors at 90+ universities, $13.2M in
  scholarships reported by mentees), unaudited.
- Earlier directory screenshots in `../mentor-directory-screenshots/`.
- Absent, and not to be fabricated: a count of mentees admitted abroad, event or
  group photos with consent, testimonials beyond mentors' own words, and
  partner endorsements. No stock or generated images of people.

## Product Principles

1. People first, places second: every university appears because a mentor is
   there, and every mentor is shown with where they study.
2. Truthful about scale: show counts computed from the records, label reported
   figures as reported, and never imply institutional endorsement.
3. Reachable on any device: the directory must work well on a phone over
   mobile data and on a school computer, and degrade to a plain list.
4. Credit what is borrowed: every photograph and logo carries its author and
   license.

## Accessibility & Inclusion

- Text meets WCAG AA contrast, including over photographs.
- All motion is skipped when the visitor prefers reduced motion.
- Search, filters, the globe's university list, and profiles work by keyboard,
  and profiles close with a visible control and with Back.
