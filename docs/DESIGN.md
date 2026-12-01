# Design (4.5)

Un cahier d'exercices à carreaux (Seyès) corrigé au stylo rouge.

## Couleurs

Papier `--bg`: `#F7F8FC` (clair), `#0E2A25` (sombre). Encre `--fg`: `#1B2A9E` (clair), claire en sombre.
Trait `--ln`: `#C5CBEF` (clair), vert atténué (sombre). Correction `#D4352A`, surlignage `#FFD93D`.
Fond ASCII: `#1F5A4B`, `#A9CFC0`, `#FFE27A`. Valeurs exactes dans `src/styles/tokens.css`.

## Typographie

Readex Pro pour le texte, Aref Ruqaa Ink et Funnel Display pour les titres, Inter pour les accents latins.

## Surfaces

En-tête, pied de page et réglages: verre liquide (réfraction SVG sous Chromium, flou ailleurs).
Grandes cartes: flou simple.

## Mouvement

Transitions entre les vues, stylo et gommes quand on réduit les fractions, interrupteurs à ressort dans les réglages.
Tout respecte `prefers-reduced-motion` et l'interrupteur « Animations ».

## Mobile

Testé de 320 à 430 px. Cibles tactiles d'au moins 40 px. Le fond ignore le toucher.

## CSS

`src/styles/manifest.json` donne l'ordre de la cascade: tokens, base, layout, header, calculator,
tree, ai-box, guide, settings, footer, effects, utilities.
