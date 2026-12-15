const intakeUrl = "/api/cotacao";
const campaignFields = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

export function quoteAttribution(page, referrer) {
  const fields = {};
  if (page) {
    const url = new URL(page);
    fields.page_path = url.pathname;
    for (const key of campaignFields) {
      const value = url.searchParams.get(key)?.trim().slice(0, 200);
      if (value) fields[key] = value;
    }
  }
  if (referrer) {
    const origin = new URL(referrer);
    if (["https:", "http:"].includes(origin.protocol)) fields.referrer_domain = origin.hostname;
  }
  return fields;
}

export const createQuoteSubmitter = (
  formId,
  {
    request = (url, options) => fetch(url, options),
    makeId = () => crypto.randomUUID(),
    attribution = () => quoteAttribution(globalThis.location?.href, globalThis.document?.referrer)
  } = {}
) => {
  let attempt;

  return async (formData) => {
    const fields = { ...Object.fromEntries(formData), ...attribution() };
    const signature = JSON.stringify(fields);
    if (attempt?.signature !== signature) {
      attempt = { signature, submissionId: makeId() };
    }

    const response = await request(intakeUrl, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ formId, submissionId: attempt.submissionId, fields })
    });

    const result = await response.json().catch(() => null);
    if (!response.ok || result?.accepted !== true) {
      globalThis.dispatchEvent?.(new CustomEvent('hirayama:receipt', { detail: 'error' }));
      throw new Error("Quote submission was not confirmed.", { cause: result?.error });
    }

    globalThis.dispatchEvent?.(new CustomEvent('hirayama:receipt', { detail: 'ok' }));
    const { submissionId } = attempt;
    attempt = undefined;
    return submissionId;
  };
};
