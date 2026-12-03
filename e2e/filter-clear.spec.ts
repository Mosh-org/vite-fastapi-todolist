import { test, expect, APIRequestContext } from "@playwright/test";

async function wipe(request: APIRequestContext) {
  const res = await request.get("/api/todos");
  for (const t of await res.json()) await request.delete(`/api/todos/${t.id}`);
}

async function seed(request: APIRequestContext, items: [string, boolean][]) {
  const out: { id: number; title: string }[] = [];
  for (const [title, done] of items) {
    const t = await (await request.post("/api/todos", { data: { title, description: "" } })).json();
    if (done) await request.post(`/api/todos/${t.id}/toggle`);
    out.push(t);
  }
  return out;
}

const row = (page: any, t: { id: number }) => page.getByTestId(`todo-${t.id}`);

test.beforeEach(async ({ request }) => wipe(request));
test.afterAll(async ({ request }) => wipe(request));

test.describe("Filter toolbar", () => {
  test("default is All, filters show correct subsets, counters stay on full list", async ({ page, request }) => {
    const [milk, dog, book] = await seed(request, [["Buy milk", false], ["Walk dog", true], ["Read book", false]]);
    await page.goto("/");
    const group = page.getByRole("group", { name: "Filter todos" });
    await expect(group).toBeVisible();
    await expect(page.getByTestId("filter-all")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("filter-active")).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("filter-completed")).toHaveAttribute("aria-pressed", "false");
    for (const t of [milk, dog, book]) await expect(row(page, t)).toBeVisible();
    await expect(page.getByText("2 pending")).toBeVisible();
    await expect(page.getByText("1 done")).toBeVisible();

    await page.getByTestId("filter-active").click();
    await expect(page.getByTestId("filter-active")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("filter-all")).toHaveAttribute("aria-pressed", "false");
    await expect(row(page, milk)).toBeVisible();
    await expect(row(page, book)).toBeVisible();
    await expect(row(page, dog)).toHaveCount(0);
    await expect(page.getByText("2 pending")).toBeVisible();
    await expect(page.getByText("1 done")).toBeVisible();

    await page.getByTestId("filter-completed").click();
    await expect(row(page, dog)).toBeVisible();
    await expect(row(page, milk)).toHaveCount(0);
    await expect(row(page, book)).toHaveCount(0);

    await page.getByTestId("filter-all").click();
    for (const t of [milk, dog, book]) await expect(row(page, t)).toBeVisible();
  });

  test("filter selection resets to All on reload", async ({ page, request }) => {
    await seed(request, [["A", false], ["B", true]]);
    await page.goto("/");
    await page.getByTestId("filter-completed").click();
    await expect(page.getByTestId("filter-completed")).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(page.getByTestId("filter-all")).toHaveAttribute("aria-pressed", "true");
  });

  test("toggling on Active removes the row and updates counters", async ({ page, request }) => {
    const [milk, dog, book] = await seed(request, [["Buy milk", false], ["Walk dog", true], ["Read book", false]]);
    await page.goto("/");
    await page.getByTestId("filter-active").click();
    await page.getByTestId(`toggle-${milk.id}`).click();
    await expect(row(page, milk)).toHaveCount(0);
    await expect(row(page, book)).toBeVisible();
    await expect(page.getByText("1 pending")).toBeVisible();
    await expect(page.getByText("2 done")).toBeVisible();
    await expect(page.getByTestId("clear-completed-btn")).toHaveText("Clear completed (2)");
    await expect(page.getByTestId("filter-active")).toHaveAttribute("aria-pressed", "true");
  });

  test("Active filter empty state when everything is completed", async ({ page, request }) => {
    await seed(request, [["A", true], ["B", true]]);
    await page.goto("/");
    await page.getByTestId("filter-active").click();
    await expect(page.getByTestId("filter-empty-state")).toHaveText(/No active todos/);
    await expect(page.getByText("0 pending")).toBeVisible();
    await expect(page.getByText("2 done")).toBeVisible();
    await expect(page.getByTestId("clear-completed-btn")).toBeEnabled();
  });

  test("Completed filter empty state when nothing is completed", async ({ page, request }) => {
    await seed(request, [["A", false]]);
    await page.goto("/");
    await page.getByTestId("filter-completed").click();
    await expect(page.getByTestId("filter-empty-state")).toHaveText(/No completed todos/);
    await expect(page.getByText("No todos yet")).toHaveCount(0);
  });

  test("un-completing last completed todo on Completed shows empty state and disables clear", async ({ page, request }) => {
    const [a, b] = await seed(request, [["A", true], ["B", true]]);
    await page.goto("/");
    await page.getByTestId("filter-completed").click();
    await page.getByTestId(`toggle-${a.id}`).click();
    await expect(row(page, a)).toHaveCount(0);
    await page.getByTestId(`toggle-${b.id}`).click();
    await expect(page.getByTestId("filter-empty-state")).toHaveText(/No completed todos/);
    await expect(page.getByTestId("clear-completed-btn")).toHaveText("Clear completed (0)");
    await expect(page.getByTestId("clear-completed-btn")).toBeDisabled();
    await expect(page.getByText("2 pending")).toBeVisible();
    await expect(page.getByText("0 done")).toBeVisible();
  });
});

test.describe("Clear completed", () => {
  test("button disabled with (0) when nothing completed", async ({ page, request }) => {
    await seed(request, [["A", false]]);
    await page.goto("/");
    const btn = page.getByTestId("clear-completed-btn");
    await expect(btn).toHaveText("Clear completed (0)");
    await expect(btn).toBeDisabled();
  });

  test("clears completed from All view, toasts, keeps filter, persists after reload", async ({ page, request }) => {
    const [active, d1, d2] = await seed(request, [["Active one", false], ["Done one", true], ["Done two", true]]);
    await page.goto("/");
    const btn = page.getByTestId("clear-completed-btn");
    await expect(btn).toHaveText("Clear completed (2)");
    await expect(btn).toBeEnabled();
    const delResp = page.waitForResponse((r) => r.url().includes("/api/todos/completed") && r.request().method() === "DELETE");
    await btn.click();
    expect((await delResp).status()).toBe(200);
    await expect(page.getByText("Completed todos cleared")).toBeVisible();
    await expect(page.getByText("Removed 2 completed todos")).toBeVisible();
    await expect(row(page, d1)).toHaveCount(0);
    await expect(row(page, d2)).toHaveCount(0);
    await expect(row(page, active)).toBeVisible();
    await expect(btn).toHaveText("Clear completed (0)");
    await expect(btn).toBeDisabled();
    await expect(page.getByText("0 done")).toBeVisible();
    await expect(page.getByTestId("filter-all")).toHaveAttribute("aria-pressed", "true");

    await page.reload();
    await expect(row(page, active)).toBeVisible();
    await expect(row(page, d1)).toHaveCount(0);
    const todos = await (await request.get("/api/todos")).json();
    expect(todos.map((t: any) => t.id)).toEqual([active.id]);
  });

  test("clearing from Active filter also removes hidden completed todos", async ({ page, request }) => {
    const [active, done] = await seed(request, [["Active one", false], ["Done one", true]]);
    await page.goto("/");
    await page.getByTestId("filter-active").click();
    await page.getByTestId("clear-completed-btn").click();
    await expect(page.getByText("Completed todos cleared")).toBeVisible();
    await expect(page.getByTestId("filter-active")).toHaveAttribute("aria-pressed", "true");
    await expect(row(page, active)).toBeVisible();
    const todos = await (await request.get("/api/todos")).json();
    expect(todos.map((t: any) => t.id)).toEqual([active.id]);
    expect(todos.find((t: any) => t.id === done.id)).toBeUndefined();
  });

  test("clearing on Completed filter shows completed empty state", async ({ page, request }) => {
    await seed(request, [["Active one", false], ["Done one", true]]);
    await page.goto("/");
    await page.getByTestId("filter-completed").click();
    await page.getByTestId("clear-completed-btn").click();
    await expect(page.getByTestId("filter-empty-state")).toHaveText(/No completed todos/);
    await expect(page.getByTestId("clear-completed-btn")).toBeDisabled();
  });

  test("DELETE /api/todos/completed returns 200 and only removes completed", async ({ request }) => {
    const [a] = await seed(request, [["A", false], ["B", true]]);
    const res = await request.delete("/api/todos/completed");
    expect(res.status()).toBe(200);
    const todos = await (await request.get("/api/todos")).json();
    expect(todos.map((t: any) => t.id)).toEqual([a.id]);
  });
});

test.describe("Empty list", () => {
  test("no todos: toolbar and clear button not rendered, 'No todos yet' shown; adding a todo shows toolbar", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("No todos yet")).toBeVisible();
    await expect(page.getByText("Add your first task above")).toBeVisible();
    await expect(page.getByText("0 pending")).toBeVisible();
    await expect(page.getByText("0 done")).toBeVisible();
    await expect(page.getByTestId("filter-all")).toHaveCount(0);
    await expect(page.getByTestId("clear-completed-btn")).toHaveCount(0);
    await expect(page.getByTestId("filter-empty-state")).toHaveCount(0);

    await page.getByTestId("todo-title-input").fill("First");
    await page.getByTestId("create-todo-btn").click();
    await expect(page.getByTestId("filter-all")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("clear-completed-btn")).toBeDisabled();
  });

  test("clearing the last (completed) todo returns to 'No todos yet' without toolbar", async ({ page, request }) => {
    await seed(request, [["Only", true]]);
    await page.goto("/");
    await page.getByTestId("filter-completed").click();
    await page.getByTestId("clear-completed-btn").click();
    await expect(page.getByText("No todos yet")).toBeVisible();
    await expect(page.getByTestId("filter-all")).toHaveCount(0);
  });
});

test("no console errors while filtering and clearing", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await seed(request, [["A", false], ["B", true]]);
  await page.goto("/");
  await page.getByTestId("filter-active").click();
  await page.getByTestId("filter-completed").click();
  await page.getByTestId("clear-completed-btn").click();
  await page.getByTestId("filter-all").click();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
