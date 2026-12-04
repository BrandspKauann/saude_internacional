import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const origin = process.env.PREVIEW_ORIGIN || "http://localhost:4177";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const screenshots = process.env.SCREENSHOT_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });

try {
  for (const width of [1440, 1200, 820, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const errors = [];
    const submissions = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", (route) => route.request().url().startsWith(origin) && !route.request().url().includes("/_vercel/") ? route.continue() : route.abort());
    await page.route("**/api/cotacao", (route) => {
      submissions.push(route.request().postDataJSON());
      return route.fulfill({ json: { accepted: true } });
    });
    await page.goto(origin);
    assert.equal(await page.locator(".hero-visual img").evaluate((img) => img.complete && img.naturalWidth > 0), true);
    assert.ok(await page.locator(".topbar .btn-phone").first().isVisible());
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await page.locator(".topbar .nav").evaluate((nav) => nav.scrollWidth <= nav.clientWidth + 1));
    if (screenshots && [1200, 390].includes(width)) {
      const height = Math.ceil(await page.locator(".benefits-scene").evaluate((element) => element.getBoundingClientRect().bottom));
      await page.screenshot({ path: path.join(screenshots, `home-${width}.png`), fullPage: true, clip: { x: 0, y: 0, width, height } });
    }

    await page.getByRole("link", { name: "Faça seu diagnóstico gratuito", exact: true }).filter({ visible: true }).first().click();
    await page.getByRole("button", { name: "Começar o diagnóstico" }).click();
    assert.equal(await page.locator("[data-step-label]").textContent(), "Pergunta 1 de 10");
    if (width === 1200) {
      for (let i = 0; i < 10; i++) {
        await page.locator("[data-question-options] button").first().click();
        await page.getByText(i < 9 ? `Pergunta ${i + 2} de 10` : "Seu resultado", { exact: true }).waitFor();
      }
      assert.equal(await page.locator("[data-quote-form] input[name='nome']").isVisible(), false);
      await page.locator("[data-result-cta]").click();
      const form = page.locator("[data-quote-form]");
      await form.locator("[name='nome']").fill("Teste local");
      await form.locator("[name='whatsapp']").fill("11900000000");
      await form.locator("[name='email']").fill("teste@example.com");
      await form.locator("button[type=submit]").click();
      await page.getByRole("heading", { name: "Cotação recebida" }).waitFor();
      assert.equal(submissions[0].formId, "cotacao_saude_internacional");
      assert.doesNotMatch(JSON.stringify(submissions[0].fields), /doença já diagnosticada/i);
      await page.keyboard.press("Escape");
    } else {
      await page.getByRole("button", { name: "Fechar diagnóstico" }).click();
    }
    await page.locator(".topbar .btn-phone").first().click();
    assert.ok(await page.getByRole("heading", { name: "Para quem você deseja solicitar a cotação?" }).isVisible());
    assert.equal(await page.locator("[data-direct-quote-form] input[name='nome']").isVisible(), false);
    if (width === 1200) {
      const form = page.locator("[data-direct-quote-form]");
      await form.locator("[data-direct-choice]").first().click();
      await form.locator("[name='idades_participantes']").fill("42");
      await form.locator("[name='possui_plano_atual']").selectOption({ label: "Não" });
      await form.locator("[data-direct-quote-step='1'] [data-direct-next]").click();
      for (const name of ["uso_cobertura", "frequencia_viagens", "prioridade_principal"]) {
        await form.locator(`[name='${name}']`).selectOption({ index: 1 });
      }
      await form.locator("[data-direct-quote-step='2'] [data-direct-next]").click();
      await form.locator("[name='nome']").fill("Teste local");
      await form.locator("[name='whatsapp']").fill("11900000000");
      await form.locator("[name='email']").fill("teste@example.com");
      await form.locator("button[type=submit]").click();
      await page.getByRole("heading", { name: "Cotação recebida" }).waitFor();
      assert.equal(submissions[1].formId, "cotacao_direta_saude_internacional");
      assert.equal(submissions[1].fields.idades_participantes, "42");
      assert.equal(await page.evaluate(() => window.dataLayer.filter((item) => item.event === "generate_lead").length), 2);
    } else {
      await page.getByRole("button", { name: "Fechar solicitação de cotação" }).click();
    }

    for (const route of ["/blog/", "/blog/diferenca-entre-rede-direta-e-reembolso/", "/inteligencia/holding-familiar-e-saude/", "/links/"]) {
      assert.equal((await page.goto(origin + route)).status(), 200);
      assert.ok(await page.locator("h1").first().isVisible());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow: ${route} at ${width}`);
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), "rgb(242, 240, 236)");
      if (route !== "/links/") {
        assert.ok(await page.locator(".link-quote").isVisible());
        if (width <= 1020) {
          await page.locator(".editorial-menu summary").click();
          assert.ok(await page.locator(".editorial-menu nav a[href='/#sobre']").isVisible());
        }
      }
      if (screenshots && width === 1200 && route === "/blog/") await page.screenshot({ path: path.join(screenshots, "blog.png") });
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`Editorial pages and forms verified at ${width}px`);
  }
} finally {
  await browser.close();
}
