const { test, expect } = require("@playwright/test");

// Representative CSS viewport sizes across compact phones, common Android/iOS
// widths, landscape phones, tablets, laptops and wide desktop displays.
// Each viewport runs the actual student flow, checks overflow, and follows a
// recommended exercise through completion rather than testing CSS in isolation.
const VIEWPORTS = [
  { name: "compact phone", width: 320, height: 568, mobile: true },
  { name: "small Android phone", width: 360, height: 800, mobile: true },
  { name: "phone", width: 390, height: 844, mobile: true },
  { name: "large phone", width: 412, height: 915, mobile: true },
  { name: "landscape phone", width: 667, height: 375, mobile: true },
  { name: "wide landscape phone", width: 844, height: 390, mobile: true },
  { name: "small tablet", width: 768, height: 1024, mobile: false },
  { name: "tablet landscape", width: 1024, height: 768, mobile: false },
  { name: "laptop", width: 1366, height: 768, mobile: false },
  { name: "wide desktop", width: 1920, height: 1080, mobile: false }
];

async function loginAsStudent(page) {
  await page.goto("/pages/login.html", { waitUntil: "domcontentloaded" });
  await page.locator('[data-email="aluno@pontedosaber.com"]').click();
  await expect(page.locator("#password")).toHaveValue("123456");
  await page.locator("#submitButton").click();
  await page.waitForURL(/\/pages\/aluno\.html$/, { timeout: 10_000 });
  const onboarding = page.locator("#studentOnboarding");
  if (await onboarding.count()) {
    await page.locator("#studentName").fill("Aluno de QA");
    await page.locator("#onboardingForm button[type='submit']").click();
    await expect(onboarding).toHaveCount(0, { timeout: 5_000 });
  }
}

async function expectNoHorizontalOverflow(page, width) {
  const sizes = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth
  }));
  expect(sizes.viewport).toBe(width);
  expect(sizes.document, JSON.stringify(sizes)).toBeLessThanOrEqual(width + 1);
  expect(sizes.body, JSON.stringify(sizes)).toBeLessThanOrEqual(width + 1);
}

test.describe("Painel adaptativo e mobile", () => {
  for (const viewport of VIEWPORTS) {
    test("mostra métricas reais, conquistas e próximo passo em " + viewport.name, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.mobile,
        hasTouch: viewport.mobile,
        reducedMotion: "reduce"
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));

      await loginAsStudent(page);
      await expect(page.getByText("Seu próximo passo")).toBeVisible();
      await expect(page.getByText("Pontos de estudo")).toBeVisible();
      await expect(page.locator(".achievement-card")).toHaveCount(5);
      await expect(page.getByText("Progresso semanal")).toHaveCount(0);
      await expectNoHorizontalOverflow(page, viewport.width);

      const subjectCount = await page.locator(".panel").filter({
        has: page.getByRole("heading", { name: "Progresso por disciplina" })
      }).locator(".stat-card").count();
      expect(subjectCount).toBe(10);

      const recommended = await page.evaluate(() => {
        const exercise = LearningInsights.recommendation(Store.get()).exercise;
        return { id: exercise.id, answer: exercise.answer };
      });
      await page.locator(".recommendation-actions a.btn-primary").click();
      await expect(page.locator("#q-" + recommended.id)).toBeVisible();
      await page.locator('#q-' + recommended.id + ' input[value="' + recommended.answer + '"]').check();
      await page.locator("#q-" + recommended.id).getByRole("button", { name: "Responder" }).click();
      await expect(page.locator("#fb-" + recommended.id)).toContainText("Resposta correta");
      await expectNoHorizontalOverflow(page, viewport.width);

      const mobileMenu = page.locator(".mobile-nav-toggle");
      if (await mobileMenu.isVisible()) {
        await mobileMenu.click();
        await expect(mobileMenu).toHaveAttribute("aria-expanded", "true");
      }
      await page.getByRole("link", { name: "Início", exact: true }).click();
      await expect(page.getByText("Pontos de estudo")).toBeVisible();
      await expect(page.locator(".stat-card").filter({ hasText: "Pontos de estudo" })).toContainText("10 XP");
      await expect(page.locator(".achievement-card").filter({ hasText: "Primeiro passo" })).toContainText("Conquistada");
      await expectNoHorizontalOverflow(page, viewport.width);
      expect(errors, "Student learning flow must not produce uncaught JavaScript errors").toEqual([]);
      await context.close();
    });
  }
});

test("manifesto e cache permitem abrir páginas já salvas sem conexão", async ({ page, context }) => {
  const manifestResponse = await page.request.get("/manifest.webmanifest");
  expect(manifestResponse.ok()).toBeTruthy();
  expect(manifestResponse.headers()["content-type"]).toContain("manifest+json");
  const manifest = await manifestResponse.json();
  expect(manifest.name).toBe("Ponte do Saber");
  expect(manifest.start_url).toBe("/index.html");

  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => Boolean(navigator.serviceWorker && navigator.serviceWorker.controller));
  await page.goto("/pages/login.html");
  await expect(page.getByRole("heading", { name: "Entrar no protótipo" })).toBeVisible();

  await context.setOffline(true);
  await expect(page.locator(".offline-status")).toBeVisible();
  await page.goto("/pages/login.html");
  await expect(page.getByRole("heading", { name: "Entrar no protótipo" })).toBeVisible();
  await page.goto("/rota-que-nao-esta-em-cache");
  await expect(page.getByRole("heading", { name: "Você está sem conexão." })).toBeVisible();
  await context.setOffline(false);
});
