import type { ModuleDef } from "../types";

export const module1: ModuleDef = {
  number: 1,
  slug: "python",
  title: "Python & Programmation",
  description:
    "Acquérir les bases solides de la programmation avec Python : environnement de travail, syntaxe, structures de données, programmation orientée objet, fichiers et versionnement avec Git.",
  objectives: [
    "Installer et utiliser un environnement Python professionnel (VS Code, venv, pip)",
    "Écrire des programmes avec variables, conditions, boucles et fonctions",
    "Manipuler listes, dictionnaires et classes",
    "Gérer les erreurs et les fichiers",
    "Versionner son code avec Git et le publier sur GitHub",
  ],
  weeks: [
    {
      number: 1,
      title: "Environnement, variables et types",
      objective:
        "Installer un environnement de développement complet et écrire tes premiers programmes manipulant des variables et des types de données.",
      notions: [
        "Installation de Python, VS Code et du terminal",
        "Environnements virtuels (venv) et pip",
        "Variables, affectation, nommage",
        "Types : int, float, str, bool, None",
        "Entrées / sorties : input(), print(), f-strings",
        "Conversions de types",
      ],
      lessons: [
        {
          title: "Installation de l'environnement",
          summary:
            "Installer Python 3, VS Code et son extension Python, apprendre les commandes de base du terminal et créer un environnement virtuel.",
          resources: ["pyInterpreter", "pyVenv", "cs50p"],
        },
        {
          title: "Variables et types de données",
          summary:
            "Une variable est un nom qui pointe vers une valeur. Chaque valeur a un type (entier, décimal, texte, booléen) qui détermine les opérations possibles.",
          resources: ["pyIntro", "pyStdTypes", "cs50pW0", "kagglePython"],
        },
        {
          title: "Chaînes de caractères et entrées/sorties",
          summary:
            "Manipuler du texte (concaténation, méthodes, f-strings), lire une saisie utilisateur et afficher un résultat formaté.",
          resources: ["pyIntro", "pyIO", "cs50pW0"],
        },
      ],
      days: [
        {
          lesson: 0,
          learn: ["Comprendre l'écosystème Python", "Lire le chapitre « Using the Python Interpreter » : ce qu'est un interpréteur, la différence entre le mode interactif (REPL) et l'exécution d'un fichier .py."],
          practice: ["Installer Python, VS Code et créer un venv", "Installer Python 3, VS Code + extension Python. Créer un dossier `ai-path/`, y créer un environnement virtuel (`python -m venv .venv`), l'activer et installer un paquet avec pip (`pip install requests`). Exécuter un fichier `hello.py`."],
          wrap: ["Documenter son installation", "Écrire dans un fichier `SETUP.md` les commandes utilisées (création/activation du venv, pip install) et les problèmes rencontrés. Noter dans le journal ce que tu as appris."],
          criteria: ["`python --version` affiche une version 3.x", "Le venv s'active et `pip list` montre le paquet installé", "`hello.py` s'exécute depuis le terminal de VS Code"],
        },
        {
          lesson: 1,
          learn: ["Variables et types de base", "Lire « An Informal Introduction to Python » (nombres et texte). Retenir : affectation, int/float, opérateurs + - * / // % **, et la fonction type()."],
          practice: ["Exercices sur les nombres", "Écrire `calculs.py` : convertir des degrés Celsius en Fahrenheit, calculer l'aire d'un cercle, la moyenne de 3 notes, et le quotient/reste d'une division euclidienne. Afficher chaque type avec type()."],
          wrap: ["Fiche mémo des types", "Créer une fiche mémo (markdown) récapitulant les types int, float, str, bool, None avec un exemple pour chacun."],
        },
        {
          lesson: 2,
          learn: ["Chaînes de caractères", "Découvrir l'indexation, le slicing (`s[1:4]`), les méthodes `upper()`, `lower()`, `strip()`, `replace()`, `split()` et les f-strings."],
          practice: ["Manipuler du texte", "Écrire `texte.py` : demander un prénom et un nom avec input(), afficher les initiales, le nom complet en majuscules, le nombre de caractères et une phrase formatée avec une f-string."],
          wrap: ["Regarder la conférence CS50P semaine 0 (1re partie)", "Suivre la première moitié de la conférence CS50P « Functions, Variables » et noter 3 idées nouvelles."],
        },
        {
          lesson: 2,
          learn: ["Conversions de types et input()", "Comprendre que input() renvoie toujours une chaîne, et utiliser int(), float(), str(), bool(). Comprendre l'erreur ValueError lors d'une conversion impossible."],
          practice: ["Mini-calculatrice", "Écrire `calculatrice.py` : demander deux nombres et afficher somme, différence, produit, quotient (arrondi à 2 décimales). Tester avec des entiers et des décimaux."],
          wrap: ["Faire les problèmes CS50P semaine 0", "Résoudre au moins 2 problèmes de la Problem Set 0 de CS50P (ex. « Indoor Voice », « Making Faces »)."],
        },
        {
          lesson: 1,
          learn: ["Booléens et comparaisons", "Découvrir True/False, les opérateurs de comparaison (==, !=, <, >=) et logiques (and, or, not). Préparer la semaine 2 sur les conditions."],
          practice: ["Exercices Kaggle Learn Python (leçon 1)", "Suivre la leçon « Hello, Python » de Kaggle Learn et faire tous les exercices associés dans le notebook."],
          wrap: ["Ranger son dossier de travail", "Organiser `ai-path/semaine-01/` avec un fichier par exercice et un README listant ce que fait chaque script."],
        },
      ],
      wrap6: ["Bilan de la semaine 1", "Écrire l'entrée de journal hebdomadaire : ce qui est acquis, ce qui reste flou. Préparer les notions à revoir."],
      validation: [
        "Environnement Python + VS Code + venv fonctionnel",
        "Tous les scripts de la semaine s'exécutent sans erreur",
        "Évaluation hebdomadaire réussie (≥ 70 %)",
      ],
      practical: {
        instructions:
          "Sans consulter tes notes, écris `profil.py` : il demande le nom, l'année de naissance et la taille (en mètres) de l'utilisateur, puis affiche une phrase formatée avec son âge approximatif et sa taille en centimètres (entier).",
        criteria: [
          "Le script s'exécute sans erreur avec des entrées valides",
          "Les conversions int()/float() sont correctes",
          "L'affichage utilise une f-string",
          "Le code est lisible (noms de variables explicites)",
        ],
      },
      quiz: [
        { q: "Quel est le type de la valeur `3.0` en Python ?", options: ["int", "float", "str", "bool"], answer: 1, explanation: "Un nombre avec un point décimal est un float, même si sa partie décimale est nulle.", lesson: 1 },
        { q: "Que renvoie `input()` ?", options: ["Un int", "Un float", "Toujours une chaîne (str)", "Le type deviné automatiquement"], answer: 2, explanation: "input() renvoie toujours une chaîne. Il faut la convertir avec int() ou float() pour faire des calculs.", lesson: 2 },
        { q: "Que vaut `7 // 2` ?", options: ["3.5", "3", "4", "1"], answer: 1, explanation: "`//` est la division entière : elle renvoie la partie entière du quotient (3). Le reste s'obtient avec `%` (1).", lesson: 1 },
        { q: "À quoi sert un environnement virtuel (venv) ?", options: ["Accélérer Python", "Isoler les paquets d'un projet", "Créer une machine virtuelle", "Remplacer pip"], answer: 1, explanation: "Un venv isole les dépendances d'un projet pour éviter les conflits de versions entre projets.", lesson: 0 },
        { q: "Quel est le résultat de `f\"{2 + 3} ans\"` ?", options: ["\"{2 + 3} ans\"", "\"5 ans\"", "\"2 + 3 ans\"", "Une erreur"], answer: 1, explanation: "Dans une f-string, les expressions entre accolades sont évaluées puis insérées dans le texte.", lesson: 2 },
      ],
    },
    {
      number: 2,
      title: "Conditions, boucles et fonctions",
      objective:
        "Contrôler le déroulement d'un programme avec des conditions et des boucles, et organiser son code en fonctions réutilisables.",
      notions: [
        "if / elif / else",
        "Boucles while et for, range()",
        "break, continue",
        "Définir une fonction : paramètres, return, valeurs par défaut",
        "Portée des variables",
        "Décomposer un problème en fonctions",
      ],
      lessons: [
        {
          title: "Conditions",
          summary: "Exécuter du code seulement si une condition est vraie, avec if, elif et else, et combiner des conditions avec and / or / not.",
          resources: ["pyControlFlow", "cs50pW1"],
        },
        {
          title: "Boucles",
          summary: "Répéter des instructions : `while` tant qu'une condition est vraie, `for` pour parcourir une séquence ou un range().",
          resources: ["pyControlFlow", "cs50pW2"],
        },
        {
          title: "Fonctions",
          summary: "Une fonction regroupe des instructions sous un nom, reçoit des paramètres et renvoie un résultat avec return. Elle rend le code lisible et testable.",
          resources: ["pyControlFlow", "cs50pW0", "kagglePython"],
        },
      ],
      days: [
        {
          lesson: 0,
          learn: ["Les conditions if / elif / else", "Lire la section « if Statements » du tutoriel officiel et regarder la conférence CS50P « Conditionals »."],
          practice: ["Exercices de conditions", "Écrire : (1) un programme qui dit si un nombre est pair ou impair ; (2) un convertisseur de note /20 en mention (TB, B, AB, Passable, Insuffisant) ; (3) un test d'année bissextile."],
          wrap: ["Problèmes CS50P semaine 1", "Résoudre 2 problèmes de la Problem Set 1 (ex. « Deep Thought », « Meal Time »)."],
          criteria: ["Les 3 programmes gèrent tous les cas, y compris les cas limites (0, 20, 1900, 2000)", "Les conditions utilisent elif plutôt que des if imbriqués inutiles"],
        },
        {
          lesson: 1,
          learn: ["Les boucles for et while", "Lire « for Statements » et « The range() Function ». Comprendre quand préférer for (nombre d'itérations connu) ou while (condition d'arrêt)."],
          practice: ["Exercices de boucles", "Écrire : (1) la table de multiplication d'un nombre ; (2) la somme des entiers de 1 à n ; (3) un jeu « deviner le nombre » avec while et random.randint ; (4) FizzBuzz de 1 à 100."],
          wrap: ["Regarder CS50P « Loops »", "Suivre la conférence CS50P semaine 2 et noter les différences entre for et while."],
        },
        {
          lesson: 2,
          learn: ["Définir des fonctions", "Lire « Defining Functions » et « More on Defining Functions » : paramètres, return, valeurs par défaut, arguments nommés."],
          practice: ["Transformer ses scripts en fonctions", "Réécrire les exercices des jours 1 et 2 sous forme de fonctions (`est_pair(n)`, `mention(note)`, `table(n)`…) appelées depuis une fonction `main()`."],
          wrap: ["Fiche mémo fonctions", "Rédiger une fiche : différence entre paramètre et argument, print vs return, portée locale vs globale."],
        },
        {
          lesson: 2,
          learn: ["Kaggle Learn : Functions and Getting Help", "Suivre la leçon Kaggle « Functions and Getting Help » et découvrir help() et les docstrings."],
          practice: ["Exercices Kaggle Python (fonctions et booléens)", "Faire les exercices Kaggle des leçons « Functions » et « Booleans and Conditionals »."],
          wrap: ["Documenter ses fonctions", "Ajouter une docstring à chaque fonction écrite cette semaine."],
        },
        {
          lesson: 1,
          learn: ["break, continue et boucles imbriquées", "Comprendre break (sortir d'une boucle), continue (passer à l'itération suivante) et les boucles imbriquées."],
          practice: ["Mini-projet : menu en console", "Écrire un programme avec un menu en boucle (1. Convertir température, 2. Table de multiplication, 3. Quitter) qui appelle des fonctions et gère les choix invalides."],
          wrap: ["Problèmes CS50P semaine 2", "Résoudre 2 problèmes de la Problem Set 2 (ex. « camelCase », « Coke Machine »)."],
        },
      ],
      wrap6: ["Bilan de la semaine 2", "Journal : lister les erreurs fréquentes rencontrées (indentation, oubli de return, boucle infinie) et comment tu les as corrigées."],
      validation: [
        "Les exercices de conditions et boucles fonctionnent sur les cas limites",
        "Le menu en console est découpé en fonctions",
        "Évaluation hebdomadaire réussie (≥ 70 %)",
      ],
      practical: {
        instructions:
          "Écris une fonction `stats(n)` qui demande n notes à l'utilisateur (boucle), refuse les notes hors de [0, 20], puis renvoie la moyenne, la note min et la note max. Affiche le résultat depuis `main()`.",
        criteria: [
          "La fonction utilise une boucle et return",
          "Les notes invalides sont redemandées",
          "Min, max et moyenne sont corrects",
          "Pas de variable globale inutile",
        ],
      },
      quiz: [
        { q: "Combien de fois s'exécute `for i in range(2, 8, 2):` ?", options: ["3", "4", "6", "8"], answer: 0, explanation: "range(2, 8, 2) produit 2, 4, 6 (8 est exclu) : 3 itérations.", lesson: 1 },
        { q: "Que fait une fonction sans instruction `return` ?", options: ["Elle plante", "Elle renvoie 0", "Elle renvoie None", "Elle renvoie le dernier calcul"], answer: 2, explanation: "Une fonction sans return renvoie implicitement None.", lesson: 2 },
        { q: "Quelle instruction arrête immédiatement une boucle ?", options: ["continue", "break", "pass", "return False"], answer: 1, explanation: "break sort de la boucle ; continue passe seulement à l'itération suivante.", lesson: 1 },
        { q: "Si `x = 15`, qu'affiche `if x > 10: print('A') elif x > 5: print('B') else: print('C')` ?", options: ["A", "B", "A puis B", "C"], answer: 0, explanation: "Dès qu'une branche est vraie, les elif/else suivants sont ignorés.", lesson: 0 },
        { q: "Dans `def f(a, b=2):`, que vaut `f(5)` si la fonction renvoie `a * b` ?", options: ["5", "7", "10", "Erreur"], answer: 2, explanation: "b prend sa valeur par défaut 2, donc 5 * 2 = 10.", lesson: 2 },
      ],
    },
    {
      number: 3,
      title: "Listes, dictionnaires et programmation orientée objet",
      objective:
        "Stocker et manipuler des collections de données, puis modéliser des objets avec des classes.",
      notions: [
        "Listes : indexation, slicing, méthodes, compréhensions",
        "Tuples et ensembles",
        "Dictionnaires : clés, valeurs, parcours",
        "Classes, objets, attributs, méthodes, __init__",
        "Encapsulation et héritage (bases)",
      ],
      lessons: [
        {
          title: "Listes, tuples et ensembles",
          summary: "Les listes stockent des séquences modifiables ; les tuples sont immuables ; les ensembles stockent des éléments uniques.",
          resources: ["pyDataStructures", "kagglePython"],
        },
        {
          title: "Dictionnaires",
          summary: "Un dictionnaire associe des clés à des valeurs. C'est la structure idéale pour représenter un enregistrement (ex. une tâche).",
          resources: ["pyDataStructures", "kagglePython"],
        },
        {
          title: "Programmation orientée objet",
          summary: "Une classe est un modèle ; un objet en est une instance. On regroupe données (attributs) et comportements (méthodes).",
          resources: ["pyClasses", "cs50pW8"],
        },
      ],
      days: [
        {
          lesson: 0,
          learn: ["Les listes", "Lire « More on Lists » : append, insert, remove, pop, sort, len, indexation négative et slicing."],
          practice: ["Exercices sur les listes", "Écrire des fonctions : moyenne d'une liste, maximum sans max(), suppression des doublons en gardant l'ordre, inversion d'une liste, fusion de deux listes triées."],
          wrap: ["Kaggle : Lists", "Faire la leçon et les exercices Kaggle « Lists »."],
        },
        {
          lesson: 0,
          learn: ["Compréhensions de listes, tuples et ensembles", "Lire « List Comprehensions », « Tuples and Sequences » et « Sets »."],
          practice: ["Exercices de compréhensions", "Réécrire 5 boucles en compréhensions : carrés, nombres pairs, longueur des mots, filtrage de notes ≥ 10, aplatissement d'une liste de listes."],
          wrap: ["Kaggle : Loops and List Comprehensions", "Faire la leçon et les exercices Kaggle correspondants."],
        },
        {
          lesson: 1,
          learn: ["Les dictionnaires", "Lire « Dictionaries » et « Looping Techniques » : accès, get(), items(), keys(), values(), ajout et suppression."],
          practice: ["Exercices sur les dictionnaires", "Écrire : (1) un compteur de mots dans un texte ; (2) un annuaire (ajout, recherche, suppression) ; (3) une liste de tâches représentée par une liste de dictionnaires, avec filtrage des tâches terminées."],
          wrap: ["Kaggle : Strings and Dictionaries", "Faire la leçon et les exercices Kaggle « Strings and Dictionaries »."],
        },
        {
          lesson: 2,
          learn: ["Classes et objets", "Lire « Classes » (sections 9.3 à 9.5) et regarder la conférence CS50P « Object-Oriented Programming »."],
          practice: ["Créer ses premières classes", "Créer une classe `CompteBancaire` (titulaire, solde, deposer(), retirer() refusant un solde négatif, __str__) et une classe `Tache` (titre, priorité, terminee, terminer())."],
          wrap: ["Fiche mémo POO", "Rédiger une fiche : classe, instance, attribut, méthode, self, __init__, __str__."],
        },
        {
          lesson: 2,
          learn: ["Héritage et encapsulation", "Comprendre l'héritage (`class Enfant(Parent)`), super(), et la convention `_attribut` pour les attributs internes."],
          practice: ["Modéliser une liste de tâches en POO", "Créer une classe `GestionnaireTaches` qui stocke des objets `Tache` et offre ajouter(), terminer(id), lister(filtre). Ce code servira de base au projet du module."],
          wrap: ["Problèmes CS50P semaine 8", "Résoudre 1 problème de la Problem Set 8 (ex. « Cookie Jar »)."],
        },
      ],
      wrap6: ["Bilan de la semaine 3", "Journal : quand utiliser une liste, un dictionnaire ou une classe ? Écrire ta réponse avec un exemple pour chacun."],
      validation: [
        "Les exercices listes/dictionnaires sont terminés",
        "Les classes Tache et GestionnaireTaches fonctionnent",
        "Évaluation hebdomadaire réussie (≥ 70 %)",
      ],
      practical: {
        instructions:
          "Crée une classe `Bibliotheque` qui gère des livres (dictionnaires avec titre, auteur, année, disponible). Méthodes : ajouter(livre), emprunter(titre), rendre(titre), livres_par_auteur(auteur) (compréhension de liste).",
        criteria: [
          "La classe a un __init__ et des méthodes cohérentes",
          "Emprunter un livre indisponible est refusé proprement",
          "livres_par_auteur utilise une compréhension de liste",
          "Un petit script de démonstration appelle chaque méthode",
        ],
      },
      quiz: [
        { q: "Que vaut `[1, 2, 3, 4][1:3]` ?", options: ["[1, 2]", "[2, 3]", "[2, 3, 4]", "[1, 2, 3]"], answer: 1, explanation: "Le slicing inclut l'indice de début (1) et exclut l'indice de fin (3).", lesson: 0 },
        { q: "Quelle méthode renvoie une valeur par défaut si la clé n'existe pas dans un dictionnaire ?", options: ["d[cle]", "d.get(cle, defaut)", "d.find(cle)", "d.value(cle)"], answer: 1, explanation: "d.get(cle, defaut) évite une KeyError en renvoyant la valeur par défaut.", lesson: 1 },
        { q: "Quel est le rôle de `__init__` dans une classe ?", options: ["Supprimer l'objet", "Initialiser les attributs d'une nouvelle instance", "Afficher l'objet", "Importer la classe"], answer: 1, explanation: "__init__ est appelé à la création de l'objet pour initialiser ses attributs.", lesson: 2 },
        { q: "Que produit `[x * 2 for x in range(4) if x % 2 == 0]` ?", options: ["[0, 4]", "[0, 2, 4, 6]", "[2, 6]", "[0, 1, 2, 3]"], answer: 0, explanation: "On garde x = 0 et x = 2 (pairs), puis on les double : [0, 4].", lesson: 0 },
        { q: "Quelle structure garantit l'unicité de ses éléments ?", options: ["list", "tuple", "set", "dict (valeurs)"], answer: 2, explanation: "Un set ne contient jamais deux fois le même élément.", lesson: 0 },
      ],
    },
    {
      number: 4,
      title: "Erreurs, fichiers, Git et projet final",
      objective:
        "Rendre ses programmes robustes, persister des données dans des fichiers, versionner son code avec Git/GitHub et livrer le projet du module.",
      notions: [
        "Exceptions : try / except / else / finally, raise",
        "Lecture et écriture de fichiers texte, CSV et JSON",
        "pathlib et with",
        "Git : init, add, commit, log, branches",
        "GitHub : dépôt distant, push, README",
      ],
      lessons: [
        {
          title: "Gestion des erreurs",
          summary: "Anticiper les erreurs avec try/except, lever ses propres exceptions et garder un programme utilisable même en cas d'entrée invalide.",
          resources: ["pyErrors", "cs50pW3"],
        },
        {
          title: "Manipulation de fichiers",
          summary: "Lire et écrire des fichiers avec `with open(...)`, utiliser les formats CSV et JSON pour sauvegarder des données structurées.",
          resources: ["pyIO", "pyJson", "pyCsv", "pyPathlib", "cs50pW6"],
        },
        {
          title: "Git et GitHub",
          summary: "Git enregistre l'historique de ton code ; GitHub l'héberge en ligne. Indispensable pour tout développeur et pour ton portfolio.",
          resources: ["gitBookFr", "gitInstall", "gitRepo", "gitBranches", "ghSetupGit", "ghHelloWorld"],
        },
      ],
      days: [
        {
          lesson: 0,
          learn: ["Les exceptions", "Lire « Errors and Exceptions » et regarder la conférence CS50P « Exceptions »."],
          practice: ["Rendre ses programmes robustes", "Reprendre la calculatrice et le menu en console : gérer ValueError (saisie non numérique) et ZeroDivisionError ; écrire une fonction `demander_entier(message)` qui redemande tant que la saisie est invalide."],
          wrap: ["Problèmes CS50P semaine 3", "Résoudre 2 problèmes de la Problem Set 3 (ex. « Fuel Gauge », « Felipe's Taqueria »)."],
        },
        {
          lesson: 1,
          learn: ["Lire et écrire des fichiers", "Lire « Reading and Writing Files » et « Saving structured data with json ». Comprendre `with` et les modes 'r', 'w', 'a'."],
          practice: ["Persister des données", "Ajouter à `GestionnaireTaches` les méthodes sauvegarder(chemin) et charger(chemin) en JSON. Écrire aussi un export CSV des tâches avec le module csv."],
          wrap: ["Fiche mémo fichiers", "Résumer : open/with, modes, json.dump/json.load, csv.reader/csv.writer, pathlib.Path."],
        },
        {
          lesson: 2,
          learn: ["Les bases de Git", "Lire dans Pro Git (FR) : Installation de Git, Démarrer un dépôt Git. Configurer user.name et user.email."],
          practice: ["Versionner ses exercices", "Initialiser un dépôt Git dans `ai-path/`, ajouter un .gitignore (venv, __pycache__), faire au moins 5 commits cohérents, consulter `git log` et `git diff`."],
          wrap: ["Créer son compte GitHub et publier", "Suivre le guide GitHub « Hello World », créer un dépôt distant et y pousser `ai-path/` (git remote add, git push)."],
          criteria: ["`git log` montre au moins 5 commits avec des messages clairs", "Le dépôt est visible sur GitHub", "Le venv n'est pas versionné"],
        },
        {
          lesson: 2,
          learn: ["Branches et GitHub flow", "Lire « Les branches en bref » et le guide « GitHub flow »."],
          practice: ["Projet : démarrer l'application de gestion de tâches", "Créer le dépôt `task-manager`, structurer le code (modèle Tache, gestionnaire, stockage JSON, interface console). Implémenter : ajouter, lister, terminer, supprimer."],
          wrap: ["README du projet", "Rédiger le README : description, installation, utilisation, captures de la console."],
        },
        {
          lesson: 1,
          learn: ["Tests simples avec assert", "Découvrir `assert` et le module unittest pour vérifier qu'une fonction donne le bon résultat."],
          practice: ["Projet : finaliser l'application", "Ajouter priorités, filtres (terminées / à faire), sauvegarde automatique en JSON, gestion des erreurs de saisie et 3 tests unitaires."],
          wrap: ["Publier le projet", "Pousser le projet sur GitHub sur une branche, ouvrir une pull request vers main et la fusionner."],
        },
      ],
      wrap6: ["Bilan du module 1", "Mettre à jour la fiche du projet dans AI PATH (lien GitHub, difficultés), puis écrire le bilan du module dans le journal."],
      validation: [
        "Le gestionnaire de tâches fonctionne et sauvegarde en JSON",
        "Le code est sur GitHub avec un README",
        "Évaluation hebdomadaire et examen du module réussis",
      ],
      practical: {
        instructions:
          "Écris un script qui lit un fichier `notes.csv` (nom, note), ignore les lignes invalides avec try/except, calcule la moyenne et écrit un résumé dans `resultat.json`. Versionne-le avec Git.",
        criteria: [
          "Le fichier CSV est lu avec le module csv et `with`",
          "Les lignes invalides ne font pas planter le programme",
          "Le JSON produit est valide",
          "Au moins 2 commits Git avec messages clairs",
        ],
      },
      quiz: [
        { q: "Quel bloc s'exécute toujours, qu'il y ait une exception ou non ?", options: ["try", "except", "else", "finally"], answer: 3, explanation: "finally s'exécute dans tous les cas : idéal pour libérer des ressources.", lesson: 0 },
        { q: "Pourquoi utiliser `with open(...) as f:` ?", options: ["C'est plus rapide", "Le fichier est fermé automatiquement", "Pour lire du JSON uniquement", "Pour créer un dossier"], answer: 1, explanation: "Le gestionnaire de contexte with ferme le fichier même si une erreur survient.", lesson: 1 },
        { q: "Quelle commande enregistre un instantané des fichiers indexés dans Git ?", options: ["git add", "git commit", "git push", "git status"], answer: 1, explanation: "git add indexe, git commit enregistre l'instantané, git push l'envoie sur GitHub.", lesson: 2 },
        { q: "Quel mode d'ouverture ajoute du texte à la fin d'un fichier existant ?", options: ["'r'", "'w'", "'a'", "'x'"], answer: 2, explanation: "'a' (append) ajoute à la fin ; 'w' écrase le contenu.", lesson: 1 },
        { q: "Que fait `json.load(f)` ?", options: ["Écrit un objet Python en JSON", "Lit un fichier JSON et renvoie un objet Python", "Vérifie la syntaxe JSON", "Convertit en CSV"], answer: 1, explanation: "json.load lit un fichier ; json.dump écrit dans un fichier.", lesson: 1 },
      ],
    },
  ],
  exam: {
    title: "Examen du module 1 — Python & Programmation",
    description: "Synthèse des 4 semaines : syntaxe, structures de données, POO, fichiers et Git.",
    practical: {
      instructions:
        "Présente ton application de gestion de tâches : elle doit permettre d'ajouter, lister, filtrer, terminer et supprimer des tâches, avec sauvegarde JSON, gestion d'erreurs et code publié sur GitHub.",
      criteria: [
        "Toutes les fonctionnalités demandées marchent",
        "Le code est organisé en classes et fonctions",
        "Les erreurs de saisie sont gérées",
        "Le dépôt GitHub contient un README clair",
        "Au moins 3 tests unitaires passent",
      ],
    },
  },
};
