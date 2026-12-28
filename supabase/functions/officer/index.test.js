import { handle } from "./index.js";
import assert from "node:assert/strict";

Deno.test("shared password and scoped writes", async () => {
  const password = crypto.randomUUID().slice(0, 16);
  const env = {
    get: (k) =>
      ({
        ADMIN_PASSWORD: password,
        ADMIN_ORIGIN: "https://example.org",
        SUPABASE_URL: "https://example.org",
        SUPABASE_SERVICE_ROLE_KEY: "test",
      })[k],
  };
  let calls = 0;
  const run = (body) =>
    handle(
      new Request("https://example.org", {
        method: "POST",
        body: JSON.stringify(body),
      }),
      env,
      async (url, opts) => {
        calls++;
        if (opts.method === "PATCH") {
          assert.equal(url.searchParams.get("id"), "eq.ada");
          assert.equal(url.searchParams.get("updated_at"), "eq.2026-12-01");
          assert.deepEqual(JSON.parse(opts.body), { name: "Ada" });
        }
        return Response.json([]);
      },
    );
  assert.equal((await run({ password: "wrong" })).status, 401);
  assert.equal(calls, 0);
  assert.equal((await run({ password })).status, 200);
  assert.equal(
    (await run({
      password,
      row: { name: "Ada", id: "ada", updated_at: "2026-12-01", extra: true },
    })).status,
    409,
  );
  assert.equal(calls, 2);
});

Deno.test("production and alias preflight", async () => {
  for (
    const origin of [
      "https://causephilippines.com",
      "https://www.causephilippines.com",
      "https://cause-website-three.vercel.app",
    ]
  ) {
    const res = await handle(
      new Request("https://example.org", {
        method: "OPTIONS",
        headers: { origin },
      }),
      { get: () => "https://cause-website-three.vercel.app" },
    );
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), origin);
  }
});

Deno.test("only upload for a matching profile and mark the portrait updated", async () => {
  const env = {
    get: (k) => k === "SUPABASE_URL" ? "https://example.org" : "test",
  };
  const row = { id: "ada", updated_at: "2026-12-01", name: "Ada" };
  let calls = 0;
  const run = (portrait, stale = false) =>
    handle(
      new Request("https://example.org", {
        method: "POST",
        body: JSON.stringify({ password: "test", row, portrait }),
      }),
      env,
      async (url, opts) => {
        calls++;
        if (!opts.method) return Response.json(stale ? [] : [row]);
        if (opts.method === "POST") {
          assert.equal(
            url.pathname,
            "/storage/v1/object/mentor-photos/ada.jpg",
          );
          assert.equal(opts.headers["x-upsert"], "true");
          return Response.json({});
        }
        assert.ok(JSON.parse(opts.body).photo_updated_at);
        return Response.json([row]);
      },
    );
  const jpeg = "data:image/jpeg;base64," +
    btoa(String.fromCharCode(255, 216, 255, 255, 217));
  assert.equal((await run("bad")).status, 400);
  assert.equal(calls, 0);
  assert.equal((await run(jpeg, true)).status, 409);
  assert.equal(calls, 1);
  assert.equal((await run(jpeg)).status, 200);
  assert.equal(calls, 4);
});
