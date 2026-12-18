---
title: 'Story 10.7 : Documentation et règle de livraison'
type: 'chore'
created: '2026-12-18'
status: 'done'
route: 'oneshot'
baseline_commit: 'a484e9d945e3e373db9af32dc2143bb2989c42f1'
review_loop_iteration: 0
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `docs/storybook.md` décrit chaque mécanisme mais n'a pas de mode d'emploi en tête (commande, structure, ajout d'un état, composant `.astro`), et aucune règle de livraison n'exige les stories d'états ni leur test a11y au vert ; `README.md` ne renvoie pas vers la doc.

**Approach:** Ajouter en tête de `docs/storybook.md` un mode d'emploi court qui renvoie aux sections détaillées, ajouter la règle de livraison à `CLAUDE.md` et `docs/TESTING-RULES.md`, et faire renvoyer `README.md` vers `docs/storybook.md`. Aucun code.

</frozen-after-approval>

## Implementation Notes

Fichiers : `docs/storybook.md` (section « Mode d'emploi » en tête, qui renvoie aux sections détaillées), `CLAUDE.md` (règle de livraison dans « Tests et qualité »), `docs/TESTING-RULES.md`, `README.md` (lien vers `docs/storybook.md`). Aucun code.

## Review Triage Log

- medium — patch — Commandes différentes dans les trois copies de la règle (`CLAUDE.md` n'exigeait pas `npm test`, qui porte le test de couverture) : alignées, `docs/storybook.md` fait référence.
- low — patch — « story » employé au sens BMAD et au sens Storybook : reformulé (« story BMAD », « stories Storybook »).
- low — patch — Titres `Kit UI/`, `Composants/`, `Islands/` présentés comme une règle alors que `RobotsMeta` utilise `Components/` : présentés comme convention non contrôlée ; « dans `src/components/` » corrigé pour les îlots.
- low — patch — Section îlots mince : renvoi vers `Navbar.stories.tsx` et `StatusMessage.stories.tsx`.
- medium — patch — Porte de sortie a11y contradictoire : reformulée selon la pratique réelle (dernier recours, commentaire de la story, consigné dans `docs/ajustements-visuels.md` pour la fidélité visuelle).
- low — patch — Portée de la règle et exceptions non dites : « change son rendu (structure, texte ou style) » et renvoi à `EXCEPTIONS`. Prérequis `npx playwright install chromium` ajouté.
- low (rejeté) — Mode d'emploi qui répète les sections détaillées : voulu par le critère d'acceptation (marche à suivre en un endroit), il renvoie aux sections.
- low (rejeté) — Modèle de PR, hook pre-commit pour `test:stories` : hors périmètre ; la CI l'impose déjà par `ci-ok`.
