/**
 * Registre des ressources pédagogiques.
 *
 * Chaque URL a été vérifiée le 2026-11-30 (HTTP 200 + titre de page contrôlé).
 * Exception : les pages Kaggle Learn et Khan Academy renvoient HTTP 200 mais
 * protègent leur contenu par un captcha anti-robot ; l'existence de la page est
 * vérifiée, pas son contenu. Voir docs/RESOURCES.md.
 */
export type ResourceKind = "doc" | "course" | "video" | "article";

export interface Resource {
  title: string;
  url: string;
  source: string;
  kind: ResourceKind;
}

const r = (title: string, url: string, source: string, kind: ResourceKind): Resource => ({
  title,
  url,
  source,
  kind,
});

export const RESOURCES = {
  // ---------- Python ----------
  pyTutorial: r("Le tutoriel Python officiel", "https://docs.python.org/3/tutorial/index.html", "Python Docs", "doc"),
  pyInterpreter: r("Utiliser l'interpréteur Python", "https://docs.python.org/3/tutorial/interpreter.html", "Python Docs", "doc"),
  pyIntro: r("Introduction informelle à Python", "https://docs.python.org/3/tutorial/introduction.html", "Python Docs", "doc"),
  pyControlFlow: r("Structures de contrôle (if, for, fonctions)", "https://docs.python.org/3/tutorial/controlflow.html", "Python Docs", "doc"),
  pyDataStructures: r("Structures de données (listes, dictionnaires)", "https://docs.python.org/3/tutorial/datastructures.html", "Python Docs", "doc"),
  pyClasses: r("Classes", "https://docs.python.org/3/tutorial/classes.html", "Python Docs", "doc"),
  pyErrors: r("Erreurs et exceptions", "https://docs.python.org/3/tutorial/errors.html", "Python Docs", "doc"),
  pyIO: r("Entrées et sorties, fichiers", "https://docs.python.org/3/tutorial/inputoutput.html", "Python Docs", "doc"),
  pyModules: r("Modules", "https://docs.python.org/3/tutorial/modules.html", "Python Docs", "doc"),
  pyVenv: r("Environnements virtuels et paquets", "https://docs.python.org/3/tutorial/venv.html", "Python Docs", "doc"),
  pyStdTypes: r("Types natifs", "https://docs.python.org/3/builtins/stdtypes.html", "Python Docs", "doc"),
  pyBuiltins: r("Fonctions natives", "https://docs.python.org/3/builtins/functions.html", "Python Docs", "doc"),
  pyFunctional: r("Programmation fonctionnelle (HOWTO)", "https://docs.python.org/3/howto/functional.html", "Python Docs", "doc"),
  pyJson: r("Module json", "https://docs.python.org/3/library/json.html", "Python Docs", "doc"),
  pyPathlib: r("Module pathlib", "https://docs.python.org/3/library/pathlib.html", "Python Docs", "doc"),
  pyCsv: r("Module csv", "https://docs.python.org/3/library/csv.html", "Python Docs", "doc"),
  pySqlite: r("Module sqlite3", "https://docs.python.org/3/library/sqlite3.html", "Python Docs", "doc"),
  pyUnittest: r("Module unittest", "https://docs.python.org/3/library/unittest.html", "Python Docs", "doc"),
  cs50p: r("CS50's Introduction to Programming with Python", "https://cs50.harvard.edu/python/", "Harvard CS50", "course"),
  cs50pW0: r("CS50P — Semaine 0 : Fonctions, variables", "https://cs50.harvard.edu/python/weeks/0/", "Harvard CS50", "video"),
  cs50pW1: r("CS50P — Semaine 1 : Conditions", "https://cs50.harvard.edu/python/weeks/1/", "Harvard CS50", "video"),
  cs50pW2: r("CS50P — Semaine 2 : Boucles", "https://cs50.harvard.edu/python/weeks/2/", "Harvard CS50", "video"),
  cs50pW3: r("CS50P — Semaine 3 : Exceptions", "https://cs50.harvard.edu/python/weeks/3/", "Harvard CS50", "video"),
  cs50pW4: r("CS50P — Semaine 4 : Bibliothèques", "https://cs50.harvard.edu/python/weeks/4/", "Harvard CS50", "video"),
  cs50pW5: r("CS50P — Semaine 5 : Tests unitaires", "https://cs50.harvard.edu/python/weeks/5/", "Harvard CS50", "video"),
  cs50pW6: r("CS50P — Semaine 6 : Fichiers", "https://cs50.harvard.edu/python/weeks/6/", "Harvard CS50", "video"),
  cs50pW7: r("CS50P — Semaine 7 : Expressions régulières", "https://cs50.harvard.edu/python/weeks/7/", "Harvard CS50", "video"),
  cs50pW8: r("CS50P — Semaine 8 : Programmation orientée objet", "https://cs50.harvard.edu/python/weeks/8/", "Harvard CS50", "video"),
  kagglePython: r("Kaggle Learn — Python", "https://www.kaggle.com/learn/python", "Kaggle Learn", "course"),
  gitBookFr: r("Pro Git (livre en français)", "https://git-scm.com/book/fr/v2", "git-scm.com", "doc"),
  gitInstall: r("Pro Git — Installation de Git", "https://git-scm.com/book/fr/v2/D%C3%A9marrage-rapide-Installation-de-Git", "git-scm.com", "doc"),
  gitRepo: r("Pro Git — Démarrer un dépôt Git", "https://git-scm.com/book/fr/v2/Les-bases-de-Git-D%C3%A9marrer-un-d%C3%A9p%C3%B4t-Git", "git-scm.com", "doc"),
  gitBranches: r("Pro Git — Les branches en bref", "https://git-scm.com/book/fr/v2/Les-branches-avec-Git-Les-branches-en-bref", "git-scm.com", "doc"),
  ghHelloWorld: r("GitHub — Hello World", "https://docs.github.com/en/get-started/using-github/hello-world", "GitHub Docs", "doc"),
  ghSetupGit: r("GitHub — Set up Git", "https://docs.github.com/en/get-started/git-basics/set-up-git", "GitHub Docs", "doc"),
  ghFlow: r("GitHub flow", "https://docs.github.com/en/get-started/using-github/github-flow", "GitHub Docs", "doc"),

  // ---------- Data ----------
  npBeginners: r("NumPy : les bases absolues", "https://numpy.org/doc/stable/user/absolute_beginners.html", "NumPy Docs", "doc"),
  npQuickstart: r("NumPy quickstart", "https://numpy.org/doc/stable/user/quickstart.html", "NumPy Docs", "doc"),
  npIndexing: r("NumPy — Indexation", "https://numpy.org/doc/stable/user/basics.indexing.html", "NumPy Docs", "doc"),
  npBroadcasting: r("NumPy — Broadcasting", "https://numpy.org/doc/stable/user/basics.broadcasting.html", "NumPy Docs", "doc"),
  pdIntro: r("pandas — Tutoriels de démarrage", "https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html", "pandas Docs", "doc"),
  pd10min: r("10 minutes avec pandas", "https://pandas.pydata.org/docs/user_guide/10min.html", "pandas Docs", "doc"),
  pdIndexing: r("pandas — Sélection des données", "https://pandas.pydata.org/docs/user_guide/indexing.html", "pandas Docs", "doc"),
  pdMissing: r("pandas — Données manquantes", "https://pandas.pydata.org/docs/user_guide/missing_data.html", "pandas Docs", "doc"),
  pdGroupby: r("pandas — Group by", "https://pandas.pydata.org/docs/user_guide/groupby.html", "pandas Docs", "doc"),
  pdMerge: r("pandas — Fusion et jointures", "https://pandas.pydata.org/docs/user_guide/merging.html", "pandas Docs", "doc"),
  pdStats: r("pandas — Statistiques descriptives", "https://pandas.pydata.org/docs/getting_started/intro_tutorials/06_calculate_statistics.html", "pandas Docs", "doc"),
  pdPlot: r("pandas — Créer des graphiques", "https://pandas.pydata.org/docs/getting_started/intro_tutorials/04_plotting.html", "pandas Docs", "doc"),
  kagglePandas: r("Kaggle Learn — Pandas", "https://www.kaggle.com/learn/pandas", "Kaggle Learn", "course"),
  kaggleCleaning: r("Kaggle Learn — Data Cleaning", "https://www.kaggle.com/learn/data-cleaning", "Kaggle Learn", "course"),
  kaggleViz: r("Kaggle Learn — Data Visualization", "https://www.kaggle.com/learn/data-visualization", "Kaggle Learn", "course"),
  kaggleSql: r("Kaggle Learn — Intro to SQL", "https://www.kaggle.com/learn/intro-to-sql", "Kaggle Learn", "course"),
  kaggleAdvSql: r("Kaggle Learn — Advanced SQL", "https://www.kaggle.com/learn/advanced-sql", "Kaggle Learn", "course"),
  mplQuickstart: r("Matplotlib — Quick start", "https://matplotlib.org/stable/users/explain/quick_start.html", "Matplotlib Docs", "doc"),
  mplPyplot: r("Matplotlib — Tutoriel pyplot", "https://matplotlib.org/stable/tutorials/pyplot.html", "Matplotlib Docs", "doc"),
  khanStats: r("Khan Academy — Statistiques et probabilités", "https://www.khanacademy.org/math/statistics-probability", "Khan Academy", "course"),
  khanLinAlg: r("Khan Academy — Algèbre linéaire", "https://www.khanacademy.org/math/linear-algebra", "Khan Academy", "course"),
  b1bLinAlg: r("3Blue1Brown — Essence of Linear Algebra", "https://www.3blue1brown.com/topics/linear-algebra", "3Blue1Brown", "video"),
  pgTutorial: r("PostgreSQL — Tutoriel", "https://www.postgresql.org/docs/current/tutorial.html", "PostgreSQL Docs", "doc"),
  pgSelect: r("PostgreSQL — Interroger une table", "https://www.postgresql.org/docs/current/tutorial-select.html", "PostgreSQL Docs", "doc"),
  pgJoin: r("PostgreSQL — Jointures", "https://www.postgresql.org/docs/current/tutorial-join.html", "PostgreSQL Docs", "doc"),
  pgAgg: r("PostgreSQL — Fonctions d'agrégation", "https://www.postgresql.org/docs/current/tutorial-agg.html", "PostgreSQL Docs", "doc"),

  // ---------- Machine Learning ----------
  skGettingStarted: r("scikit-learn — Getting Started", "https://scikit-learn.org/stable/getting_started.html", "scikit-learn Docs", "doc"),
  skUserGuide: r("scikit-learn — User Guide", "https://scikit-learn.org/stable/user_guide.html", "scikit-learn Docs", "doc"),
  skLinear: r("scikit-learn — Modèles linéaires", "https://scikit-learn.org/stable/modules/linear_model.html", "scikit-learn Docs", "doc"),
  skTree: r("scikit-learn — Arbres de décision", "https://scikit-learn.org/stable/modules/tree.html", "scikit-learn Docs", "doc"),
  skEnsemble: r("scikit-learn — Ensembles (Random Forest, boosting)", "https://scikit-learn.org/stable/modules/ensemble.html", "scikit-learn Docs", "doc"),
  skClustering: r("scikit-learn — Clustering", "https://scikit-learn.org/stable/modules/clustering.html", "scikit-learn Docs", "doc"),
  skDecomposition: r("scikit-learn — Décomposition (PCA)", "https://scikit-learn.org/stable/modules/decomposition.html", "scikit-learn Docs", "doc"),
  skMetrics: r("scikit-learn — Métriques d'évaluation", "https://scikit-learn.org/stable/modules/model_evaluation.html", "scikit-learn Docs", "doc"),
  skCrossVal: r("scikit-learn — Validation croisée", "https://scikit-learn.org/stable/modules/cross_validation.html", "scikit-learn Docs", "doc"),
  skGridSearch: r("scikit-learn — Optimisation des hyperparamètres", "https://scikit-learn.org/stable/modules/grid_search.html", "scikit-learn Docs", "doc"),
  skPreprocessing: r("scikit-learn — Prétraitement", "https://scikit-learn.org/stable/modules/preprocessing.html", "scikit-learn Docs", "doc"),
  skPipelines: r("scikit-learn — Pipelines", "https://scikit-learn.org/stable/modules/compose.html", "scikit-learn Docs", "doc"),
  skNeighbors: r("scikit-learn — Plus proches voisins", "https://scikit-learn.org/stable/modules/neighbors.html", "scikit-learn Docs", "doc"),
  skSvm: r("scikit-learn — SVM", "https://scikit-learn.org/stable/modules/svm.html", "scikit-learn Docs", "doc"),
  kaggleIntroMl: r("Kaggle Learn — Intro to Machine Learning", "https://www.kaggle.com/learn/intro-to-machine-learning", "Kaggle Learn", "course"),
  kaggleInterMl: r("Kaggle Learn — Intermediate Machine Learning", "https://www.kaggle.com/learn/intermediate-machine-learning", "Kaggle Learn", "course"),
  kaggleFeatures: r("Kaggle Learn — Feature Engineering", "https://www.kaggle.com/learn/feature-engineering", "Kaggle Learn", "course"),
  mlcc: r("Google Machine Learning Crash Course", "https://developers.google.com/machine-learning/crash-course", "Google", "course"),
  mlccLinear: r("MLCC — Régression linéaire", "https://developers.google.com/machine-learning/crash-course/linear-regression", "Google", "course"),
  mlccLogistic: r("MLCC — Régression logistique", "https://developers.google.com/machine-learning/crash-course/logistic-regression", "Google", "course"),
  mlccClassification: r("MLCC — Classification", "https://developers.google.com/machine-learning/crash-course/classification", "Google", "course"),
  mlccOverfitting: r("MLCC — Généralisation et surapprentissage", "https://developers.google.com/machine-learning/crash-course/overfitting", "Google", "course"),
  mlccNeural: r("MLCC — Réseaux de neurones", "https://developers.google.com/machine-learning/crash-course/neural-networks", "Google", "course"),
  mlccEmbeddings: r("MLCC — Embeddings", "https://developers.google.com/machine-learning/crash-course/embeddings", "Google", "course"),

  // ---------- Deep Learning ----------
  b1bNeural: r("3Blue1Brown — Neural Networks", "https://www.3blue1brown.com/topics/neural-networks", "3Blue1Brown", "video"),
  ptInstall: r("PyTorch — Installation locale", "https://pytorch.org/get-started/locally/", "PyTorch", "doc"),
  ptBasics: r("PyTorch — Learn the Basics", "https://docs.pytorch.org/tutorials/beginner/basics/intro.html", "PyTorch Tutorials", "doc"),
  ptTensors: r("PyTorch — Tensors", "https://docs.pytorch.org/tutorials/beginner/basics/tensorqs_tutorial.html", "PyTorch Tutorials", "doc"),
  ptData: r("PyTorch — Datasets & DataLoaders", "https://docs.pytorch.org/tutorials/beginner/basics/data_tutorial.html", "PyTorch Tutorials", "doc"),
  ptModel: r("PyTorch — Construire un réseau de neurones", "https://docs.pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html", "PyTorch Tutorials", "doc"),
  ptAutograd: r("PyTorch — Différentiation automatique (autograd)", "https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html", "PyTorch Tutorials", "doc"),
  ptOptim: r("PyTorch — Optimiser les paramètres", "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html", "PyTorch Tutorials", "doc"),
  ptSaveLoad: r("PyTorch — Sauvegarder et charger un modèle", "https://docs.pytorch.org/tutorials/beginner/basics/saveloadrun_tutorial.html", "PyTorch Tutorials", "doc"),
  ptCifar: r("PyTorch — Entraîner un classifieur (CIFAR-10)", "https://docs.pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html", "PyTorch Tutorials", "doc"),
  ptTransfer: r("PyTorch — Transfer Learning en vision", "https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html", "PyTorch Tutorials", "doc"),
  kaggleDl: r("Kaggle Learn — Intro to Deep Learning", "https://www.kaggle.com/learn/intro-to-deep-learning", "Kaggle Learn", "course"),
  kaggleCv: r("Kaggle Learn — Computer Vision", "https://www.kaggle.com/learn/computer-vision", "Kaggle Learn", "course"),
  hfCvCourse: r("Hugging Face — Computer Vision Course", "https://huggingface.co/learn/computer-vision-course/unit0/welcome/welcome", "Hugging Face Learn", "course"),

  // ---------- AI Engineering ----------
  hfLearn: r("Hugging Face Learn", "https://huggingface.co/learn", "Hugging Face Learn", "course"),
  hfLlmCourse: r("Hugging Face — LLM Course : introduction", "https://huggingface.co/learn/llm-course/chapter1/1", "Hugging Face Learn", "course"),
  hfHowTransformers: r("Hugging Face — Comment fonctionnent les Transformers", "https://huggingface.co/learn/llm-course/chapter1/4", "Hugging Face Learn", "course"),
  hfUsingTransformers: r("Hugging Face — Utiliser 🤗 Transformers", "https://huggingface.co/learn/llm-course/chapter2/1", "Hugging Face Learn", "course"),
  hfTokenizers: r("Hugging Face — Les tokenizers", "https://huggingface.co/learn/llm-course/chapter6/1", "Hugging Face Learn", "course"),
  hfTransformersDocs: r("🤗 Transformers — Documentation", "https://huggingface.co/docs/transformers/index", "Hugging Face Docs", "doc"),
  hfPipeline: r("🤗 Transformers — Pipeline", "https://huggingface.co/docs/transformers/pipeline_tutorial", "Hugging Face Docs", "doc"),
  hfDatasets: r("🤗 Datasets — Documentation", "https://huggingface.co/docs/datasets/index", "Hugging Face Docs", "doc"),
  hfCookbook: r("Hugging Face — Open-Source AI Cookbook", "https://huggingface.co/learn/cookbook/index", "Hugging Face Learn", "course"),
  hfAdvancedRag: r("Hugging Face Cookbook — Advanced RAG", "https://huggingface.co/learn/cookbook/advanced_rag", "Hugging Face Learn", "article"),
  hfAgentsCourse: r("Hugging Face — AI Agents Course", "https://huggingface.co/learn/agents-course/unit0/introduction", "Hugging Face Learn", "course"),
  hfAgentsUnit1: r("Hugging Face — Introduction aux agents", "https://huggingface.co/learn/agents-course/unit1/introduction", "Hugging Face Learn", "course"),
  illustratedTransformer: r("The Illustrated Transformer", "https://jalammar.github.io/illustrated-transformer/", "Jay Alammar", "article"),
  attentionPaper: r("Attention Is All You Need (article fondateur)", "https://arxiv.org/abs/1706.03762", "arXiv", "article"),
  claudePrompting: r("Prompt engineering — vue d'ensemble", "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview", "Claude Docs", "doc"),
  claudeApi: r("API Claude — vue d'ensemble", "https://platform.claude.com/docs/en/api/overview", "Claude Docs", "doc"),
  claudeEmbeddings: r("Embeddings — guide", "https://platform.claude.com/docs/en/build-with-claude/embeddings", "Claude Docs", "doc"),
  claudeToolUse: r("Tool use (appel d'outils)", "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview", "Claude Docs", "doc"),
  anthropicAgents: r("Building effective agents", "https://www.anthropic.com/research/building-effective-agents", "Anthropic", "article"),
  anthropicContextualRetrieval: r("Contextual retrieval", "https://www.anthropic.com/research/contextual-retrieval", "Anthropic", "article"),
  sbert: r("Sentence Transformers — Documentation", "https://sbert.net/", "SBERT", "doc"),
  sbertQuickstart: r("Sentence Transformers — Quickstart", "https://sbert.net/docs/quickstart.html", "SBERT", "doc"),
  chroma: r("Chroma — Introduction", "https://docs.trychroma.com/docs/overview/introduction", "Chroma Docs", "doc"),

  // ---------- MLOps ----------
  fastapiTutorial: r("FastAPI — Tutoriel", "https://fastapi.tiangolo.com/tutorial/", "FastAPI Docs", "doc"),
  fastapiFirstSteps: r("FastAPI — Premiers pas", "https://fastapi.tiangolo.com/tutorial/first-steps/", "FastAPI Docs", "doc"),
  fastapiPathParams: r("FastAPI — Paramètres de chemin", "https://fastapi.tiangolo.com/tutorial/path-params/", "FastAPI Docs", "doc"),
  fastapiBody: r("FastAPI — Corps de requête", "https://fastapi.tiangolo.com/tutorial/body/", "FastAPI Docs", "doc"),
  fastapiTesting: r("FastAPI — Tests", "https://fastapi.tiangolo.com/tutorial/testing/", "FastAPI Docs", "doc"),
  fastapiDocker: r("FastAPI dans des conteneurs Docker", "https://fastapi.tiangolo.com/deployment/docker/", "FastAPI Docs", "doc"),
  dockerLearn: r("Docker — Learn", "https://docs.docker.com/learn/", "Docker Docs", "doc"),
  dockerContainer: r("Docker — Qu'est-ce qu'un conteneur ?", "https://docs.docker.com/learn/content/what-is-a-container/", "Docker Docs", "doc"),
  dockerWorkshop: r("Docker — Get started with containers", "https://docs.docker.com/learn/paths/get-started-with-docker-containers/", "Docker Docs", "course"),
  dockerfile: r("Docker — Dockerfile overview", "https://docs.docker.com/build/concepts/dockerfile/", "Docker Docs", "doc"),
  dockerCompose: r("Docker Compose — Quickstart", "https://docs.docker.com/compose/gettingstarted/", "Docker Docs", "doc"),
  mlflow: r("MLflow — Documentation", "https://mlflow.org/docs/latest/index.html", "MLflow Docs", "doc"),
  mlflowTracking: r("MLflow — Experiment tracking", "https://mlflow.org/docs/latest/ml/tracking/", "MLflow Docs", "doc"),
  mlflowQuickstart: r("MLflow — Tracking quickstart", "https://mlflow.org/docs/latest/ml/tracking/quickstart/", "MLflow Docs", "doc"),
  pytest: r("pytest — Get Started", "https://docs.pytest.org/en/stable/getting-started.html", "pytest Docs", "doc"),
  pytestFixtures: r("pytest — Fixtures", "https://docs.pytest.org/en/stable/how-to/fixtures.html", "pytest Docs", "doc"),
  ghActions: r("GitHub Actions — Documentation", "https://docs.github.com/en/actions", "GitHub Docs", "doc"),
  ghActionsQuickstart: r("GitHub Actions — Quickstart", "https://docs.github.com/en/actions/get-started/quickstart", "GitHub Docs", "doc"),
  ghActionsPython: r("GitHub Actions — Build & test Python", "https://docs.github.com/en/actions/tutorials/build-and-test-code/python", "GitHub Docs", "doc"),
  madeWithMl: r("Made With ML (MLOps)", "https://madewithml.com/", "Made With ML", "course"),
  streamlit: r("Streamlit — Get started", "https://docs.streamlit.io/get-started", "Streamlit Docs", "doc"),
  hfSpaces: r("Hugging Face Spaces — Vue d'ensemble", "https://huggingface.co/docs/hub/spaces-overview", "Hugging Face Docs", "doc"),
  hfSpacesDocker: r("Hugging Face Spaces — Docker", "https://huggingface.co/docs/hub/spaces-sdks-docker", "Hugging Face Docs", "doc"),
} as const satisfies Record<string, Resource>;

export type ResourceKey = keyof typeof RESOURCES;

export function resolveResources(keys: readonly ResourceKey[]): Resource[] {
  return keys.map((k) => RESOURCES[k]);
}
