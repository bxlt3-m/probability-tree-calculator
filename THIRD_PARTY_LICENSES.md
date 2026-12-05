# Third-party licenses

## Fonts (self-hosted, embedded in `dist/index.html`)

All fonts are licensed under the **SIL Open Font License 1.1** (https://openfontlicense.org).
Font files come from the [Fontsource](https://fontsource.org) npm packages.
The full license text and copyright notice of each font are in `licenses/fonts/`.

| Font | Used for | Copyright | License file |
| ---- | -------- | --------- | ------------ |
| Readex Pro (400, 500) | Body text, Arabic and Latin | The Readex Pro Project Authors | `licenses/fonts/readex-pro-OFL.txt` |
| Aref Ruqaa Ink (700) | Arabic headings | The Aref Ruqaa Project Authors | `licenses/fonts/aref-ruqaa-ink-OFL.txt` |
| Funnel Display (600) | Latin headings | The Funnel Project Authors | `licenses/fonts/funnel-display-OFL.txt` |
| Inter (400, 500) | Footer, Latin text | The Inter Project Authors | `licenses/fonts/inter-OFL.txt` |

The fonts are subsetted by Fontsource (Arabic and Latin ranges only) and converted to
base64 inside the HTML. They are not renamed or otherwise modified by this project.

## README assets

| Asset | Source | License |
| ----- | ------ | ------- |
| Icons in `docs/assets/icons/` | [Phosphor Icons](https://phosphoricons.com) (duotone set, recoloured) | MIT, text in `licenses/icons/phosphor-icons-MIT.txt` |
| Equation images in `docs/assets/math/` | rendered with [MathJax](https://www.mathjax.org) v3 | Apache 2.0 |
