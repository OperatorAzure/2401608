const { test, expect } = require("@playwright/test");

test("valid search term navigates to a results page", async ({ page }) => {
  await page.goto("/");

  await page.fill("#termInput", "hello world");
  await page.click('button[type="submit"]');

  await expect(page).toHaveURL(/\/search\?term=/);
  await expect(page.locator("body")).toContainText("You searched for: hello world");
  await expect(page.locator("a button")).toContainText("Back to home");
});

test("results page 'Back to home' button returns to the search form", async ({ page }) => {
  await page.goto("/search?term=hello");
  await page.click("a button");

  await expect(page).toHaveURL("/");
  await expect(page.locator("#termInput")).toBeVisible();
});

test("XSS payload does not navigate to a results page", async ({ page }) => {
  await page.goto("/search?term=" + encodeURIComponent("<script>alert(1)</script>"));

  await expect(page).toHaveURL("/");
  await expect(page.locator("#termInput")).toHaveValue("");
});

test("SQL injection payload does not navigate to a results page", async ({ page }) => {
  await page.goto("/search?term=" + encodeURIComponent("' OR 1=1; --"));

  await expect(page).toHaveURL("/");
  await expect(page.locator("#termInput")).toHaveValue("");
});
