const intakeUrl = "https://gestao-sites-two.vercel.app/api/leads/formspree/saude-internacional";

export const createQuoteSubmitter = (
  formId,
  { request = (url, options) => fetch(url, options), makeId = () => crypto.randomUUID() } = {}
) => {
  let attempt;

  return async (formData) => {
    const fields = Object.fromEntries(formData);
    const signature = JSON.stringify(fields);
    if (attempt?.signature !== signature) {
      attempt = { signature, submissionId: makeId() };
    }

    const response = await request(intakeUrl, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ formId, submissionId: attempt.submissionId, fields })
    });

    if (!response.ok || (await response.json())?.accepted !== true) {
      throw new Error("Quote submission was not confirmed.");
    }

    attempt = undefined;
  };
};
