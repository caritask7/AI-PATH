# Ressources pédagogiques — vérification

Toutes les ressources sont centralisées dans `src/content/resources.ts` et associées aux leçons de chaque semaine.

**Vérification effectuée le 30/11/2026** : chaque URL a été requêtée (redirections suivies) et le titre de la page
contrôlé. Les URLs redirigées ont été remplacées par leur adresse finale (ex. tutoriels PyTorch → `docs.pytorch.org`,
documentation Claude → `platform.claude.com`, Docker → `docs.docker.com/learn`).

| Source | Statut |
| --- | --- |
| Python Docs, CS50P, Pro Git, GitHub Docs, NumPy, pandas, Matplotlib, PostgreSQL, scikit-learn, Google ML Crash Course, PyTorch, Hugging Face, Jay Alammar, arXiv, Sentence Transformers, Chroma, FastAPI, Docker, MLflow, pytest, GitHub Actions, Made With ML, Streamlit, Anthropic / Claude Docs | ✅ HTTP 200, titre conforme |
| Kaggle Learn, Khan Academy | ⚠️ HTTP 200 mais page protégée par un captcha anti-robot : l'existence de la page est vérifiée, pas son contenu. URLs officielles et stables des cours. |

Liens retirés car non vérifiables depuis l'environnement de développement : Pydantic, Gradio, SQLBolt, seaborn,
Prometheus, Evidently, fournisseurs cloud. Le test `tests/unit/curriculum.test.ts` garantit que chaque URL est en
HTTPS et unique.
