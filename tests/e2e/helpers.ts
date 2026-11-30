import { expect, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

export async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(E2E.email);
  await page.getByLabel("Mot de passe").fill(E2E.password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL("/");
}
