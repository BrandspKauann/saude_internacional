import { test } from "node:test";
import assert from "node:assert/strict";
import { createPilotHandler } from "./hirayama-lead.mjs";
const good = {
  formId: "cotacao_direta_saude_internacional",
  submissionId: "12345678-1234-4123-8123-123456789abc",
  fields: { nome: "", email: "inválido", prioridade: ["teste"] },
  honeypot: "synthetic-spam"
};
const req = (data = good, origin = "https://www.saudeinternacional.com.br", method = "POST") =>
  new Request("https://www.saudeinternacional.com.br/api/hirayama-lead", {
    method, headers: { origin, "content-type": "application/json" },
    ...(method === "POST" ? { body: JSON.stringify(data) } : {})
  });
const config = { hubOrigin: "https://gestao-sites-two.vercel.app", siteToken: "synthetic-token-".repeat(3) };
test("preserves explicitly submitted incomplete data and a spam marker without exposing the token", async () => {
  const seen = [];
  const handler = createPilotHandler({ ...config, fetchImpl: async (url, options) => {
    seen.push({ url: url.href, body: JSON.parse(options.body), auth: options.headers.authorization });
    return Response.json({ accepted: true, unneeded: "do not return" });
  } });
  const first = await handler(req({ ...good, siteId: "apito" }));
  const retry = await handler(req());
  assert.equal(first.status, 200);
  assert.deepEqual(await first.json(), { accepted: true });
  assert.equal(first.headers.get("cache-control"), "no-store");
  assert.equal(retry.status, 200);
  assert.equal(seen[0].url, config.hubOrigin + "/api/leads/intake");
  assert.equal(seen[0].body.siteId, "saude-internacional");
  assert.deepEqual(seen[0].body, seen[1].body);
  assert.equal(seen[0].auth, "Bearer " + config.siteToken);
});
test("rejects invalid requests, oversize bodies and missing config without making a call", async () => {
  const handler = createPilotHandler({ ...config, fetchImpl: async () => assert.fail("unexpected upstream call") });
  assert.equal((await handler(req(good, "https://apito.invalid"))).status, 403);
  assert.equal((await handler(req(good, "https://www.saudeinternacional.com.br", "GET"))).status, 405);
  assert.equal((await handler(req({ ...good, formId: "unknown" }))).status, 400);
  assert.equal((await handler(req({ ...good, fields: { field: "x".repeat(26000) } }))).status, 400);
  assert.equal((await createPilotHandler()(req())).status, 503);
});
test("does not mark the form successful unless persistence is confirmed", async () => {
  for (const upstream of [
    () => new Response("<html>preview login</html>"),
    () => Response.json({ accepted: false }),
    () => Response.json({ accepted: true }, { status: 500 }),
    () => { throw new Error("network down"); }
  ]) {
    const handler = createPilotHandler({ ...config, fetchImpl: async () => upstream() });
    assert.equal((await handler(req())).status, 503);
  }
});

test("preserves temporary rate limit and retry window without exposing upstream details", async () => {
  const handler = createPilotHandler({ ...config, fetchImpl: async () =>
    Response.json({ internal: "not for clients" }, { status: 429, headers: { "retry-after": "11" } }) });
  const result = await handler(req());
  assert.equal(result.status, 429);
  assert.equal(result.headers.get("retry-after"), "11");
  assert.deepEqual(await result.json(), { accepted: false });
});
