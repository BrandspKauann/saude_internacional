import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";

test("GeoBlue preserves query strings and lands directly on the canonical guide", {timeout: 12000}, async t => {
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
  const dest = "/blog/geoblue-seguro-saude-internacional-americano/";
  for (const path of ["/post/geoblue-seguro-saude-internacional-americano", "/seguradoras/geoblue"]) {
    const r = await read(path + query);
    assert.equal(r.status,308);
    assert.equal(r.headers.get("location"),dest + query);
  }
  const guide = await read(dest + query);
  assert.equal(guide.status,200);
  assert.ok((await guide.text()).includes("https://www.saudeinternacional.com.br" + dest));
  const campaign = await read("/ig");
  assert.equal(campaign.status,307);
  assert.ok(campaign.headers.get("location").includes("utm_source=instagram"));
});
