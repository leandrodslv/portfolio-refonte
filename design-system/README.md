# Design system — portfolio

Documente l'**existant** (DA, UI, UX inchangées pour l'instant).

- `tokens.css` : primitives + tokens sémantiques des 3 thèmes (Pop, Terminal, Wireframe).
- Source : `../ancien-portfolio/src/styles/theme.js` et les composants.

## Points à valider avec Léandro
- Police : aucune police personnalisée trouvée (système uniquement). Intentionnel ?
- Les couleurs Tailwind (pink-400, etc.) sont résolues en hex ; vérifier à l'œil.
- Hors tokens : valeurs ponctuelles (#ff00ff, #00ff00, #0000ff…) probablement des easter eggs (mode « party »).

## Composants
L'inventaire des composants (variantes, états, échelles, points de rupture, écarts à valider) est dans [`components.md`](components.md), source de vérité du kit.

## Composants livrés
Les primitives Astro sont dans `src/components/ui/` (stories 11.2 à 11.4), chacune avec ses stories Storybook. La page Fondations de Storybook est générée depuis `tokens.css`.

## À faire ensuite
1. Export `tokens.json` + variables Figma, parité des tokens (story 4.4).
2. Rattachement composant par composant Figma vers code (Code Connect, story 4.4).
3. Règle de réutilisation du kit (story 11.5).

Règles pour les agents qui lisent le fichier Figma (MCP) : [`figma-rules.md`](figma-rules.md).
