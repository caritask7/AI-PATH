import { expect, test } from "@playwright/test";
import { login } from "./helpers";
import { E2E } from "../../playwright.config";
import { module1 } from "../../src/content/modules/m1-python";

test.describe.configure({ mode: "serial" });

test.describe("authentification", () => {
  test("protège toutes les pages et l'API", async ({ page, request }) => {
    await page.goto("/tasks");
    await expect(page).toHaveURL(/\/login$/);
    const res = await request.get("/api/export", { maxRedirects: 0 });
    expect([307, 401]).toContain(res.status());
  });

  test("refuse un mauvais mot de passe puis connecte et déconnecte", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(E2E.email);
    await page.getByLabel("Mot de passe").fill("mauvais-mot-de-passe");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(page.getByText("Identifiants incorrects.")).toBeVisible();
    await login(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bonjour");
    await page.getByRole("button", { name: "Se déconnecter" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe("parcours quotidien", () => {
  test.beforeEach(async ({ page }) => login(page));

  test("le dashboard montre la semaine, les tâches du jour, les retards et la prochaine étape", async ({ page }) => {
    await expect(page.getByText("Semaine 2 sur 26 · jour 2")).toBeVisible();
    const today = page.getByRole("region", { name: "Tâches du jour" });
    await expect(today.getByRole("checkbox")).toHaveCount(3);
    await expect(page.getByRole("link", { name: /tâches en retard/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Évaluation de la semaine 1 non réalisée/ })).toBeVisible();
    await page.getByRole("link", { name: /Reprendre mon apprentissage/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Comprendre l'écosystème Python");
  });

  test("cocher une tâche la termine durablement et met à jour la progression", async ({ page }) => {
    await page.goto("/roadmap/1");
    const box = page.getByRole("checkbox", { name: /Comprendre l'écosystème Python/ });
    await box.click();
    await expect(box).toHaveAttribute("aria-checked", "true");
    await page.reload();
    await expect(page.getByRole("checkbox", { name: /Comprendre l'écosystème Python/ })).toHaveAttribute("aria-checked", "true");
    await page.goto("/progress");
    await expect(page.getByText("1/468 tâches")).toBeVisible();
  });

  test("enregistrer du temps sur une tâche", async ({ page }) => {
    await page.goto("/tasks?view=all&week=1");
    await page.getByRole("link", { name: "Installer Python, VS Code et créer un venv" }).click();
    await page.getByLabel("Minutes").fill("0");
    await page.getByRole("button", { name: "Enregistrer le temps" }).click();
    await expect(page.getByText("1 minute minimum")).toBeVisible();
    await page.getByLabel("Minutes").fill("35");
    await page.getByLabel("Note (facultatif)").fill("Installation de VS Code");
    await page.getByRole("button", { name: "Enregistrer le temps" }).click();
    await expect(page.getByText("35 min enregistrées.")).toBeVisible();
    await page.reload();
    await expect(page.getByText("35 min passées / 1 h 30 estimées")).toBeVisible();
    await expect(page.getByRole("radio", { name: "En cours" })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByText("Installation de VS Code")).toBeVisible();
  });

  test("filtrer les tâches par semaine et priorité", async ({ page }) => {
    await page.goto("/tasks?view=all&week=3&priority=high");
    await expect(page.getByRole("main").getByRole("checkbox")).toHaveCount(6);
    await page.goto("/tasks?view=done");
    await expect(page.getByRole("link", { name: "Comprendre l'écosystème Python" })).toBeVisible();
  });

  test("créer, modifier et supprimer une tâche personnelle", async ({ page }) => {
    await page.goto("/tasks/new");
    await page.getByLabel("Titre").fill("");
    await page.getByRole("button", { name: "Créer la tâche" }).click();
    await expect(page.getByText("Le titre est obligatoire")).toBeVisible();

    await page.getByLabel("Titre").fill("Lire un article sur les LLM");
    await page.getByLabel("Semaine").selectOption("");
    await page.getByLabel("Jour").selectOption("3");
    await page.getByRole("button", { name: "Créer la tâche" }).click();
    await expect(page.getByText(/Choisis la semaine ET le jour/)).toBeVisible();

    await page.getByLabel("Jour").selectOption("");
    await page.getByLabel("Durée estimée (minutes)").fill("30");
    await page.getByLabel("Priorité").selectOption("high");
    await page.getByLabel("Ressources").fill("Illustrated Transformer | https://jalammar.github.io/illustrated-transformer/");
    await page.getByRole("button", { name: "Créer la tâche" }).click();
    await expect(page.getByText("Tâche créée.")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lire un article sur les LLM");
    await expect(page.getByText("Non planifiée")).toBeVisible();
    await expect(page.getByRole("link", { name: /Illustrated Transformer/ })).toHaveAttribute("href", "https://jalammar.github.io/illustrated-transformer/");

    // une tâche non planifiée ne change pas le total de la progression
    await page.goto("/progress");
    await expect(page.getByText("1/468 tâches")).toBeVisible();

    await page.goto("/tasks?view=unscheduled");
    await page.getByRole("link", { name: "Lire un article sur les LLM" }).click();
    await page.getByRole("link", { name: "Modifier" }).click();
    await page.getByLabel("Titre").fill("Lire deux articles sur les LLM");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Tâche enregistrée.")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lire deux articles sur les LLM");

    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Supprimer" }).click();
    await expect(page).toHaveURL(/\/tasks\?deleted=1/);
    await page.goto("/tasks?view=unscheduled");
    await expect(page.getByText("Aucune tâche non planifiée")).toBeVisible();
  });
});

test.describe("évaluations et validation", () => {
  test.beforeEach(async ({ page }) => login(page));

  test("un échec donne des erreurs commentées et des recommandations", async ({ page }) => {
    await page.goto("/evaluations");
    await page.getByRole("link", { name: /Semaine 1 — Environnement, variables et types/ }).click();
    await page.getByRole("button", { name: "Valider et voir mon score" }).click();
    // validation native : toutes les questions sont obligatoires
    await expect(page).toHaveURL(/\/evaluations\/\d+$/);
    const quiz = module1.weeks[0].quiz;
    for (let i = 0; i < quiz.length; i++) {
      const wrong = (quiz[i].answer + 1) % quiz[i].options.length;
      await page.locator(`input[name="q${i}"][value="${wrong}"]`).check();
    }
    await page.getByRole("button", { name: "Valider et voir mon score" }).click();
    await expect(page.getByText("Évaluation non réussie")).toBeVisible();
    await expect(page.getByText(`Erreurs commentées (${quiz.length})`)).toBeVisible();
    await expect(page.getByText(/Revoir la leçon « /).first()).toBeVisible();
    await page.goto("/skills");
    await expect(page.locator("#python").getByText(/À réviser/)).toBeVisible();
  });

  test("la semaine n'est validée qu'avec toutes les tâches ET l'évaluation réussie", async ({ page }) => {
    await page.goto("/roadmap/1");
    const names = await page.getByRole("checkbox", { checked: false }).evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")!));
    for (const name of names) {
      const box = page.getByRole("checkbox", { name, exact: true });
      await box.click();
      await expect(page.getByRole("checkbox", { name: name.replace("comme terminée", "comme non terminée"), exact: true })).toHaveAttribute("aria-checked", "true");
    }
    await page.reload();
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(18);
    await expect(page.getByText("Tâches : 18/18")).toBeVisible();
    await expect(page.getByText("Semaine validée")).toHaveCount(0);

    await page.getByRole("link", { name: /Repasser l'évaluation/ }).click();
    const quiz = module1.weeks[0].quiz;
    for (let i = 0; i < quiz.length; i++) await page.locator(`input[name="q${i}"][value="${quiz[i].answer}"]`).check();
    for (const c of await page.getByRole("checkbox").all()) await c.check();
    await page.getByLabel(/Commentaire/).fill("Script profil.py terminé");
    await page.getByRole("button", { name: "Valider et voir mon score" }).click();
    await expect(page.getByText("Évaluation réussie")).toBeVisible();
    await expect(page.getByText("Aucune erreur au QCM.")).toBeVisible();

    await page.goto("/roadmap/1");
    await expect(page.getByText("Semaine validée")).toBeVisible();
    await page.goto("/skills");
    await expect(page.locator("#python").getByText("En progression")).toBeVisible();
    await expect(page.locator("#python").getByText(/À réviser/)).toHaveCount(0);
    await page.goto("/evaluations");
    await expect(page.getByText("100 %").first()).toBeVisible();
  });
});

test.describe("journal, projets et paramètres", () => {
  test.beforeEach(async ({ page }) => login(page));

  test("CRUD du journal", async ({ page }) => {
    await page.goto("/journal/new");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Remplis au moins une rubrique")).toBeVisible();
    await page.getByLabel("Ce que j'ai appris").fill("Les f-strings et les conversions de types");
    await page.getByLabel("Notions à revoir").fill("Division entière //");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Entrée enregistrée.")).toBeVisible();
    await expect(page.getByText("Les f-strings et les conversions de types")).toBeVisible();

    await page.getByRole("link", { name: "Modifier l'entrée" }).click();
    await page.getByLabel("Ce que j'ai réussi à faire").fill("Ma mini-calculatrice fonctionne");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Ma mini-calculatrice fonctionne")).toBeVisible();

    await page.getByLabel("Rechercher dans le journal").fill("introuvable-xyz");
    await page.getByLabel("Rechercher dans le journal").press("Enter");
    await expect(page.getByText("Aucun résultat")).toBeVisible();

    await page.goto("/journal");
    await page.getByRole("link", { name: "Modifier l'entrée" }).click();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Supprimer" }).click();
    await expect(page.getByText("Ton journal est vide")).toBeVisible();
  });

  test("projet : étapes, statut et validation des liens", async ({ page }) => {
    await page.goto("/projects");
    await page.getByRole("link", { name: "Gestionnaire de tâches en Python" }).click();
    await page.getByRole("checkbox", { name: "Créer le dépôt GitHub et la structure du projet" }).click();
    await expect(page.getByText("1/8 · 13%")).toBeVisible();
    await expect(page.getByText("En cours").first()).toBeVisible();

    await page.getByLabel("Lien GitHub").fill("pas-une-url");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("URL invalide (http ou https)")).toBeVisible();
    await page.getByLabel("Lien GitHub").fill("https://github.com/exemple/task-manager");
    await page.getByLabel("Notes et difficultés rencontrées").fill("Difficulté : sauvegarde JSON");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Projet enregistré.")).toBeVisible();

    await page.getByPlaceholder("Nouvelle étape…").fill("Ajouter une recherche par mot-clé");
    await page.getByRole("button", { name: "Ajouter l'étape" }).click();
    await expect(page.getByText("Ajouter une recherche par mot-clé")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Lien GitHub")).toHaveValue("https://github.com/exemple/task-manager");
    await expect(page.getByText("1/9 · 11%")).toBeVisible();
  });

  test("paramètres : prénom, date de début recalculée, export et réinitialisation", async ({ page, request }) => {
    await page.goto("/settings");
    await page.getByLabel("Heures par jour").fill("20");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("12 h maximum")).toBeVisible();
    await page.getByLabel("Heures par jour").fill("3");
    await page.getByLabel(/Prénom/).fill("Alex");
    await page.getByLabel("Date de début").fill("2027-01-04");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Paramètres enregistrés.")).toBeVisible();

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bonjour Alex");
    await expect(page.getByText(/Ton parcours commence le 4 janvier 2027/)).toBeVisible();
    await page.goto("/roadmap/2");
    await expect(page.getByText("Du 11 janv. au 17 janv.")).toBeVisible();

    const exp = await page.request.get("/api/export");
    expect(exp.status()).toBe(200);
    const json = await exp.json();
    expect(json.tasks.length).toBe(468);
    expect(json.user_settings[0].displayName).toBe("Alex");
    expect((await request.get("/api/export", { maxRedirects: 0 })).status()).not.toBe(200);

    await page.goto("/settings");
    await page.getByLabel("Tape RÉINITIALISER pour confirmer").fill("oui");
    await page.getByRole("button", { name: "Réinitialiser le programme" }).click();
    await expect(page.getByText("Tape exactement RÉINITIALISER pour confirmer.")).toBeVisible();
    await page.getByLabel("Tape RÉINITIALISER pour confirmer").fill("RÉINITIALISER");
    await page.getByRole("button", { name: "Réinitialiser le programme" }).click();
    await expect(page.getByText(/Programme réinitialisé/)).toBeVisible();
    await page.goto("/progress");
    await expect(page.getByText("0/468 tâches · 0/32 évaluations")).toBeVisible();
  });
});
