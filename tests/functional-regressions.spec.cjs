const { test, expect } = require("@playwright/test");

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

test("cada trimestre apresenta duas aulas e duas atividades por disciplina", async ({ page }) => {
  await loginAsStudent(page);
  await page.goto("/pages/disciplinas.html");

  for (const term of ["1º trimestre", "2º trimestre", "3º trimestre"]) {
    await page.getByRole("tab", { name: term, exact: true }).click();
    const cards = page.locator(".feature-card");
    await expect(cards).toHaveCount(10);

    for (let index = 0; index < 10; index += 1) {
      await expect(cards.nth(index)).toContainText("2 conteúdos");
      await expect(cards.nth(index)).toContainText("2 exercícios");
    }
  }
});

test("fechar o conteúdo estudado preserva a disciplina e restaura o foco", async ({ page }) => {
  await loginAsStudent(page);
  await page.goto("/pages/disciplinas.html");

  const mathematics = page.locator(".feature-card").filter({
    has: page.getByRole("heading", { name: "Matemática", exact: true })
  });
  await mathematics.getByRole("button", { name: /Abrir disciplina/ }).click();
  await expect(page.getByRole("dialog")).toHaveCount(1);

  const studyButton = page.getByRole("dialog").getByRole("button", { name: "Estudar" }).first();
  await studyButton.click();
  await expect(page.getByRole("dialog")).toHaveCount(2);

  const lessonDialog = page.getByRole("dialog").last();
  await lessonDialog.getByRole("button", { name: "Fechar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Matemática", exact: true })).toBeVisible();
  await expect(studyButton).toBeFocused();
});

test("service worker não intercepta GET fora da lista estática", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() =>
    Boolean(navigator.serviceWorker && navigator.serviceWorker.controller)
  );

  const result = await page.evaluate(async () => {
    const response = await fetch("/unlisted-endpoint-for-regression.json");
    return { status: response.status, type: response.headers.get("content-type") };
  });
  expect(result.status).toBe(404);
  expect(result.type || "").toContain("text/plain");
});
