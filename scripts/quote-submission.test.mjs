import assert from "node:assert/strict";
import test from "node:test";
import { createQuoteSubmitter, quoteAttribution } from "../site/assets/quote-submission.js";

const makeForm = (name = "Pessoa de teste") => {
  const form = new FormData();
  form.set("nome", name);
  form.set("email", "teste@example.com");
  form.set("whatsapp", "+55 11 99123-4567");
  form.set("idades_participantes", "26 e 32 anos");
  form.set("uso_cobertura", "Brasil e exterior");
  return form;
};

test("uses the Hub and preserves the same submission ID after a network error", async () => {
  const attempts = [];
  let nextId = 0;
  const submit = createQuoteSubmitter("cotacao_direta_saude_internacional", {
    makeId: () => String(++nextId),
    request: async (url, options) => {
      attempts.push(JSON.parse(options.body));
      assert.equal(url, "https://gestao-sites-two.vercel.app/api/leads/forms/saude-internacional");
      assert.equal(options.method, "POST");
      if (attempts.length === 1) throw new Error("Connection interrupted.");
      return Response.json({ accepted: true });
    }
  });

  await assert.rejects(submit(makeForm()), /interrupted/);
  await submit(makeForm());
  await submit(makeForm());

  assert.deepEqual(attempts.map(({ submissionId }) => submissionId), ["1", "1", "2"]);
  assert.equal(attempts[0].formId, "cotacao_direta_saude_internacional");
  assert.deepEqual(attempts[0].fields, {
    nome: "Pessoa de teste", email: "teste@example.com", whatsapp: "+55 11 99123-4567",
    idades_participantes: "26 e 32 anos", uso_cobertura: "Brasil e exterior"
  });
});

test("records the page, approved campaign fields and referrer hostname alone", () => {
  assert.deepEqual(
    quoteAttribution(
      "https://www.saudeinternacional.com.br/cotacao/?utm_source=linkedin&utm_campaign=dezembro&utm_extra=ignored",
      "https://www.linkedin.com/feed/?token=not-stored"
    ),
    { page_path: "/cotacao/", utm_source: "linkedin", utm_campaign: "dezembro", referrer_domain: "www.linkedin.com" }
  );
});

test("does not accept a response without confirmation or reuse a failed ID for changed fields", async () => {
  const attempts = [];
  let nextId = 0;
  const submit = createQuoteSubmitter("cotacao_saude_internacional", {
    makeId: () => String(++nextId),
    request: async (_url, options) => {
      attempts.push(JSON.parse(options.body));
      return Response.json({ accepted: attempts.length > 1 });
    }
  });

  await assert.rejects(submit(makeForm()), /not confirmed/);
  await submit(makeForm("Pessoa de teste editada"));
  assert.deepEqual(attempts.map(({ submissionId }) => submissionId), ["1", "2"]);
  assert.equal(attempts[1].formId, "cotacao_saude_internacional");
});
