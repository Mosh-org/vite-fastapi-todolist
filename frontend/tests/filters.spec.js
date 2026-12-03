import { test, expect } from "@playwright/test";

// Runs against the already-running target app (frontend :5173, API proxied to :8000).
const API = "http://localhost:5173/api/todos";

async function reset(request) {
  const res = await request.get(API);
  for (const t of await res.json()) await request.delete(`${API}/${t.id}`);
}
async function seed(request, active = ["Active one"], completed = ["Done one"]) {
  const ids = {};
  for (const title of active) ids[title] = (await (await request.post(API, { data: { title } })).json()).id;
  for (const title of completed) {
    const id = (await (await request.post(API, { data: { title } })).json()).id;
    await request.post(`${API}/${id}/toggle`);
    ids[title] = id;
  }
  return ids;
}
const tid = (p) => `[data-testid="${p}"]`;

test.describe("Todo filters and clear completed", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeEach(async ({ request }) => { await reset(request); });
  test.afterAll(async ({ request }) => { await reset(request); });

  test("toolbar hidden with no todos", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("No todos yet")).toBeVisible();
    await expect(page.locator(tid("filter-all"))).toHaveCount(0);
    await expect(page.locator(tid("clear-completed-btn"))).toHaveCount(0);
  });

  test("filters show matching todos with aria-pressed and counters use all todos", async ({ page, request }) => {
    const ids = await seed(request);
    await page.goto("/");
    const a = page.locator(tid(`todo-${ids["Active one"]}`));
    const d = page.locator(tid(`todo-${ids["Done one"]}`));
    await expect(page.locator(tid("filter-all"))).toHaveAttribute("aria-pressed", "true");
    await expect(a).toBeVisible(); await expect(d).toBeVisible();

    await page.click(tid("filter-active"));
    await expect(page.locator(tid("filter-active"))).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(tid("filter-all"))).toHaveAttribute("aria-pressed", "false");
    await expect(a).toBeVisible(); await expect(d).toHaveCount(0);

    await page.click(tid("filter-completed"));
    await expect(d).toBeVisible(); await expect(a).toHaveCount(0);
    await expect(page.getByText("1 pending")).toBeVisible();
    await expect(page.getByText("1 done")).toBeVisible();
  });

  test("filtered empty-state messages", async ({ page, request }) => {
    await seed(request, ["Only active"], []);
    await page.goto("/");
    await page.click(tid("filter-completed"));
    await expect(page.locator(tid("filter-empty"))).toHaveText("No completed todos");

    await reset(request);
    await seed(request, [], ["Only done"]);
    await page.reload();
    await page.click(tid("filter-active"));
    await expect(page.locator(tid("filter-empty"))).toHaveText("No active todos");
  });

  test("toggled todo disappears from Active filter and counters update", async ({ page, request }) => {
    const ids = await seed(request, ["A", "B"], []);
    await page.goto("/");
    await page.click(tid("filter-active"));
    await page.click(tid(`toggle-${ids["A"]}`));
    await expect(page.locator(tid(`todo-${ids["A"]}`))).toHaveCount(0);
    await expect(page.locator(tid(`todo-${ids["B"]}`))).toBeVisible();
    await expect(page.getByText("1 pending")).toBeVisible();
    await expect(page.getByText("1 done")).toBeVisible();
  });

  test("clear completed disabled without completed todos", async ({ page, request }) => {
    await seed(request, ["x"], []);
    await page.goto("/");
    await expect(page.locator(tid("clear-completed-btn"))).toBeDisabled();
  });

  test("clear completed removes only completed and persists after refresh", async ({ page, request }) => {
    const ids = await seed(request, ["Keep"], ["Done A", "Done B"]);
    await page.goto("/");
    const btn = page.locator(tid("clear-completed-btn"));
    await expect(btn).toBeEnabled();
    await btn.click();
    await expect(page.locator(tid(`todo-${ids["Done A"]}`))).toHaveCount(0);
    await expect(page.locator(tid(`todo-${ids["Done B"]}`))).toHaveCount(0);
    await expect(page.locator(tid(`todo-${ids["Keep"]}`))).toBeVisible();
    await expect(page.getByText("0 done")).toBeVisible();
    await expect(btn).toBeDisabled();
    await page.reload();
    await expect(page.locator(tid(`todo-${ids["Keep"]}`))).toBeVisible();
    await expect(page.locator(tid(`todo-${ids["Done A"]}`))).toHaveCount(0);
  });

  test("filter resets to All after refresh while data persists", async ({ page, request }) => {
    await seed(request);
    await page.goto("/");
    await page.click(tid("filter-completed"));
    await page.reload();
    await expect(page.locator(tid("filter-all"))).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("Active one")).toBeVisible();
    await expect(page.getByText("Done one")).toBeVisible();
  });

  test("no console errors using filters and clear completed", async ({ page, request }) => {
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await seed(request);
    await page.goto("/");
    for (const f of ["active", "completed", "all"]) await page.click(tid(`filter-${f}`));
    await page.click(tid("clear-completed-btn"));
    await expect(page.getByText("0 done")).toBeVisible();
    expect(errors).toEqual([]);
  });
});
