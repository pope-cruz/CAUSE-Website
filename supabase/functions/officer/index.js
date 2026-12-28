import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value) => createHash("sha256").update(value).digest();
const fields =
  "name,regular,founder,roles,search,login_email,is_public,school,class,majors,expertise,words,intro,admitted,email,facebook"
    .split(",");
const columns = ["id", "updated_at", ...fields].join(",");

export async function handle(request, env = Deno.env, send = fetch) {
  const headers = {
    "Access-Control-Allow-Origin": env.get("ADMIN_ORIGIN") || "null",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
  };
  const reply = (body, status = 200) =>
    Response.json(body, { headers, status });
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (request.method !== "POST") return reply("POST required", 405);
  const secret = env.get("ADMIN_PASSWORD");
  const key = env.get("SUPABASE_SERVICE_ROLE_KEY");
  const url = env.get("SUPABASE_URL");
  if (
    !secret || secret.length < 24 || !url || !key || !env.get("ADMIN_ORIGIN")
  ) {
    return reply("Editor not configured", 503);
  }
  try {
    const { password, row } = await request.json();
    if (
      typeof password !== "string" ||
      !timingSafeEqual(digest(password), digest(secret))
    ) {
      return reply("Incorrect password", 401);
    }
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
