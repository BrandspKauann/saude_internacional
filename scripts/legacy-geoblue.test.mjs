import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";

test("Legacy insurer and reimbursement links go directly to their canonical guides", {timeout: 12000}, async t => {
  const root = new URL("../", import.meta.url);
  const config = JSON.parse(await readFile(new URL("vercel.json", root), "utf8"));
  assert.equal(config.rewrites.find(r => r.source === "/api/cotacao")?.destination,
    "https://gestao-sites-two.vercel.app/api/leads/forms/saude-internacional");
  const child = spawn(process.execPath, ["server.mjs"], {
    cwd: root, env: {...process.env, PORT:"0"}, windowsHide: true, stdio:["ignore","pipe","inherit"]
  });
  t.after(() => child.kill());
  const [message] = await once(child.stdout, "data");
  const origin = "http://127.0.0.1:" + message.toString().trim().split(":").pop();
  const read = path => fetch(origin + path, {redirect:"manual"});
  const query = "?utm_source=organic&utm_content=a%20b";
  const paths = [
    ["/post/geoblue-seguro-saude-internacional-americano", "/blog/geoblue-seguro-saude-internacional-americano/"],
    ["/seguradoras/geoblue", "/blog/geoblue-seguro-saude-internacional-americano/"],
    ["/post/reembolso-problemas-seguro-saude", "/blog/reembolso-problemas-seguro-saude/"],
    ["/seguradoras/cigna", "/blog/cigna-seguro-saude-internacional-brasil/"],
  ];
  for (const [path, dest] of paths) {
    await t.test(path, async () => {
      for (const suffix of ["", query]) {
        const r = await read(path + suffix);
        assert.equal(r.status, 308);
        assert.equal(r.headers.get("location"), dest + suffix);
      }
      const guide = await read(dest + query);
      assert.equal(guide.status, 200);
      const html = await guide.text();
      const canonical = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi) ?? [];
      assert.equal(canonical.length, 1);
      assert.ok(canonical[0].includes('href="https://www.saudeinternacional.com.br' + dest + '"'));
    });
  }
  const campaign = await read("/ig");
  assert.equal(campaign.status,307);
  assert.ok(campaign.headers.get("location").includes("utm_source=instagram"));
});
