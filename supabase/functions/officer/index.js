import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value) => createHash("sha256").update(value).digest();
const fields =
  "name,regular,founder,roles,search,login_email,is_public,school,class,majors,expertise,words,intro,admitted,email,facebook"
    .split(",");
const columns = ["id", "updated_at", "photo", "photo_updated_at", ...fields]
  .join(",");

const failures = new Map();
export async function handle(request, env = Deno.env, send = fetch) {
  const origin = request.headers.get("origin") || "";
  const allowed = [
    "https://causephilippines.com",
    "https://www.causephilippines.com",
    env.get("ADMIN_ORIGIN"),
  ];
  const headers = {
    Vary: "Origin",
    "Access-Control-Allow-Origin": allowed.includes(origin)
      ? origin
      : allowed[0],
    "Access-Control-Allow-Headers": "content-type, apikey, authorization",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
  };
  const reply = (body, status = 200) =>
    Response.json(body, { headers, status });
  if (origin && !allowed.includes(origin)) return reply("Invalid origin", 403);
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (request.method !== "POST") return reply("POST required", 405);
  const secret = env.get("ADMIN_PASSWORD");
  const key = env.get("SUPABASE_SERVICE_ROLE_KEY");
  const url = env.get("SUPABASE_URL");
  if (
    !secret?.trim() || !url || !key
  ) {
    return reply("Editor not configured", 503);
  }
  try {
    const { password, row, portrait } = await request.json();
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ||
      "unknown";
    const now = Date.now(),
      recent = (failures.get(ip) || []).filter((t) => now - t < 60000);
    if (recent.length >= 10) {
      return reply("Please wait one minute before retrying.", 429);
    }
    if (
      typeof password !== "string" ||
      !timingSafeEqual(digest(password), digest(secret))
    ) {
      if (failures.size > 5000) failures.clear();
      failures.set(ip, [...recent, now]);
      return reply("Incorrect password", 401);
    }
    failures.delete(ip);
    const target = new URL("/rest/v1/mentors", url);
    target.searchParams.set("select", columns);
    const options = {
      headers: {
        apikey: key,
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
    };
    if (row) {
      if (
        !/^[a-z0-9-]+$/.test(row.id) || typeof row.id !== "string" ||
        !Number.isFinite(Date.parse(row.updated_at))
      ) return reply("Invalid profile", 400);
      target.searchParams.set("id", "eq." + row.id);
      target.searchParams.set("updated_at", "eq." + row.updated_at);
      const changes = Object.fromEntries(fields.map((k) => [k, row[k]]));
      if (portrait !== undefined) {
        const prefix = "data:image/jpeg;base64,";
        if (
          typeof portrait !== "string" || !portrait.startsWith(prefix) ||
          portrait.length > 2800000
        ) return reply("Invalid JPEG", 400);
        const bytes = Uint8Array.from(
          atob(portrait.slice(prefix.length)),
          (ch) => ch.charCodeAt(0),
        );
        if (
          bytes.length > 2097152 || bytes[0] !== 255 || bytes[1] !== 216 ||
          bytes[2] !== 255 || bytes.at(-2) !== 255 || bytes.at(-1) !== 217
        ) return reply("Invalid JPEG", 400);
        const check = await send(target, { headers: options.headers });
        if (!check.ok || !(await check.json()).length) {
          return reply("Reload this profile before uploading.", 409);
        }
        const upload = await send(
          new URL("/storage/v1/object/mentor-photos/" + row.id + ".jpg", url),
          {
            method: "POST",
            headers: {
              apikey: key,
              Authorization: "Bearer " + key,
              "Content-Type": "image/jpeg",
              "x-upsert": "true",
              "cache-control": "max-age=0",
            },
            body: bytes,
          },
        );
        if (!upload.ok) return reply("Photo upload failed. Please retry.", 502);
        changes.photo_updated_at = new Date().toISOString();
      }
      options.method = "PATCH";
      options.body = JSON.stringify(changes);
    } else target.searchParams.set("order", "name.asc");
    const res = await send(target, options);
    if (!res.ok) {
      return reply(
        "Check field lengths, email, class year and Facebook URL.",
        422,
      );
    }
    const data = await res.json();
    if (row && !data.length) {
      return reply("Profile changed elsewhere. Sign in again to reload.", 409);
    }
    return reply(data);
  } catch {
    return reply("Could not process request", 400);
  }
}
if (import.meta.main) Deno.serve((request) => handle(request));
