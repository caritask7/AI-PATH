import { expect, test } from "@playwright/test";
import { login } from "./helpers";

const PAGES = ["/", "/roadmap", "/roadmap/2", "/tasks?view=all", "/tasks/1", "/skills", "/projects", "/projects/1", "/evaluations", "/evaluations/1", "/journal", "/progress", "/settings"];

test("affichage mobile : menu, navigation et aucun débordement horizontal", async ({ page }) => {
  await login(page);
  // la barre latérale est masquée, le menu s'ouvre
  await expect(page.getByRole("button", { name: "Ouvrir le menu" })).toBeVisible();
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await menu.getByRole("link", { name: "Mes tâches" }).click();
  await expect(page).toHaveURL(/\/tasks/);
  await expect(menu).toHaveCount(0);

  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `débordement horizontal sur ${path}`).toBeLessThanOrEqual(0);
  }
});
