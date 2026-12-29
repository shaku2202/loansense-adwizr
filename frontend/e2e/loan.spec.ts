import { expect, test, type Page } from "@playwright/test";

const expectNoSidewaysScroll = async (page: Page) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
};

const signUp = async (page: Page, project: string) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Name").fill("Test User");
  await page.getByLabel("Email").fill(`user-${project}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`);
  await page.getByLabel(/password/i).fill("Passw0rd1");
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page.getByRole("heading", { name: /good (morning|afternoon|evening), test/i })).toBeVisible();
};

test("shows nothing but the login screen to visitors", async ({ page }) => {
  for (const path of ["/", "/apply", "/compare", "/history"]) {
    await page.goto(path);
    await page.waitForURL("**/login?next=*");
    await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);
  }
  await expectNoSidewaysScroll(page);
});

test("checks a loan and sees the full result", async ({ page }, testInfo) => {
  await signUp(page, testInfo.project.name);
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-home.png`, fullPage: true });
  await page.getByRole("link", { name: /check my eligibility/i }).click();

  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByLabel("How much do you need?", { exact: true }).fill("1000000");
  await expectNoSidewaysScroll(page);
  await page.getByRole("button", { name: /see my result/i }).click();

  await expect(page.getByRole("heading", { name: "Not approved yet" })).toBeVisible();
  await expect(page.getByText("65.4%").first()).toBeVisible();
  await expect(page.getByText("Clear your existing EMIs first")).toBeVisible();
  await expect(page.getByText("Standard explanation using your numbers.")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-declined.png`, fullPage: true });

  await page.getByRole("button", { name: /change details/i }).click();
  await page.getByLabel("How much do you need?", { exact: true }).fill("500000");
  await page.getByRole("button", { name: /see my result/i }).click();
  await expect(page.getByRole("heading", { name: "Conditionally approved" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Repayment plan" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-approved.png`, fullPage: true });
});

test("compares two loans", async ({ page }, testInfo) => {
  await signUp(page, testInfo.project.name);
  await page.goto("/compare");
  await page.getByRole("button", { name: "Compare", exact: true }).click();
  await expect(page.getByText("Costs less interest")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-compare.png`, fullPage: true });
});

test("checks a home loan with a co-applicant and a chosen rate", async ({ page }, testInfo) => {
  await signUp(page, testInfo.project.name);
  await page.goto("/apply");
  await page.getByRole("checkbox", { name: /add a co-applicant/i }).check();
  await expectNoSidewaysScroll(page);
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByRole("radio", { name: "Home" }).check({ force: true });
  await page.getByLabel("How much do you need?", { exact: true }).fill("3000000");
  await page.getByLabel("Time to repay", { exact: true }).fill("240");
  await page.getByRole("slider", { name: "Interest rate" }).fill("9");
  // The side panel exists on wide screens only.
  if (testInfo.project.name === "desktop-chrome") {
    await expect(page.getByRole("complementary", { name: "Live estimate" })).toContainText("₹26,992");
  }
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-options.png`, fullPage: true });
  await page.getByRole("button", { name: /see my result/i }).click();

  await expect(page.getByText(/home loan: ₹30 lakh over 240 months/i)).toBeVisible();
  await expect(page.getByText(/includes your co-applicant/i)).toBeVisible();
  await expect(page.getByText(/at the rate you chose/i)).toBeVisible();
  await expectNoSidewaysScroll(page);
});

test("saves a check, finds it in history and logs out", async ({ page }, testInfo) => {
  await signUp(page, testInfo.project.name);
  await page.goto("/apply");
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByRole("button", { name: /see my result/i }).click();
  await page.getByRole("button", { name: "Save to history" }).click();
  await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "History" }).click();
  await expect(page.getByText("₹5 lakh")).toBeVisible();
  await expectNoSidewaysScroll(page);

  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/login?next=*");
});
