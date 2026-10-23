const { test, expect } = require("@playwright/test");

const VIEWPORTS = [
  { name: "320x568 compact Android", width: 320, height: 568, mobile: true, scale: 2 },
  { name: "360x800 Android", width: 360, height: 800, mobile: true, scale: 3 },
  { name: "375x667 compact iPhone", width: 375, height: 667, mobile: true, scale: 2 },
  { name: "390x844 iPhone-sized", width: 390, height: 844, mobile: true, scale: 3 },
  { name: "412x915 large phone", width: 412, height: 915, mobile: true, scale: 3 },
  { name: "430x932 extra-large phone", width: 430, height: 932, mobile: true, scale: 3 },
  { name: "568x320 phone landscape", width: 568, height: 320, mobile: true, scale: 2 },
  { name: "844x390 large phone landscape", width: 844, height: 390, mobile: true, scale: 3 },
  { name: "768x1024 tablet portrait", width: 768, height: 1024, mobile: false, scale: 1 },
  { name: "900x900 breakpoint boundary", width: 900, height: 900, mobile: false, scale: 1 },
  { name: "1024x768 tablet landscape", width: 1024, height: 768, mobile: false, scale: 1 },
  { name: "1366x768 desktop", width: 1366, height: 768, mobile: false, scale: 1 }
];

async function openViewport(browser, viewport) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.mobile,
    hasTouch: viewport.mobile,
    deviceScaleFactor: viewport.scale,
    reducedMotion: "reduce"
  });
  return { context, page: await context.newPage() };
}

async function assertNoHorizontalOverflow(page, width) {
  const measurements = await page.evaluate(() => ({
    layoutViewport: window.innerWidth,
    visualViewport: window.visualViewport ? Math.round(window.visualViewport.width) : window.innerWidth,
    html: document.documentElement.scrollWidth,
    body: document.body ? document.body.scrollWidth : 0,
    client: document.documentElement.clientWidth
  }));
  const route = page.url();

  expect(
    measurements.visualViewport,
    `Visual viewport should match the emulated width at ${route}: ${JSON.stringify(measurements)}`
  ).toBe(width);
  expect(
    measurements.html,
    `document width must not overflow at ${route}: expected <= ${width}px, html=${measurements.html}px, body=${measurements.body}px, layoutViewport=${measurements.layoutViewport}px`
  ).toBeLessThanOrEqual(width + 1);
  expect(
    measurements.client,
    `document client width should not exceed the emulated viewport at ${route}: ${JSON.stringify(measurements)}`
  ).toBeLessThanOrEqual(width + 1);
}

async function assertShellFits(page, selector, width) {
  const elements = page.locator(selector);
  const count = await elements.count();
  for (let index = 0; index < count; index += 1) {
    const element = elements.nth(index);
    if (!(await element.isVisible().catch(() => false))) continue;
    const rect = await element.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      return { left: bounds.left, right: bounds.right, width: bounds.width };
    });
    expect(
      rect.left,
      `${selector} #${index} must not start outside the viewport: ${JSON.stringify(rect)}`
    ).toBeGreaterThanOrEqual(-1);
    expect(
      rect.right,
      `${selector} #${index} must fit inside ${width}px: ${JSON.stringify(rect)}`
    ).toBeLessThanOrEqual(width + 1);
  }
}

async function loginAs(page, email) {
  await page.goto("/pages/login.html", { waitUntil: "domcontentloaded" });
  await page.locator(`[data-email="${email}"]`).click();
  await expect(page.locator("#password")).toHaveValue("123456");
  await page.locator("#submitButton").click();
  const target = email.startsWith("aluno") ? "aluno" : email.startsWith("professor") ? "professor" : "admin";
  await page.waitForURL(new RegExp(`/pages/${target}\\.html$`), { timeout: 10_000 });
  await page.locator("main").waitFor({ state: "visible" });
}

test.describe("Landing e navegação pública em vários tamanhos", () => {
  for (const viewport of VIEWPORTS) {
    test(`landing sem overflow em ${viewport.name}`, async ({ browser }) => {
      const { context, page } = await openViewport(browser, viewport);
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await page.goto("/", { waitUntil: "networkidle" });
      await expect(page.locator("main")).toBeVisible();
      await assertNoHorizontalOverflow(page, viewport.width);
      await assertShellFits(page, ".site-header, .hero, .auth-card", viewport.width);

      const menu = page.locator("[data-menu]");
      if (viewport.width <= 900) {
        await expect(menu).toBeVisible();
        await expect(page.locator("#mainNav")).toBeHidden();
        await menu.click();
        await expect(menu).toHaveAttribute("aria-expanded", "true");
        await expect(page.locator("#mainNav")).toBeVisible();
        await assertNoHorizontalOverflow(page, viewport.width);
        await page.keyboard.press("Escape");
        await expect(menu).toHaveAttribute("aria-expanded", "false");
        await expect(page.locator("#mainNav")).toBeHidden();
      } else {
        await expect(menu).toBeHidden();
        await expect(page.locator("#mainNav")).toBeVisible();
      }

      expect(pageErrors, "Landing page should not throw uncaught JavaScript errors").toEqual([]);
      await context.close();
    });

    test(`login e controles acessíveis sem overflow em ${viewport.name}`, async ({ browser }) => {
      const { context, page } = await openViewport(browser, viewport);
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await page.goto("/pages/login.html", { waitUntil: "networkidle" });
      await expect(page.locator("#loginForm")).toBeVisible();
      await expect(page.locator("#email")).toBeVisible();
      await expect(page.locator("#password")).toBeVisible();
      await expect(page.locator("#submitButton")).toBeVisible();
      await assertNoHorizontalOverflow(page, viewport.width);
      await assertShellFits(page, ".auth-card, #loginForm, #submitButton, .demo-box", viewport.width);

      if (viewport.width <= 430) {
        const buttonCount = await page.locator(".demo-account").count();
        expect(buttonCount).toBeGreaterThanOrEqual(3);
        for (let index = 0; index < buttonCount; index += 1) {
          const bounds = await page.locator(".demo-account").nth(index).boundingBox();
          expect(bounds.width, "Demo account buttons must remain comfortably tappable").toBeGreaterThanOrEqual(40);
          expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width + 1);
        }
      }

      expect(pageErrors, "Login page should not throw uncaught JavaScript errors").toEqual([]);
      await context.close();
    });
  }
});

test.describe("Fluxos autenticados e páginas internas", () => {
  for (const width of [320, 390, 768, 1024]) {
    const viewport = {
      name: `${width}px`,
      width,
      height: width <= 390 ? 844 : 900,
      mobile: width <= 620,
      scale: width <= 430 ? 3 : 1
    };

    test(`aluno navega pelo menu e mantém o layout em ${viewport.name}`, async ({ browser }) => {
      const { context, page } = await openViewport(browser, viewport);
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await loginAs(page, "aluno@pontedosaber.com");
      await assertNoHorizontalOverflow(page, width);
      await assertShellFits(page, ".app-header, .main", width);

      const onboarding = page.locator("#studentOnboarding");
      if (await onboarding.count()) {
        // The first-access dialog deliberately requires a name; complete the flow
        // with a fictional test label instead of trying to dismiss a required step.
        await assertNoHorizontalOverflow(page, width);
        await page.locator("#studentName").fill("Aluno de QA");
        await page.locator("#onboardingForm button[type='submit']").click();
        await expect(onboarding).toHaveCount(0, { timeout: 5_000 });
      }

      const menu = page.locator(".mobile-nav-toggle");
      const sidebar = page.locator("#appSidebar");
      if (width <= 900) {
        await expect(menu).toBeVisible();
        await menu.click();
        await expect(sidebar).toBeVisible();
        await expect(menu).toHaveAttribute("aria-expanded", "true");
        await page.keyboard.press("Escape");
        await expect(menu).toHaveAttribute("aria-expanded", "false");
        await expect(sidebar).toBeHidden();
        await menu.click();
      } else {
        await expect(sidebar).toBeVisible();
      }

      await sidebar.locator('a[href="exercicios.html"]').click();
      await page.waitForURL(/\/pages\/exercicios\.html$/);
      await page.locator("main").waitFor({ state: "visible" });
      await assertNoHorizontalOverflow(page, width);
      await assertShellFits(page, ".app-header, .main, .panel, .quiz", width);
      expect(pageErrors, "Student navigation should not throw uncaught JavaScript errors").toEqual([]);
      await context.close();
    });
  }

  test("rotas de aluno, professor e administração cabem em celular e tablet", async ({ browser }) => {
    const { context, page } = await openViewport(browser, {
      name: "390px", width: 390, height: 844, mobile: true, scale: 3
    });
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    const routeGroups = [
      {
        email: "aluno@pontedosaber.com",
        routes: [
          "aluno.html", "disciplinas.html", "exercicios.html",
          "avisos-aluno.html", "materiais-leves.html", "favoritos.html",
          "oportunidades.html"
        ]
      },
      {
        email: "professor@pontedosaber.com",
        routes: ["professor.html", "conteudos.html", "exercicios-professor.html", "avisos.html"]
      },
      {
        email: "admin@pontedosaber.com",
        routes: ["admin.html", "usuarios.html", "conteudos-admin.html"]
      }
    ];

    for (const group of routeGroups) {
      await loginAs(page, group.email);

      // A fresh demo browser has not completed the student onboarding yet.
      // Finish it before auditing each student route so the mandatory overlay
      // does not intercept navigation and page-size measurements.
      if (group.email === "aluno@pontedosaber.com") {
        const onboarding = page.locator("#studentOnboarding");
        if (await onboarding.count()) {
          await page.locator("#studentName").fill("Aluno de QA");
          await page.locator("#onboardingForm button[type='submit']").click();
          await expect(onboarding).toHaveCount(0, { timeout: 5_000 });
        }
      }

      for (const route of group.routes) {
        await page.goto(`/pages/${route}`, { waitUntil: "domcontentloaded" });
        await page.locator("main").waitFor({ state: "visible" });
        await assertNoHorizontalOverflow(page, 390);
        await assertShellFits(page, ".app-header, .main, .panel, .auth-card", 390);
      }
    }

    expect(pageErrors, "Role-specific pages should not throw uncaught JavaScript errors").toEqual([]);
    await context.close();
  });
});
