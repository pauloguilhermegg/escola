const { test, expect } = require("@playwright/test");

const VIEWPORTS = [
  { name: "compact phone", width: 320, height: 568, mobile: true },
  { name: "phone", width: 390, height: 844, mobile: true },
  { name: "tablet", width: 768, height: 1024, mobile: false }
];

async function loginAs(page, email) {
  await page.goto("/pages/login.html", { waitUntil: "domcontentloaded" });
  await page.locator(`[data-email="${email}"]`).click();
  await expect(page.locator("#password")).toHaveValue("123456");
  await page.locator("#submitButton").click();
  const role = email.startsWith("aluno") ? "aluno" : "professor";
  await page.waitForURL(new RegExp(`/pages/${role}\\.html$`), { timeout: 10_000 });
  if (role === "aluno") {
    const onboarding = page.locator("#studentOnboarding");
    if (await onboarding.count()) {
      await page.locator("#studentName").fill("Aluno de QA");
      await page.locator("#onboardingForm button[type='submit']").click();
      await expect(onboarding).toHaveCount(0, { timeout: 5_000 });
    }
  }
}

async function expectNoHorizontalOverflow(page, width) {
  const widths = await page.evaluate(() => ({
    html: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    client: document.documentElement.clientWidth,
    viewport: window.innerWidth
  }));
  expect(widths.viewport).toBe(width);
  expect(widths.html, JSON.stringify(widths)).toBeLessThanOrEqual(width + 1);
  expect(widths.client, JSON.stringify(widths)).toBeLessThanOrEqual(width + 1);
}

test.describe("Integridade de atividades por trimestre", () => {
  for (const viewport of VIEWPORTS) {
    test(`aluno filtra conteúdos e exercícios nos três trimestres sem overflow em ${viewport.name}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.mobile,
        hasTouch: viewport.mobile,
        reducedMotion: "reduce"
      });
      const page = await context.newPage();
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await loginAs(page, "aluno@pontedosaber.com");
      await page.goto("/pages/disciplinas.html", { waitUntil: "domcontentloaded" });
      await expect(page.locator(".feature-card")).toHaveCount(10);

      for (const term of ["1º trimestre", "2º trimestre", "3º trimestre"]) {
        await page.getByRole("tab", { name: term }).click();
        await expect(page.locator(".feature-card")).toHaveCount(10);
        await expect(page.locator(".feature-card").filter({ hasText: /[1-9][0-9]* conteúdos/ })).toHaveCount(10);
        await expect(page.locator(".feature-card").filter({ hasText: /[1-9][0-9]* exercícios/ })).toHaveCount(10);
        await expectNoHorizontalOverflow(page, viewport.width);
      }

      await page.getByRole("tab", { name: "3º trimestre" }).click();
      const mathematics = page.locator(".feature-card").filter({
        has: page.getByRole("heading", { name: "Matemática", exact: true })
      });
      await mathematics.getByRole("button", { name: /Abrir disciplina/ }).click();
      await expect(page.locator("#cont-tab")).toContainText("Progressões aritméticas");
      await page.getByRole("tab", { name: /Exercícios/ }).click();
      await expect(page.locator("#ex-tab")).toContainText("Na PA 2, 5, 8, 11");
      await page.locator("#ex-tab").getByRole("link", { name: "Resolver" }).click();
      await expect(page).toHaveURL(/exercicios\.html\?exercise=e12&term=3%C2%BA%20trimestre/);
      await expect(page.locator("#termFilter")).toHaveValue("3º trimestre");
      await expect(page.locator("#q-e12")).toBeVisible();
      await page.locator('input[name="qe12"][value="1"]').check();
      await page.locator("#q-e12").getByRole("button", { name: "Responder" }).click();
      await expect(page.locator("#fb-e12")).toContainText("Resposta correta");
      await expect(page.locator("#fb-e12")).toContainText("O sexto termo é");
      await expect(page.locator("#q-e12")).toContainText("Concluído");
      await expectNoHorizontalOverflow(page, viewport.width);

      expect(pageErrors, "Academic routes must not throw uncaught JavaScript errors").toEqual([]);
      await context.close();
    });
  }

  test("professor deve alinhar o trimestre de atividade e conteúdo relacionado", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await loginAs(page, "professor@pontedosaber.com");
    await page.goto("/pages/exercicios-professor.html", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Novo exercício/ }).click();

    const content = page.locator("#econtent");
    const term = page.locator("#eterm");
    await expect(content.locator("option")).toHaveCount(6);
    await content.selectOption("c15");
    await expect(term).toHaveValue("3º trimestre");
    await expect(term).toBeDisabled();

    await page.locator("#esub").selectOption("por");
    await expect(content).toHaveValue("");
    await expect(term).toBeEnabled();
    await term.selectOption("2º trimestre");
    await page.locator("#eq").fill("Qual é uma característica de um gênero textual?");
    await page.locator("#eo0").fill("Tem finalidade comunicativa");
    await page.locator("#eo1").fill("É sempre uma regra gramatical");
    await page.locator("#eo2").fill("É apenas uma palavra isolada");
    await page.locator("#eo3").fill("É obrigatoriamente um poema");
    await page.locator("#eans").selectOption("0");
    await page.locator("#eexp").fill("Os gêneros textuais são formas de comunicação com finalidades e estruturas reconhecíveis.");
    await page.locator("#exerciseForm button[type='submit']").click();
    await expect(page.locator(".list-row").first()).toContainText("Qual é uma característica");
    await expect(page.locator(".list-row").first()).toContainText("2º trimestre");
    expect(pageErrors, "Teacher exercise workflow must not throw uncaught JavaScript errors").toEqual([]);
  });
});
