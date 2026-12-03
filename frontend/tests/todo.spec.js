import { test, expect } from "@playwright/test";

test("shows the app title and an empty form", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Todo List App" })).toBeVisible();
  await expect(page.getByTestId("todo-title-input")).toBeVisible();
  await expect(page.getByTestId("create-todo-btn")).toBeDisabled();
});

test("creates a todo and lists it", async ({ page }) => {
  const title = `Buy milk ${Date.now()}`;
  await page.goto("/");
  await page.getByTestId("todo-title-input").fill(title);
  await page.getByTestId("todo-description-input").fill("two litres");
  await page.getByTestId("create-todo-btn").click();
  await expect(page.getByText(title)).toBeVisible();
});

test("completes a todo", async ({ page }) => {
  const title = `Walk dog ${Date.now()}`;
  await page.goto("/");
  await page.getByTestId("todo-title-input").fill(title);
  await page.getByTestId("create-todo-btn").click();
  await expect(page.getByText(title)).toBeVisible();
  const item = page.locator('div[data-testid^="todo-"]:not([data-testid^="todo-title"]):not([data-testid^="todo-desc"])', { hasText: title }).last();
  await item.locator('[data-testid^="toggle-"]').click();
  await expect(item.locator('[data-testid^="toggle-"]')).toBeChecked();
});

test("deletes a todo", async ({ page }) => {
  const title = `Remove me ${Date.now()}`;
  await page.goto("/");
  await page.getByTestId("todo-title-input").fill(title);
  await page.getByTestId("create-todo-btn").click();
  await expect(page.getByText(title)).toBeVisible();
  const item = page.locator('div[data-testid^="todo-"]:not([data-testid^="todo-title"]):not([data-testid^="todo-desc"])', { hasText: title }).last();
  await item.locator('[data-testid^="delete-"]').click();
  await expect(page.getByText(title)).toHaveCount(0);
});
