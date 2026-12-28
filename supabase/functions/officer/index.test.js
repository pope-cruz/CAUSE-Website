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
