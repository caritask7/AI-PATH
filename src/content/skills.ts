import type { SkillDef } from "./types";

/**
 * Les compétences sont reliées à des semaines. Leur niveau est calculé à partir
 * des tâches de ces semaines ET des évaluations correspondantes (voir lib/progress.ts) :
 * terminer un cours ne suffit jamais à valider une compétence.
 */
export const SKILLS: SkillDef[] = [
  { slug: "python", name: "Python", description: "Syntaxe, structures de données, fonctions, POO, fichiers et gestion des erreurs.", module: 1, weeks: [1, 2, 3, 4] },
  { slug: "git", name: "Git & GitHub", description: "Versionner son code, travailler avec des branches et publier sur GitHub.", module: 1, weeks: [4] },
  { slug: "numpy", name: "NumPy", description: "Calcul vectorisé sur tableaux multidimensionnels et algèbre linéaire.", module: 2, weeks: [5] },
  { slug: "pandas", name: "Pandas", description: "Chargement, sélection, nettoyage, agrégation et fusion de données tabulaires.", module: 2, weeks: [6, 7] },
  { slug: "stats", name: "Statistiques & probabilités", description: "Statistiques descriptives, distributions, probabilités et visualisation.", module: 2, weeks: [7] },
  { slug: "sql", name: "SQL", description: "Requêtes, agrégations et jointures sur des bases relationnelles.", module: 2, weeks: [8] },
  { slug: "scikit-learn", name: "Scikit-learn", description: "Pipelines, modèles, validation croisée et optimisation avec scikit-learn.", module: 3, weeks: [9, 10, 11, 12] },
  { slug: "machine-learning", name: "Machine Learning", description: "Comprendre, choisir, évaluer et améliorer des modèles d'apprentissage automatique.", module: 3, weeks: [9, 10, 11, 12] },
  { slug: "pytorch", name: "PyTorch", description: "Tensors, autograd, construction et entraînement de réseaux de neurones.", module: 4, weeks: [14, 15] },
  { slug: "deep-learning", name: "Deep Learning", description: "Réseaux de neurones, rétropropagation, CNN, transfer learning et bases du NLP.", module: 4, weeks: [13, 14, 15, 16] },
  { slug: "llm", name: "LLM & Prompt Engineering", description: "Fonctionnement des LLM, Transformers, prompts et intégration d'API.", module: 5, weeks: [17, 18] },
  { slug: "rag", name: "RAG & recherche sémantique", description: "Embeddings, bases vectorielles, RAG évalué et agents.", module: 5, weeks: [19, 20] },
  { slug: "fastapi", name: "FastAPI", description: "Concevoir, valider, tester et documenter une API web.", module: 6, weeks: [21] },
  { slug: "docker", name: "Docker", description: "Conteneuriser une application et orchestrer plusieurs services.", module: 6, weeks: [22] },
  { slug: "mlops", name: "MLOps", description: "Tests, CI/CD, suivi d'expériences, monitoring et déploiement en production.", module: 6, weeks: [23, 24, 25, 26] },
];
