const SITE = "saude-internacional";
const HUB_PATH = "/api/leads/intake";
const ORIGINS = new Set([
  "https://www.saudeinternacional.com.br",
  "https://saudeinternacional.com.br"
]);
const FORMS = new Set(["cotacao_direta_saude_internacional", "cotacao_saude_internacional"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY = /^[a-zA-Z0-9_-]{1,64}$/;
const LIMIT = 24 * 1024;

const respond = (status, ok = false, retryAfter) => Response.json(
  ok ? { accepted: true } : { accepted: false },
  { status, headers: { "Cache-Control": "no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) } }
);

async function readSmallJson(request) {
  const size = Number(request.headers.get("content-length") ?? 0);
  if (!request.body || size > LIMIT) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let count = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      count += value.byteLength;
      if (count > LIMIT) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

const scalar = (value) => typeof value === "string"
  ? value.length <= 5000
  : typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value));

export function createPilotHandler({ hubOrigin, siteToken, fetchImpl = fetch } = {}) {
  let url;
  try {
    const base = new URL(hubOrigin ?? "");
    if (base.protocol === "https:" && !base.username && !base.password) {
      url = new URL(HUB_PATH, base.origin);
    }
  } catch {}

  return async function handle(request) {
    if (request.method !== "POST") return respond(405);
    if (!ORIGINS.has(request.headers.get("origin"))) return respond(403);
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      return respond(415);
    }
    if (!url || typeof siteToken !== "string" || siteToken.length < 32) return respond(503);
    const data = await readSmallJson(request);
    if (!data || !FORMS.has(data.formId) || typeof data.submissionId !== "string" ||
        !UUID.test(data.submissionId) || !data.fields || typeof data.fields !== "object" ||
        Array.isArray(data.fields) || (data.honeypot != null && typeof data.honeypot !== "string")) {
      return respond(400);
    }
    const items = Object.entries(data.fields);
    if (items.length > 40 || items.some(([key, value]) => !KEY.test(key) ||
        key === "__proto__" || key === "constructor" || key === "prototype" ||
        !(scalar(value) || (Array.isArray(value) && value.length <= 12 && value.every(scalar))))) {
      return respond(400);
    }

    try {
      const result = await fetchImpl(url, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + siteToken },
        body: JSON.stringify({
          siteId: SITE, formId: data.formId, submissionId: data.submissionId,
          fields: Object.fromEntries(items),
          honeypot: data.honeypot?.slice(0, 512) ?? ""
        }),
        redirect: "error",
        signal: AbortSignal.timeout(6000),
        cache: "no-store"
      });
      if (result.status === 429) {
        const header = result.headers.get("retry-after") ?? "";
        const seconds = /^\d{1,3}$/.test(header) ? Math.max(1, Math.min(300, Number(header))) : 10;
        return respond(429, false, seconds);
      }
      // The hub must confirm persistence; never accept HTML or echo upstream data.
      if (!result.ok || !(result.headers.get("content-type") ?? "").startsWith("application/json")) {
        return respond(503);
      }
      if ((await result.json())?.accepted !== true) return respond(503);
      return respond(200, true);
    } catch {
      return respond(503);
    }
  };
}
