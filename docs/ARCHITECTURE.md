# Architecture (4.5)

Le code est écrit en modules ES, puis esbuild le regroupe en un seul fichier HTML
(`npm run build`). Les navigateurs bloquent les imports de modules depuis `file://`,
et les élèves ouvrent souvent le fichier par double-clic.

## Flux

```
saisie -> ui/actions.js -> state.js -> ui/refresh.js -> core/* -> ui/render-*.js -> DOM
énoncé -> ui/ai-box.js -> nlp/*   (renvoie des données, ne touche pas au DOM)
```

- `core/` n'accède pas au DOM : objets simples en entrée et en sortie, donc testable sous Node.
- `core/` et `nlp/` signalent les erreurs par des codes (`too_many_leaves`, `unknown_color`...).
  `i18n/messages.js` les traduit en texte, la logique ne contient aucun message.
- Une fraction est un couple `[bigint, bigint]` (`core/fraction.js`).
- `nlp/problem.js` renvoie `{ ask }`, `{ fail }` ou le problème lu. L'interface pose la question,
  récupère la réponse et relance l'analyse; rien n'est relu depuis la page.

## Modèle

- couleur: `{ ar, fr, symbol, count, hex }`
- étape: `{ type: "single", withReplacement }` ou `{ type: "simultaneous", size }`
- feuille: `{ index, counts, labels, stageCounts, factors, numerator, denominator }`
- événement: `{ name, condition, leafIndexes: Set<number>, note }`

Syntaxe des conditions (`core/conditions.js`): `R>=2`, `R=1 et V=1`, `V+J=0`, `a | b`,
`same`, `diff`, `mixed`, `seq:R,*,!V`. Dans `seq:`, chaque position est une étape de tirage;
pour un tirage simultané, une couleur correspond si elle figure parmi les boules prises.

## Interface

- `refresh()` reconstruit l'arbre et réévalue les événements; `redrawResults()` redessine sans reconstruire.
- Les clics passent par des tables indexées par `data-action` (`ui/actions.js`).
- La largeur des étiquettes vient d'une vraie mesure du texte (`ui/text-metrics.js`).
- `ui/router.js` gère les trois vues (accueil, guide, réglages) par le hash de l'URL et émet `viewchange`.

## Performance

Les effets sont décoratifs et se coupent dans les réglages. `fx/perf-watch.js` mesure le
temps des images après le chargement et coupe le fond ASCII sur les appareils lents.
Les cartes utilisent un simple `backdrop-filter: blur`; le verre à réfraction SVG n'est
utilisé que sur l'en-tête, le pied de page et les réglages.

## Limites

- Polices Google chargées depuis le réseau; pour un usage hors ligne, les héberger soi-même.
- Un seul sac, un seul jeu de couleurs. Pas de boules numérotées, de plusieurs boîtes ni de variables aléatoires.
- `fx/ascii-background.js`, `fx/pen-animation.js`, `fx/liquid-glass.js` et `fx/surface-glass.js`
  gardent des noms de variables très courts; ils ne sont pas couverts par les tests.
