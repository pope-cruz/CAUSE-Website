"use client";

import { useRef, useState } from "react";
import "./editor.css";

const labels = {
  name: "Full name",
  school: "University",
  class: "Class year",
  majors: "Fields of study",
  words: "Short quote",
  intro: "Introduction",
  expertise: "Mentoring areas",
  admitted: "Other admissions",
  email: "Public email",
  facebook: "Facebook URL",
  roles: "Role description",
  search: "Additional search terms",
  login_email: "Private mentor login email",
  regular: "Regular mentor",
  founder: "Founder",
  is_public: "Show publicly",
};
type Profile =
  & { id: string; updated_at: string }
  & Record<string, string | string[] | boolean | null>;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export default function Admin() {
  const password = useRef("");
  const [people, setPeople] = useState<Profile[] | null>(null);
  const [query, setQuery] = useState("");
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const current = people?.find((p) => p.id === id);
  const matches = people?.filter((p) =>
    [p.name, p.school, p.id].join(" ").toLowerCase().includes(
      query.trim().toLowerCase(),
    )
  );

  async function submit(form: FormData) {
    setBusy(true);
    setMessage("");
    try {
      if (!url || !key) throw Error("Supabase is not configured.");
      const row = current ? structuredClone(current) : undefined;
      if (!row) password.current = String(form.get("password"));
      else {for (const field of Object.keys(labels)) {
          const value = String(form.get(field) ?? "").trim();
          row[field] = typeof row[field] === "boolean"
            ? form.has(field)
            : Array.isArray(row[field])
            ? value.split(/\r?\n/).map((v) => v.trim()).filter(Boolean)
            : field === "login_email"
            ? value.toLowerCase() || null
            : value;
        }}
      const response = await fetch(url + "/functions/v1/officer", {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.current, row }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw Error(typeof data === "string" ? data : "Editor unavailable.");
      }
      if (!row) setPeople(data);
      else {
        setPeople((list) => list!.map((p) => p.id === id ? data[0] : p));
        setDirty(false);
        setMessage("Saved. Public changes appear after the next site build.");
      }
    } catch (error) {
      if (!people) password.current = "";
      setMessage(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function select(next: string) {
    if (dirty && !confirm("Discard unsaved changes?")) return false;
    setId(next);
    setDirty(false);
    setMessage("");
    return true;
  }

  return (
    <main className="officer">
      <h1>Mentor profiles</h1>
      {!people
        ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(new FormData(e.currentTarget));
            }}
          >
            <label>
              Officer password<input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <button disabled={busy}>Unlock editor</button>
          </form>
        )
        : (
          <>
            <button
              disabled={busy}
              onClick={() => {
                if (select("")) {
                  password.current = "";
                  setPeople(null);
                  setQuery("");
                }
              }}
            >
              Lock editor
            </button>
            <label>
              Search by name or university<input
                type="search"
                disabled={busy}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label>
              Mentor<select
                disabled={busy}
                value={id}
                onChange={(e) => select(e.target.value)}
              >
                <option value="">
                  {matches?.length} matches · Choose a mentor
                </option>
                {people.filter((p) => p.id === id || matches?.includes(p)).map(
                  (p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {p.school} {p.is_public ? "" : "(private)"}
                    </option>
                  ),
                )}
              </select>
            </label>
            {current && (
              <form
                key={current.updated_at + id}
                onChange={() => setDirty(true)}
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(new FormData(e.currentTarget));
                }}
              >
                <fieldset disabled={busy}>
                  <legend>{current.name}</legend>
                  {Object.entries(labels).map(([field, label]) => {
                    const v = current[field];
                    return (
                      <label key={field}>
                        {label}
                        {typeof v === "boolean"
                          ? (
                            <input
                              type="checkbox"
                              defaultChecked={v}
                              name={field}
                            />
                          )
                          : Array.isArray(v)
                          ? (
                            <>
                              (one per line)<textarea
                                rows={field === "intro" ? 9 : 3}
                                name={field}
                                defaultValue={v.join("\n")}
                              />
                            </>
                          )
                          : (
                            <input
                              name={field}
                              defaultValue={v ?? ""}
                              required={field === "name"}
                              type={field.endsWith("email")
                                ? "email"
                                : field === "facebook"
                                ? "url"
                                : "text"}
                              maxLength={field === "words" ? 280 : undefined}
                            />
                          )}
                      </label>
                    );
                  })}
                  <button disabled={!dirty}>Save profile</button>
                </fieldset>
              </form>
            )}
          </>
        )}
      <p role="status">{busy ? "Working…" : message}</p>
    </main>
  );
}
