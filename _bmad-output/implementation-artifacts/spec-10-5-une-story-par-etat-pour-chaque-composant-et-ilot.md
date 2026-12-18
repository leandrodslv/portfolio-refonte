---
title: 'Story 10.5 : Une story par état pour chaque composant et îlot'
type: 'feature'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
baseline_commit: '0807d1ffee60e1a7acd14f00490c7721b11f3c42'
review_loop_iteration: 0
context:
  - '{project-root}/docs/storybook.md'
  - '{project-root}/docs/TESTING-RULES.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** 14 éléments de `src/components/` et `src/islands/` n'ont aucune story et rien n'échoue quand on en ajoute un sans story ; le catalogue peut diverger du Site. `StatusMessage` ne vérifie pas son état `aria-live`, et le menu mobile n'a aucun test clavier.

**Approach:** Un test de couverture parcourt `src/components/` (hors `ui/`, déjà couvert par `stories.test.ts`) et `src/islands/` et échoue pour tout composant sans `*.stories.*`, sauf liste d'exceptions justifiée. Stories ajoutées pour `Navbar`, `Icone`, `PiedDePage`, `Hero` ; stories d'états et test clavier pour le menu mobile ; `aria-live` couvert pour `StatusMessage`.

## Boundaries & Constraints

**Always:** textes des stories dans `src/fixtures/` (FR+EN), jamais en dur ; fixtures de contenu typées par `SiteVue`, `HeroVue`, `PiedVue` ; aucune valeur de design en dur ; a11y en mode `error` ; tests `describe`/`it` en français ; chaque exception porte une raison écrite.

**Never:** story pour les sections de contenu (Projets, Parcours, Competences, Services, APropos, Contact), `Gabarit`, `Accueil`, `EssaiContenu`, `Compteur` : exceptions justifiées ; story pour sélecteur de Thème, Fenêtre de projet ou formulaire (n'existent pas, épopées 5 et 6) ; nouvelle dépendance ; JS client ajouté au Site ; toucher `ancien-portfolio/` ; committer ou pousser.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Composant sans story | `Nouveau.astro` hors exceptions | test rouge nommant `Nouveau` | liste tous les manquants |
| Exception périmée | entrée d'exception sans fichier ou avec story | test rouge nommant l'entrée | exige de la retirer |
| Exception sans raison | raison vide | test rouge | N/A |
| Menu mobile | Tab, Entrée, Espace sur le bouton ; Échap panneau ouvert | `aria-expanded` bascule ; Échap ferme et rend le focus au bouton | N/A |
| StatusMessage | `success` / `error` | `role="status"` / `role="alert"` | N/A |

</frozen-after-approval>

## Code Map

- `src/components/ui/stories.test.ts` -- modèle du test de couverture (ne couvre que `ui/`)
- `src/components/astro-storybook.test.ts` -- test des rendus Astro ; y rattacher ou voisiner le nouveau test
- `src/components/RobotsMeta.stories.tsx` -- modèle d'une story `X.astro?html` sans props
- `.storybook/astro-html.ts` -- plugin `?html` (sans props) et `?variants` (lit `X.variants.ts`, textes de `src/fixtures/kit-strings.ts`) ; rend du HTML statique : le `<script>` du composant ne s'exécute pas, donc `initialiserMenus()` est appelé dans la `play`
- `src/components/ui/stories-kit.tsx` -- `histoire`, `casCommuns`, `interaction` (userEvent/within), `Matrice` thèmes × langues
- `src/components/Navbar.astro`, `src/islands/menu.ts`, `src/islands/overlay.ts` -- menu mobile : `[data-menu-bouton]`, `[data-menu-panneau]`, `aria-expanded`, Échap et rendu du focus dans `overlay.ts`
- `src/components/Hero.astro`, `PiedDePage.astro`, `Icone.astro` -- props `{locale, hero}`, `{locale, pied, site}`, `{nom, taille}` ; images dans `src/assets/`
- `src/content/site.ts`, `accueil.ts`, `contact.ts` -- types `SiteVue`, `HeroVue`, `PiedVue` (jamais d'appel Sanity depuis une fixture)
- `src/islands/StatusMessage.stories.tsx`, `StatusMessage.tsx` -- stories FR/EN existantes ; `role` selon `kind`
- `docs/storybook.md`, `docs/TESTING-RULES.md` -- section Storybook à mettre à jour

## Tasks & Acceptance

**Execution:**
- [x] `src/fixtures/composants-vues.ts` -- fixtures FR+EN de `SiteVue`, `HeroVue`, `PiedVue` -- textes hors des stories
- [x] `src/components/Icone.stories.tsx` -- une story par nom d'icône et par taille -- catalogue des icônes
- [x] `src/components/PiedDePage.stories.tsx` et `Hero.stories.tsx` -- stories repos FR/EN dans les 3 Thèmes -- via le mécanisme de rendu avec props
- [x] `src/components/Navbar.stories.tsx` -- stories repos, focus, menu ouvert, menu fermé ; `play` : Tab, Entrée, Espace, Échap -- état et clavier du menu mobile
- [x] `src/islands/StatusMessage.stories.tsx` -- vérifier `role` et `aria-live` en `play` (status/alert)
- [x] `src/couverture-stories.test.ts` -- parcourt `src/components` (hors `ui/`) et `src/islands` ; liste `EXCEPTIONS` avec raison ; échoue pour manquant, exception périmée ou sans raison
- [x] `docs/storybook.md`, `docs/TESTING-RULES.md` -- règle de couverture et liste des exceptions

**Acceptance Criteria:**
- Given un composant sans story et hors exceptions, when `npm test` s'exécute, then le test nomme le composant
- Given le menu mobile, when `npm run test:stories` s'exécute, then Tab, Entrée, Espace et Échap sont vérifiés et axe passe
- Given `StatusMessage`, when ses stories sont revues, then les textes viennent des fixtures et `role="status"`/`"alert"` est vérifié
- Given le dépôt, when `npm test`, `npm run lint`, `npm run typecheck`, `npm run build-storybook` s'exécutent, then tout est vert

## Implementation Notes

## Spec Change Log

## Review Triage Log

- medium — patch — Stories d'icônes non reliées au catalogue (3 relecteurs) : une icône ajoutée à `Icone.astro` et `NOMS_ICONES` passe sans story.
- medium — patch — `rendreVues` et le refactor `rendreCas` sans test : un mélange FR/EN ou une mauvaise fixture passerait au vert.
- medium — patch — `lister` ignore les sous-dossiers : un composant imbriqué échappe au garde-fou central de la story.
- low — patch — Regex du catalogue avec repli sur `''` : test vide ou message trompeur.
- low — patch — Messages d'erreur « variantes » pour un fichier `.vues.ts`.
- low — patch — `toHaveTextContent(/\S/)` ne prouve pas que le texte vient des fixtures (exigé par la spec).
- low — patch — `aria-controls` écrit en dur (`menu-principal-pop-fr`) dans MenuFerme.
- medium — défaut déjà consigné — `test:stories` hors CI : prévu en story 10.6, déjà noté depuis la 11.4 ; aucune nouvelle entrée.
- false — Viewport Navbar non défini : `.storybook/preview.ts` fixe `viewport: mobile` pour toutes les stories.
- false — Typage de `definition['default']` : `npm run typecheck` passe.
- false — « docs : chaque îlot a une story par état » : texte antérieur à la 10.5.
- low (rejeté) — Hero à une seule story : aucun état propre ; ses boutons sont ceux du kit, déjà couverts.
- low (rejeté) — `color-contrast` désactivé sur PiedDePage : écart de fidélité consigné, même modèle que Button et Select.
- low (rejeté) — Exceptions des 6 Sections jugées trop faibles : décision de Léandro (périmètre « Visuels et interactifs »).
- low (rejeté) — Navbar : une seule des six cellules exercée au clavier : suffisant pour le contrat clavier, les six passent axe.
- low (rejeté) — Rejeu de `play` (écouteurs doublés), `afterEach` Échap inconditionnel, cache HMR du plugin, fixtures qui divergent du contenu Sanity : improbables en usage courant, correctif plus lourd qu'une correction directe.

## Design Notes

Le plugin `?variants` fournit des textes de kit, pas des vues de contenu : pour `Hero`, `PiedDePage` et `Navbar`, étendre `rendreVariantes` ou ajouter un chemin de rendu avec props venant de `composants-vues.ts`, sans toucher au rendu du kit.

## Verification

**Commands:**
- `npm test` -- expected: vert
- `npm run lint && npm run typecheck` -- expected: vert
- `npm run test:stories` -- expected: axe et clavier verts
- `npm run build-storybook` -- expected: build réussi

**Manual checks (if no CLI):**
- `npm run storybook` : menu mobile utilisable au clavier, 3 Thèmes, FR et EN
