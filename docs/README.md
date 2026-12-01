# Documentation — index et tri

> Mis à jour le 2026-11-16. **Règle de tri** : un doc reste dans `docs/` s'il décrit
> **l'état courant ou une décision applicable**. Ce qui est remplacé, périmé ou purement
> analytique est descendu en dessous. Rien n'est supprimé : tout reste consultable.

## À lire systématiquement (au démarrage d'une session)

| Doc | Rôle |
|---|---|
| [`../CONTEXT.md`](../CONTEXT.md) | état courant + journal des sessions (exigé par `CLAUDE.md`) |
| [`../SUMMARY.md`](../SUMMARY.md) | vue haute du projet (exigé par `CLAUDE.md`) |
| [`flows-etats.md`](flows-etats.md) | **checklist d'acceptation visuelle** : tous les flux, ce que chaque écran affiche, ses états (chargement / vide / erreur / succès / hors-ligne) avec les textes exacts, le thème attendu, la cascade des calques |
| [`palette.md`](palette.md) | **source de vérité des couleurs** (jour/nuit, mapping vers les variables CSS, exceptions) |
| [`agent-playbook-mobile.md`](agent-playbook-mobile.md) | pipeline build/APK release, boucle de vérification émulateur, **catalogue des bugs diagnostiqués**, pièges de publication |
| [`../CLAUDE.md`](../CLAUDE.md) | commandes, architecture backend/frontend, conventions de code |

## À lire quand la feature concernée bouge

| Doc | Concerné |
|---|---|
| [`architecture.md`](architecture.md) | endpoints, schémas, services, formules |
| [`spec-refaire-blendcalculator-etat-2026-08-15.md`](spec-refaire-blendcalculator-etat-2026-08-15.md) | calculateur E85 / mélange (version **en vigueur**) |
| [`app-android-utilisation.md`](app-android-utilisation.md) | permissions de l'APK, captures de tests, modes local/serveur (utile Play Store) |
| [`plan-seo-llm.md`](plan-seo-llm.md) | travail **non fait** : `robots.txt`, `llms.txt`, pages FAQ |
| [`TODO.md`](TODO.md) | checklist priorisée des corrections/ features |

## `etudes/` — contexte analytique, non exécutoire

Ce sont des études qui ont **justifié** des choix, pas des spécifications à implémenter.
Elles ne doivent plus être lues comme l'état de l'app.

- [`etudes/market-study-android.md`](etudes/market-study-android.md) — étude de marché, canal Play Store, budget
- [`etudes/e85-community-research.md`](etudes/e85-community-research.md) — recherche communauté E85 France
- [`etudes/gap-analysis.md`](etudes/gap-analysis.md) — idées d'amélioration (les idées retenues sont devenues des specs)
- [`etudes/strategie-partage.md`](etudes/strategie-partage.md) — stratégie de partage / don

## `archive/` — remplacé, à ne plus appliquer

- [`archive/spec-refaire-blendcalculator-etat-2026-04-26.md`](archive/spec-refaire-blendcalculator-etat-2026-04-26.md)
  → remplacée par la spec du 2026-08-15 (style d'affichage d'avril conservé, logique d'août).
- [`archive/plan-grade-e85-saisonnier.md`](archive/plan-grade-e85-saisonnier.md)
  → **décision inverse appliquée** : E85 = 85 % fixe toute l'année, pas de saisonnalité du grade,
  pas d'affichage de grade dans le calculateur.
- [`archive/spec-alerte-froid-et-filtre-e85.md`](archive/spec-alerte-froid-et-filtre-e85.md)
  → **alerte froid supprimée le 2026-12-01** (feature jugée inutile). Seule la partie « filtre E85
  des stations » de cette spec est encore en vigueur ; « À la pompe » a sa propre implémentation.

## Contrôle automatisé associé

`python3 scripts/audit-palette-classes.py` (racine du repo) → doit afficher `anomalies: 0`.
C'est la garde-fou qui empêche une couleur hors palette de réapparaître dans un `className`.
