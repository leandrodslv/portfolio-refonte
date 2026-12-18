# Storybook

Storybook rend les îlots avec Preact, comme la production (AD-7 : alias `react` et `react-dom` vers `preact/compat`).

## Alias

L'alias est défini une seule fois dans `config/preact-alias.mjs`. Il est lu par `astro.config.mjs`, `vitest.config.ts` et `.storybook/main.ts`. `tsconfig.json` ne peut pas importer ce fichier : ses `paths` et son `jsxImportSource` sont donc recopiés, et `src/islands/preact.test.tsx` échoue s'ils divergent.

Les îlots continuent d'importer depuis `react`. Le framework Storybook est `@storybook/preact-vite`.

## Barre d'outils, fixtures et tests

La barre d'outils propose le Thème (`data-theme`), la Langue FR/EN (`lang`) et deux largeurs, mobile 320 px et bureau. Les textes des stories viennent de `src/fixtures/ui-strings.ts`, typées sur `UiStrings` : aucune chaîne littérale dans une story. Pour ajouter un texte, déclarer sa clé dans `CleStory` et ses deux langues.

`npm run test:stories` exécute chaque story dans Chromium (addon-vitest) : il échoue sur une violation axe (`a11y.test: 'error'`) ou sur un défilement horizontal à 320 px. Il est séparé de `npm test` car il lance un navigateur ; il tourne dans la CI par le job `stories`, requis par `ci-ok`.

## Composants `.astro`

Un composant `.astro` sans props s'affiche par HTML pré-rendu (AD-19) : `import html from './Composant.astro?html'`. Le plugin vit dans `.storybook/astro-html.ts`.

## Composants de contenu et îlots (story 10.5)

`import rendus from './X.astro?vues'` rend un composant `.astro` qui reçoit des vues de contenu (`SiteVue`, `HeroVue`, `PiedVue`), en FR et EN, avec son CSS. Le plugin lit le fichier frère `X.vues.ts` (une fonction par état, qui reçoit `VuesComposants` et renvoie `{ props, slots }`) et `src/fixtures/composants-vues.ts` (textes FR/EN, jamais d'appel Sanity). Le rendu du kit (`?variants`) ne change pas. Les stories utilisent `histoire` : matrice 3 Thèmes × 2 Langues.

Le `<script>` d'un composant n'est pas exécuté dans le HTML pré-rendu : la story `Navbar` appelle `initialiserMenus()` dans sa `play`. Ses états sont repos, focus, menu fermé, menu ouvert, et `Clavier` vérifie Tab, Entrée, Espace et Échap (focus rendu au bouton). `StatusMessage` vérifie `role="status"` (succès) et `role="alert"` (erreur), qui portent l'annonce `aria-live`.

Le contrôle `landmark-unique` est désactivé pour Hero, Navbar et PiedDePage : la matrice répète le même repère six fois sur une page, il est unique sur le Site. Le contrôle `color-contrast` est désactivé pour PiedDePage (opacité de fidélité, voir `docs/ajustements-visuels.md`).

`src/couverture-stories.test.ts` (dans `npm test`) parcourt `src/components/` (hors `ui/`, couvert par `stories.test.ts`) et `src/islands/`. Il échoue, en nommant le composant, si un `.astro` ou `.tsx` n'a pas de `*.stories.*` et n'est pas dans la liste `EXCEPTIONS` ; il échoue aussi pour une exception périmée (fichier absent ou story ajoutée) ou sans raison écrite. Exceptions : `Accueil`, `Gabarit`, `EssaiContenu`, `Compteur` et les six Sections de contenu (Projets, Parcours, Competences, Services, APropos, Contact), chacune avec sa raison dans le fichier. Le sélecteur de Thème, la Fenêtre de projet et le formulaire n'existent pas encore (épopées 5 et 6) : leurs stories viendront avec eux. Un nom d'icône ajouté à `Icone.astro` doit l'être aussi dans `Icone.vues.ts`, sinon le même test échoue.

## Primitives du kit (`src/components/ui/`)

Chaque primitive a deux fichiers frères :

- `X.variants.ts` : une fonction par variante ou état, qui reçoit les textes (`src/fixtures/kit-strings.ts`, FR/EN, avec `t.long(cle)` pour le texte allongé de 30 %) et renvoie `{ props, slots }` ;
- `X.stories.tsx` : une story par variante (`histoire`), les cas communs (`casCommuns` : bureau, tablette, texte long à 200 %, contraste renforcé, couleurs forcées) et, pour les éléments interactifs, survol et focus (`interaction`).

`import rendus from './X.astro?variants'` rend chaque variante en FR et en EN, avec le CSS du composant. Chaque story affiche une matrice 3 Thèmes × 2 Langues ; les identifiants sont suffixés pour rester uniques. Le zoom de texte à 200 % se règle dans la barre d'outils (viewport de 640 px, soit un écran de 1280 px zoomé). `prefers-contrast: more` et `forced-colors: active` sont émulés par le navigateur de test (CDP Chromium) ; en Storybook interactif, l'émulation n'est pas disponible : utiliser l'émulation de rendu des outils du navigateur.

`src/components/ui/stories.test.ts` (dans `npm test`) échoue si une primitive n'a pas son fichier de variantes ou de stories, ou si une variante déclarée n'a pas sa story.

Écarts de contraste Terminal conservés par fidélité : le contrôle `color-contrast` est désactivé dans les stories Button et Select (voir `docs/ajustements-visuels.md`).

## Page Fondations (`src/fondations/`)

`Fondations/Tokens` affiche chaque token de `design-system/tokens.css` avec sa valeur résolue dans les trois Thèmes, côte à côte : chaque Thème a son propre bloc `data-theme`, quel que soit le Thème choisi dans la barre d'outils. La liste n'est jamais recopiée : la story importe `tokens.css?raw` et la page le lit avec `src/styles/tokens-lecture.ts`.

Ce module est la lecture structurée de `tokens.css`, partagée par la page et par `kit.test.ts` (contrastes) : `lireTokens` (`:root`, blocs `[data-theme="…"]` exacts et surcharges `@media`), `classer`, `resoudre` (y compris les `var()` à l'intérieur d'une valeur), `valeurToken`, `contrastePaire` et `PAIRES`. D'autres tests (`design-system.test.ts`, la vérification des tokens cités dans `kit.test.ts`) lisent encore le fichier par expression régulière. Le module importe `postcss` : il est réservé à Storybook et aux tests, jamais au Site.

`classer` range chaque token dans une des 8 catégories (couleur, ombre, bordure, durée, espacement, typographie, dimension, effet) selon son nom ; la première règle qui correspond l'emporte. `src/fondations/fondations.test.tsx` échoue si :

- un token n'a pas de catégorie : ajouter une règle dans `classer` ou renommer le token selon les préfixes existants ;
- un token sémantique manque dans un Thème : le message nomme le Thème et le token ;
- un token n'est pas affiché exactement une fois par Thème, ou un bloc n'affiche pas la valeur résolue de son propre Thème ;
- une surcharge `@media` n'est pas affichée, ou sa condition n'a pas de libellé FR et EN dans `textesFondations.preferences.conditions`.

Les tokens de `:root` qui citent un autre token (`--focus-color: var(--text)`) sont redéclarés dans chaque bloc : sans cela, le navigateur les calcule sur `<html>`, avec le Thème de la barre d'outils. La section « Préférences d'accessibilité » liste les valeurs des blocs `forced-colors`, `prefers-contrast: more` et `prefers-reduced-motion`. La langue suit la barre d'outils.

Les textes de la page sont dans `textesFondations` (`src/fixtures/ui-strings.ts`, FR et EN). Les tokens gardent l'ordre du fichier, pour que les échelles se lisent dans l'ordre. Les durées, dimensions et effets n'ont pas d'échantillon animé ou visuel : seule leur valeur est affichée.

## Règle de composition

Toute story ou correction qui touche l'interface (`fix/*` compris) réutilise une primitive du kit ou, à défaut, l'ajoute au kit : entrée dans `design-system/components.md`, fichier `X.variants.ts` et `X.stories.tsx`. Elle ne crée jamais de composant d'interface en double : une correction se fait à un seul endroit. `design-system/README.md` renvoie vers `components.md`, source de vérité du kit.

## Publication en ligne (story 10.6)

Adresse : https://leandrodslv.github.io/portfolio-refonte/

Le workflow `.github/workflows/storybook-pages.yml` construit `build-storybook` et le déploie sur GitHub Pages à chaque push sur `dev`. Les permissions `pages: write` et `id-token: write` ne sont données qu'au job de déploiement ; le build n'a accès à aucun secret ni variable. Deux réglages du dépôt sont faits à la main, jamais par le workflow : la source de Pages (« GitHub Actions », Settings > Pages) et la règle de branches de l'environnement `github-pages`, qui doit autoriser `dev` en plus de `main` (Settings > Environments). Sans la seconde, le déploiement depuis `dev` est refusé. `workflow_dispatch` permet de rejouer un déploiement raté. Le dépôt est public (vérifié le 2026-12-18), donc le catalogue publié l'est aussi.

Le catalogue n'a pas vocation à être indexé : `.storybook/preview-head.html` et `.storybook/manager-head.html` ajoutent `<meta name="robots" content="noindex">` à `iframe.html` et `index.html`, et `.storybook/public/robots.txt` (`Disallow: /`) est copié dans le build.

Limite connue : un site de projet Pages est servi sous `/portfolio-refonte/`, et les moteurs ne lisent que le `robots.txt` à la racine du domaine. Le `robots.txt` publié est donc sans effet ; la meta `noindex` est le contrôle effectif.

`src/storybook-publication.test.ts` vérifie le workflow (déclencheur, permissions, SHA épinglés, aucun secret), la meta, le `robots.txt` et la présence de `stories` dans `ci-ok` ; il inspecte aussi le build (meta, `robots.txt`, absence de nom de secret dans les `.html`, `.js` et `.json`) : il est ignoré en local sans build, et obligatoire quand `STORYBOOK_BUILD_REQUIS=1`, positionné par le job `build-storybook` de la CI et par le workflow Pages.

## Compatibilité Preact des bibliothèques React-only

À compléter avant le premier usage d'une bibliothèque dans un îlot.

| Bibliothèque | Usage prévu           | Compatibilité Preact                                                                | Vérification                                         |
| ------------ | --------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------- |
| ALTCHA       | formulaire de contact | widget en composant web (`altcha`), sans dépendance à React : compatible            | à confirmer par un test au premier usage             |
| Animation    | îlots animés (AD-7)   | animations de décor en CSS ; toute bibliothèque est chargée dans l'îlot qui l'exige | compatibilité `preact/compat` à vérifier avant usage |
