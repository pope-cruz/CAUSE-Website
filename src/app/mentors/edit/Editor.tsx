"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useMemo, useState } from "react";
import { createSupabase, EXPERTISE, PHOTO_BUCKET, PHOTO_SIZE, supabaseConfigured, uploadedPhoto } from "@/lib/supabase";

const PROGRAM_EMAIL = "causeph@gmail.com";

/** The mentor's own row, as the database gives it to them. */
type Profile = {
  id: string;
  name: string;
  is_public: boolean;
  school: string;
  class: string;
  majors: string[];
  expertise: string[];
  words: string;
  intro: string[];
  admitted: string[];
  email: string;
  facebook: string;
  photo: boolean;
  photo_updated_at: string | null;
  login_email: string;
};

/** The form keeps lists as text: one item per line, and paragraphs split by a blank line. */
type Draft = {
  name: string;
  is_public: boolean;
  school: string;
  class: string;
  majors: string;
  expertise: string[];
  other: string;
  words: string;
  intro: string;
  admitted: string;
  email: string;
  facebook: string;
};

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

const toDraft = (p: Profile): Draft => ({
  name: p.name,
  is_public: p.is_public,
  school: p.school,
  class: p.class,
  majors: p.majors.join("\n"),
  expertise: p.expertise.filter((e) => EXPERTISE.includes(e)),
  other: p.expertise.filter((e) => !EXPERTISE.includes(e)).join("\n"),
  words: p.words,
  intro: p.intro.join("\n\n"),
  admitted: p.admitted.join("\n"),
  email: p.email,
  facebook: p.facebook,
});

const fromDraft = (d: Draft) => ({
  name: d.name.trim(),
  is_public: d.is_public,
  school: d.school.trim(),
  class: d.class.trim(),
  majors: lines(d.majors),
  expertise: [...d.expertise, ...lines(d.other)],
  words: d.words.trim(),
  intro: d.intro.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean),
  admitted: lines(d.admitted),
  email: d.email.trim(),
  facebook: d.facebook.trim(),
});

/** What each database check means, for when one turns a save down. */
const CHECKS: Record<string, string> = {
  name: "Your name can't be empty or longer than 100 characters.",
  school: "The university name is too long.",
  class: "Class year should be four digits, like 2028.",
  majors: "List at most 6 fields of study.",
  expertise: "Choose at most 20 mentoring areas.",
  words: "Your short quote can be at most 280 characters.",
  intro: "Your introduction can be at most 8 paragraphs and 4,000 characters.",
  admitted: "List at most 40 other schools.",
  email: "That contact email doesn't look right.",
  facebook: "The Facebook link should start with https://www.facebook.com/",
};
const explain = (message: string) => CHECKS[/mentors_(\w+?)_check/.exec(message)?.[1] ?? ""] ?? message;

/** Crops the picked image to the portrait shape, centered, and returns a JPEG. */
async function portrait(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const { width: W, height: H } = PHOTO_SIZE;
  const scale = Math.max(W / img.width, H / img.height);
  const [w, h] = [W / scale, H / scale];
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  canvas.getContext("2d")!.drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, 0, 0, W, H);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that image."))), "image/jpeg", 0.86));
}

export function Editor({ schools }: { schools: string[] }) {
  const supabase = useMemo(() => (supabaseConfigured ? createSupabase() : null), []);
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  if (!supabase) {
    return (
      <Sheet>
        <p>
          Profile editing isn&rsquo;t switched on yet. To change your profile, write to <a href={`mailto:${PROGRAM_EMAIL}`}>{PROGRAM_EMAIL}</a>.
        </p>
      </Sheet>
    );
  }
  if (session === undefined) return <Sheet>Loading…</Sheet>;
  if (!session) return <SignIn supabase={supabase} />;
  return <ProfileForm supabase={supabase} session={session} schools={schools} />;
}

function Sheet({ children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="sheet paper" {...rest}>
      {children}
    </div>
  );
}

/** Email first, then the six-digit code Supabase sends to it. */
function SignIn({ supabase }: { supabase: SupabaseClient }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase() });
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setError(error.message === "Token has expired or is invalid" ? "That code is wrong or has expired. Check it, or send a new one." : error.message);
  }

  return (
    <Sheet>
      {!sent ? (
        <form onSubmit={send}>
          <h2>Sign in</h2>
          <p className="hint">We&rsquo;ll email you a 6-digit code. Use the email address on your CAUSE mentor application.</p>
          <label htmlFor="login-email">Email</label>
          <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {error ? <p className="error" role="alert">{error}</p> : null}
          <p className="actions">
            <button type="submit" className="seek" disabled={busy}>
              {busy ? "Sending…" : "Email me a code"}
            </button>
          </p>
        </form>
      ) : (
        <form onSubmit={verify}>
          <h2>Check your email</h2>
          <p className="hint">
            We sent a code to <strong>{email}</strong>. It can take a minute to arrive; check spam too.
          </p>
          <label htmlFor="code">6-digit code</label>
          <input
            id="code"
            className="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          {error ? <p className="error" role="alert">{error}</p> : null}
          <p className="actions">
            <button type="submit" className="seek" disabled={busy || code.length !== 6}>
              {busy ? "Checking…" : "Sign in"}
            </button>
            <button type="button" className="roam" onClick={() => (setSent(false), setCode(""), setError(""))}>
              Use another email
            </button>
          </p>
        </form>
      )}
    </Sheet>
  );
}

function ProfileForm({ supabase, session, schools }: { supabase: SupabaseClient; session: Session; schools: string[] }) {
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState<"" | "save" | "photo">("");

  useEffect(() => {
    // Row level security returns only the signed-in mentor's own row.
    supabase
      .from("mentors")
      .select("*")
      .maybeSingle<Profile>()
      .then(({ data, error }) => {
        if (error) setStatus({ kind: "error", text: error.message });
        setProfile(data);
        if (data) setDraft(toDraft(data));
      });
  }, [supabase]);

  const signOut = () => supabase.auth.signOut();

  if (profile === undefined) return <Sheet>Loading your profile…</Sheet>;
  if (!profile || !draft) {
    return (
      <Sheet>
        <h2>No profile for {session.user.email}</h2>
        <p>
          This email isn&rsquo;t linked to a mentor profile. Sign in with the email on your mentor application, or write to{" "}
          <a href={`mailto:${PROGRAM_EMAIL}`}>{PROGRAM_EMAIL}</a> to have it linked.
        </p>
        {status ? <p className="error">{status.text}</p> : null}
        <p className="actions">
          <button type="button" className="roam" onClick={signOut}>
            Sign out
          </button>
        </p>
      </Sheet>
    );
  }

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => (setDraft({ ...draft, [key]: value }), setStatus(null));
  const field = (key: keyof Draft) => ({
    id: `f-${key}`,
    value: draft[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value),
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save");
    const { data, error } = await supabase.from("mentors").update(fromDraft(draft!)).eq("id", profile!.id).select().single<Profile>();
    setBusy("");
    if (error) return setStatus({ kind: "error", text: explain(error.message) });
    setProfile(data);
    setDraft(toDraft(data));
    setStatus({
      kind: "ok",
      text: data.is_public
        ? "Saved. Your changes appear on the site the next time it is rebuilt, usually within a few minutes."
        : "Saved. Your profile is private: it leaves the site the next time it is rebuilt, usually within a few minutes.",
    });
  }

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy("photo");
    setStatus(null);
    try {
      const blob = await portrait(file);
      const put = await supabase.storage.from(PHOTO_BUCKET).upload(`${profile!.id}.jpg`, blob, { upsert: true, contentType: "image/jpeg", cacheControl: "3600" });
      if (put.error) throw put.error;
      const { data, error } = await supabase.from("mentors").update({ photo_updated_at: new Date().toISOString() }).eq("id", profile!.id).select().single<Profile>();
      if (error) throw error;
      setProfile(data);
      setStatus({ kind: "ok", text: "Photo saved. It appears on the site the next time it is rebuilt." });
    } catch (err) {
      setStatus({ kind: "error", text: err instanceof Error ? err.message : "Could not upload that photo." });
    } finally {
      setBusy("");
    }
  }

  async function revertPhoto() {
    setBusy("photo");
    const { data, error } = await supabase.from("mentors").update({ photo_updated_at: null }).eq("id", profile!.id).select().single<Profile>();
    setBusy("");
    if (error) return setStatus({ kind: "error", text: error.message });
    setProfile(data);
    setStatus({ kind: "ok", text: profile!.photo ? "Back to your original directory photo." : "Photo removed." });
  }

  const photo = profile.photo_updated_at ? uploadedPhoto(profile.id, profile.photo_updated_at) : profile.photo ? `/mentors/${profile.id}.jpg` : null;
  const wordsLeft = 280 - draft.words.trim().length;

  return (
    <form className="sheet paper" onSubmit={save}>
      <header className="who">
        <p>
          Signed in as <strong>{session.user.email}</strong>
        </p>
        <p className="actions">
          {profile.is_public ? (
            <a className="roam" href={`/mentors#${profile.id}`}>
              See your profile
            </a>
          ) : null}
          <button type="button" className="roam" onClick={signOut}>
            Sign out
          </button>
        </p>
      </header>

      <fieldset className="visibility">
        <legend>Who can see your profile</legend>
        <label className={draft.is_public ? "on" : undefined}>
          <input type="radio" name="visibility" checked={draft.is_public} onChange={() => set("is_public", true)} />
          <span>
            <strong>Public</strong> Listed in the mentor directory, with your contact details, and may be featured on the home page.
          </span>
        </label>
        <label className={draft.is_public ? undefined : "on"}>
          <input type="radio" name="visibility" checked={!draft.is_public} onChange={() => set("is_public", false)} />
          <span>
            <strong>Private</strong> Hidden from every page of the site. The CAUSE team can still see it, and you can make it public again any
            time.
          </span>
        </label>
      </fieldset>

      <section className="photo">
        <h2>Photo</h2>
        <div className="frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo ? <img src={photo} alt="Your directory photo" /> : <span className="blank">No photo</span>}
        </div>
        <div>
          <p className="hint">A clear photo of your face, in portrait. It is cropped to 4 by 5 around the middle.</p>
          <p className="actions">
            <label className="roam file">
              {busy === "photo" ? "Uploading…" : "Upload a photo"}
              <input type="file" accept="image/*" onChange={upload} disabled={!!busy} />
            </label>
            {profile.photo_updated_at ? (
              <button type="button" className="linkish" onClick={revertPhoto} disabled={!!busy}>
                {profile.photo ? "Use my original photo" : "Remove photo"}
              </button>
            ) : null}
          </p>
        </div>
      </section>

      <section>
        <h2>About you</h2>
        <label htmlFor="f-name">Name</label>
        <input {...field("name")} required maxLength={100} autoComplete="name" />

        <div className="pair">
          <div>
            <label htmlFor="f-school">University</label>
            <input {...field("school")} list="edit-schools" maxLength={120} />
            <datalist id="edit-schools">
              {schools.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="f-class">Class of</label>
            <input {...field("class")} inputMode="numeric" pattern="(19|20)[0-9]{2}" maxLength={4} placeholder="2028" />
          </div>
        </div>
        <p className="hint">Pick your university from the list so you show up on its campus page.</p>

        <label htmlFor="f-majors">What you study</label>
        <textarea {...field("majors")} rows={2} />
        <p className="hint">One field per line.</p>
      </section>

      <section>
        <h2>In your own words</h2>
        <label htmlFor="f-words">Short quote</label>
        <textarea {...field("words")} rows={3} maxLength={280} aria-describedby="words-left" />
        <p className="hint" id="words-left">
          Shown on your print in the directory. {wordsLeft} characters left.
        </p>

        <label htmlFor="f-intro">Introduction</label>
        <textarea {...field("intro")} rows={10} maxLength={4200} />
        <p className="hint">Leave a blank line between paragraphs.</p>
      </section>

      <fieldset className="areas">
        <legend>What you can help with</legend>
        <div className="checks">
          {EXPERTISE.map((area) => (
            <label key={area}>
              <input
                type="checkbox"
                checked={draft.expertise.includes(area)}
                onChange={(e) => set("expertise", e.target.checked ? [...draft.expertise, area] : draft.expertise.filter((x) => x !== area))}
              />
              {area}
            </label>
          ))}
        </div>
        <label htmlFor="f-other">Anything else</label>
        <textarea {...field("other")} rows={2} />
        <p className="hint">One area per line, like Transfer Application.</p>
      </fieldset>

      <section>
        <h2>Other admissions</h2>
        <label htmlFor="f-admitted">Also admitted to</label>
        <textarea {...field("admitted")} rows={4} />
        <p className="hint">One school per line.</p>
      </section>

      <section>
        <h2>Contact</h2>
        <p className="hint">Shown on your public profile so mentees can reach you. Leave either empty to hide it.</p>
        <label htmlFor="f-email">Contact email</label>
        <input {...field("email")} type="email" autoComplete="email" />
        <label htmlFor="f-facebook">Facebook profile link</label>
        <input {...field("facebook")} type="url" placeholder="https://www.facebook.com/…" />
      </section>

      <div className="save">
        {status ? (
          <p className={status.kind} role={status.kind === "error" ? "alert" : "status"}>
            {status.text}
          </p>
        ) : null}
        <p className="actions">
          <button type="submit" className="seek" disabled={!!busy}>
            {busy === "save" ? "Saving…" : "Save profile"}
          </button>
          <button type="button" className="roam" onClick={() => (setDraft(toDraft(profile)), setStatus(null))} disabled={!!busy}>
            Undo changes
          </button>
        </p>
        <p className="hint">
          Your mentor type, and the email you sign in with, are set by the CAUSE team. To change them, write to{" "}
          <a href={`mailto:${PROGRAM_EMAIL}`}>{PROGRAM_EMAIL}</a>.
        </p>
      </div>
    </form>
  );
}
