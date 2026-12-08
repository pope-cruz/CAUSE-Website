import { existsSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import campuses from "@/content/campuses.json";
import { hero } from "@/content/site";
import seed from "../../supabase/mentors.seed.json";
import { createSupabase, PUBLIC_COLUMNS, supabaseConfigured, uploadedPhoto } from "./supabase";

/** A mentor as the site shows them. Only public profiles ever reach a page. */
export type Mentor = {
  id: string;
  name: string;
  regular: boolean;
  founder: boolean;
  roles: string;
  school: string;
  class: string;
  majors: string[];
  expertise: string[];
  words: string;
  intro: string[];
  admitted: string[];
  email: string;
  facebook: string;
  search: string;
  /** Portrait for lists and stacks (480 by 600 or larger), or null for initials. */
  photo: string | null;
  /** Portrait for the board and the home page (760 by 950), or null when there is none that size. */
  portrait: string | null;
};

type Row = Omit<Mentor, "photo" | "portrait"> & { photo: boolean; photo_updated_at?: string | null };

const exists = (file: string) => existsSync(join(process.cwd(), "public", file));

function toMentor({ photo, photo_updated_at, ...m }: Row): Mentor {
  if (photo_updated_at) {
    const url = uploadedPhoto(m.id, photo_updated_at);
    return { ...m, photo: url, portrait: url };
  }
  return {
    ...m,
    photo: photo ? `/mentors/${m.id}.jpg` : null,
    portrait: exists(`mentors/${m.id}-large.jpg`) ? `/mentors/${m.id}-large.jpg` : null,
  };
}

/**
 * Every public mentor, by name. Read from Supabase at build time (and on each request in `next dev`), so a
 * profile a mentor has made private is left out of every page. Local and preview builds without Supabase
 * can use fictional profiles; production must read from Supabase.
 */
export const getMentors = cache(async (): Promise<Mentor[]> => {
  let rows: Row[];
  if (supabaseConfigured) {
    const { data, error } = await createSupabase({ auth: { persistSession: false } })
      .from("mentors")
      .select(PUBLIC_COLUMNS)
      .returns<Row[]>();
    if (error) throw new Error(`Could not read mentors from Supabase: ${error.message}`);
    rows = data;
  } else {
    if (process.env.VERCEL_ENV === "production" || process.env.REQUIRE_MENTOR_SUPABASE === "1") {
      throw new Error("Production mentor builds require NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
    }
    console.warn("Supabase is not configured: using fictional mentor profiles for this build.");
    rows = seed;
  }
  return rows.map(toMentor).sort((a, b) => a.name.localeCompare(b.name));
});

/** The mentors with these ids that are public, in the order given; private or missing ids are skipped. */
export const pick = (mentors: Mentor[], ids: string[]) => ids.flatMap((id) => mentors.find((m) => m.id === id) ?? []);

/** Public mentors with a photo, those with a large portrait first, for filling a featured spot someone has left. */
export const standIns = (mentors: Mentor[], fits: (m: Mentor) => boolean = () => true) =>
  [...mentors.filter((m) => m.portrait), ...mentors.filter((m) => m.photo && !m.portrait)].filter(fits);

/**
 * The mentor the home page leads with: `hero.mentor`, or, if they have made their profile private, a public mentor
 * with a photographed campus, preferably one with a portrait. `from` is the hometown, known only for `hero.mentor`.
 */
export function heroLead(mentors: Mentor[]) {
  const campusOf = (m: Mentor) => campuses.find((c) => c.school === m.school && c.photo);
  const fits = (m: Mentor) => Boolean(m.photo && campusOf(m));
  const mentor = pick(mentors, [hero.mentor]).find(fits) ?? standIns(mentors, fits)[0]
    ?? mentors.find((m) => campusOf(m));
  if (!mentor) throw new Error("No public mentor has a photographed campus to lead the home page.");
  const campus = campusOf(mentor)!;
  return { mentor, campus, photo: campus.photo!, from: mentor.id === hero.mentor ? hero.from : null };
}
