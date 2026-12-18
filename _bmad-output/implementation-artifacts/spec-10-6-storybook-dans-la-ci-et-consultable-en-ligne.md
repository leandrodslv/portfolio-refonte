---
title: 'Story 10.6 : Storybook dans la CI et consultable en ligne'
type: 'feature'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
baseline_commit: 'b5648c75e43e1e82f3bf1eefdde1f4e509c82712'
review_loop_iteration: 0
context:
  - '{project-root}/docs/ci.md'
  - '{project-root}/docs/storybook.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `npm run test:stories` (axe, clavier, 3 Thèmes × 2 Langues) ne tourne qu'en local : un composant peut casser l'accessibilité sans bloquer la fusion. Le catalogue n'est consultable que sur la machine de Léandro.

**Approach:** Un job CI exécute `test:stories` et devient requis par `ci-ok`. Un workflow dédié déploie `build-storybook` sur GitHub Pages à chaque push sur `dev`, avec `noindex`, un `robots.txt` restrictif et l'adresse dans `README.md`.

## Boundaries & Constraints

**Always:** actions GitHub épinglées par SHA (comme `ci.yml`) ; `permissions: pages: write` et `id-token: write` sur le seul job de déploiement, `contents: read` ailleurs ; aucun secret ni variable d'environnement dans le build Storybook ; gratuit uniquement (AD-16) ; docs en français ; tests `describe`/`it` en français.

**Never:** comparaison visuelle des stories (reportée, voir `deferred-work.md`) ; modifier la visibilité du dépôt (public, vérifié) ; nouvelle dépendance ; toucher `ancien-portfolio/` ; committer ou pousser.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| PR avec story en violation axe | story cassée | job `stories` rouge, `ci-ok` rouge | N/A |
| Job oublié | nouveau job hors `needs` de `ci-ok` | `src/ci.test.ts` rouge (existant) | nomme le job |
| Fusion dans `dev` | push sur `dev` | workflow Pages déploie le build | échec visible, `ci-ok` non concerné |
| Build publié | `index.html`, `iframe.html` | `<meta name="robots" content="noindex">` et `robots.txt` `Disallow: /` | test sur le build |
| Build publié | fichiers du build | aucun nom de variable ni secret | test rouge sinon |

</frozen-after-approval>

## Code Map

- `.github/workflows/ci.yml` -- job `build-storybook` modèle ; `ci-ok.needs` ; l'étape `npx playwright install --with-deps chromium` du job `e2e`
- `src/ci.test.ts` -- exige que chaque job soit dans `needs` ; ajouter le nouveau job à `ci-ok`
- `vitest.stories.config.ts`, `package.json` (`test:stories`) -- exécution navigateur Chromium
- `.storybook/main.ts` -- `staticDirs` pour `robots.txt` ; `.storybook/preview-head.html` pour la meta noindex
- `docs/ci.md`, `docs/storybook.md`, `README.md` -- tableau des jobs, section publication, adresse `https://leandrodslv.github.io/portfolio-refonte/`
- `.gitignore` -- `storybook-static/` déjà ignoré

## Tasks & Acceptance

**Execution:**
- [x] `.github/workflows/ci.yml` -- job `stories` (checkout, node, `npm ci`, install Chromium, `npm run test:stories`) ajouté à `ci-ok.needs`
- [x] `.github/workflows/storybook-pages.yml` -- push sur `dev` : build puis déploiement Pages (`configure-pages`, `upload-pages-artifact`, `deploy-pages`), permissions limitées au job de déploiement, concurrence sans annulation
- [x] `.storybook/main.ts` et `.storybook/public/robots.txt`, `.storybook/preview-head.html` -- noindex et `Disallow: /`
- [x] `src/storybook-publication.test.ts` -- vérifie le workflow Pages (déclencheur `dev`, permissions, SHA épinglés, aucun `secrets.`), la meta noindex, le `robots.txt`, et `stories` dans `ci-ok`
- [x] `docs/ci.md`, `docs/storybook.md`, `README.md` -- job `stories`, publication, adresse, visibilité vérifiée (public, 2026-12-18), limite connue : `robots.txt` d'un site de projet Pages n'est pas à la racine du domaine, donc `noindex` est le contrôle effectif

**Acceptance Criteria:**
- Given une PR, when la CI s'exécute, then le job `stories` tourne et `ci-ok` en dépend
- Given une fusion dans `dev`, when le workflow Pages s'exécute, then Storybook est déployé et son adresse figure dans `README.md`
- Given le build publié, when je l'inspecte, then `noindex` et `robots.txt` sont présents et aucun secret n'y figure
- Given le dépôt, when `npm test`, `npm run lint`, `npm run typecheck`, `npm run build-storybook` s'exécutent, then tout est vert

## Implementation Notes

## Spec Change Log

## Review Triage Log

- medium — patch — Le test du build publié (noindex, `robots.txt`, secrets) est ignoré en CI par `skipIf` : le critère « build publié » n'est jamais vérifié (3 relecteurs). Le scan de secrets ne lit que `iframe.html`.
- low — patch — `configure-pages` inutile pour Storybook et risque de 403 avec `contents: read` seul.
- low — patch — Pas de `workflow_dispatch` pour rejouer un déploiement, pas de `timeout-minutes`.
- maybe-false — vérifié à l'activation de Pages — La règle de l'environnement `github-pages` peut refuser un déploiement depuis `dev` : à contrôler et à corriger par réglage du dépôt.
- low (rejeté) — Déploiement non conditionné à `ci-ok` : `dev` n'est alimenté que par des PR dont `ci-ok` est requis.
- low (rejeté) — Tests de workflow par regex plutôt que par parseur YAML : même style que `src/ci.test.ts`, relu en PR.
- low (rejeté) — `persist-credentials: false`, cache Playwright, doublon de build, artefact de trace du job `stories` : cohérent avec les autres jobs de `ci.yml`, gain négligeable.
- low (rejeté) — `robots.txt` « inutile » : exigé par la story, limite consignée dans les docs.
- low (rejeté) — URL et date en dur dans la doc ; justification du caractère public du catalogue : le dépôt est public et le catalogue n'expose que ce que le dépôt publie déjà.
- low (rejeté) — Pin SHA non contrôlé dans `ci.yml`, regex `ci-ok` fragile : déjà couvert par `src/ci.test.ts`.
- defer-non-retenu — Un test canari (story à violation axe connue) prouverait que le job `stories` bloque : inutile ici, le job exécute les 160 tests de stories, visibles dans les logs de la PR.

## Design Notes

GitHub Pages sert un site de projet sous `/portfolio-refonte/` : le robots.txt n'est pas lu par les moteurs à cet emplacement, d'où la meta `noindex` comme contrôle réel. L'activation de Pages (source : GitHub Actions) est un réglage du dépôt, faite par Léandro ou par l'agent principal avec son accord, jamais par le workflow.

## Verification

**Commands:**
- `npm test` -- expected: vert
- `npm run lint && npm run typecheck` -- expected: vert
- `npm run test:stories` -- expected: vert
- `npm run build-storybook` -- expected: build réussi, `storybook-static/robots.txt` présent

**Manual checks (if no CLI):**
- Après fusion dans `dev` : le workflow Pages est vert et l'adresse publiée s'ouvre
