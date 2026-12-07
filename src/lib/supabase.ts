import { createClient } from "@supabase/supabase-js";

/**
 * The CAUSE Supabase project. Both values are public by design (the publishable key only does what row level
 * security allows), so they are inlined into the static site for the mentor editor.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

/** Storage bucket for portraits mentors upload themselves, one `<id>.jpg` each. */
export const PHOTO_BUCKET = "mentor-photos";
export const PHOTO_SIZE = { width: 760, height: 950 } as const;

/** Public URL of an uploaded portrait; the timestamp busts caches when the mentor replaces it. */
export const uploadedPhoto = (id: string, updatedAt: string) =>
  `${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${id}.jpg?v=${Date.parse(updatedAt)}`;

/** The columns anyone may read (see supabase/migrations). Listed, because `*` would ask for private ones too. */
export const PUBLIC_COLUMNS =
  "id, name, regular, founder, roles, search, photo, school, class, majors, expertise, words, intro, admitted, email, facebook, photo_updated_at";

/** Mentoring areas offered as checkboxes in the editor, most chosen first. */
export const EXPERTISE = [
  "Extracurricular Activities and Awards",
  "Essays",
  "Financial Aid and Scholarships",
  "Resume Building",
  "Building a College List",
  "Interview Preparation",
  "Coordination with HS Personnel",
  "Decision-Making",
  "Standardized Testing",
  "Time Management and Planning",
];

export const createSupabase = (options?: Parameters<typeof createClient>[2]) => createClient(SUPABASE_URL, SUPABASE_KEY, options);
