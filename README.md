<p align="center">
  <img src="docs/assets/logo.webp#gh-light-mode-only" alt="Logo: a probability tree with one red leaf" width="104">
  <img src="docs/assets/logo-dark.webp#gh-dark-mode-only" alt="Logo: a probability tree with one red leaf" width="104">
</p>

<h1 align="center">probability-tree-calculator</h1>

<p align="center">
  <b>حاسبة شجرة الاحتمالات</b> · <b>Calculatrice d’arbre de probabilités</b><br>
  Describe a bag of balls and a few draws. Get the tree, every probability as an exact fraction, and the working written out.
</p>

<p align="center">
  <img src="docs/assets/badges/license.svg" alt="License: MIT">
  <img src="docs/assets/badges/tests.svg" alt="Tests: 20 passing">
  <img src="docs/assets/badges/deps.svg" alt="Runtime dependencies: 0">
  <img src="docs/assets/badges/build.svg" alt="Build: single HTML file">
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#the-maths">The maths</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#project-structure">Project structure</a> ·
  <a href="#known-limits">Limits</a>
</p>

<p align="center">
  <img src="docs/assets/screenshot-home-light.webp#gh-light-mode-only" alt="The calculator: a text box for the problem, the bag editor and the live tree" width="860">
  <img src="docs/assets/screenshot-home-dark.webp#gh-dark-mode-only" alt="The calculator in dark mode" width="860">
</p>

## <a name="why-it-exists"></a><img src="docs/assets/icons/graduation-cap-light.svg#gh-light-mode-only" width="30" height="30" alt="" align="middle"><img src="docs/assets/icons/graduation-cap-dark.svg#gh-dark-mode-only" width="30" height="30" alt="" align="middle"> Why it exists

Second-year secondary students (2AS) meet tree diagrams in probability, and most of them study on a phone with a patchy connection. A calculator that prints a single number does not help them, because the exam asks for the working. So this one writes the working: which fractions were multiplied, which leaves were added, and how the sum was reduced.

It is one HTML file. You can open it with a double-click, host it anywhere, or send it over Telegram. It needs no server and makes no network request.

## <a name="features"></a><img src="docs/assets/icons/list-checks-light.svg#gh-light-mode-only" width="30" height="30" alt="" align="middle"><img src="docs/assets/icons/list-checks-dark.svg#gh-dark-mode-only" width="30" height="30" alt="" align="middle"> Features

| What you get |
| --- |
| <img src="docs/assets/icons/network-light.svg#gh-light-mode-only" width="30" height="30" align="middle" alt=""><img src="docs/assets/icons/network-dark.svg#gh-dark-mode-only" width="30" height="30" align="middle" alt="">&nbsp; **Tree builder**<br>Up to 6 stages, each drawn with replacement, without, or several balls at once. The tree stops at 150 leaves so the page stays responsive. |
| <img src="docs/assets/icons/sigma-light.svg#gh-light-mode-only" width="30" height="30" align="middle" alt=""><img src="docs/assets/icons/sigma-dark.svg#gh-dark-mode-only" width="30" height="30" align="middle" alt="">&nbsp; **Exact fractions**<br>Every value is a pair of `BigInt`s. No floating point anywhere, so `1/3` never turns into `0.333`. |
| <img src="docs/assets/icons/languages-light.svg#gh-light-mode-only" width="30" height="30" align="middle" alt=""><img src="docs/assets/icons/languages-dark.svg#gh-dark-mode-only" width="30" height="30" align="middle" alt="">&nbsp; **Word problems**<br>Reads Arabic or French with plain rules. When the text is ambiguous it asks, and it shows what it understood before changing anything. No AI model, no network call. |
| <img src="docs/assets/icons/book-open-light.svg#gh-light-mode-only" width="30" height="30" align="middle" alt=""><img src="docs/assets/icons/book-open-dark.svg#gh-dark-mode-only" width="30" height="30" align="middle" alt="">&nbsp; **Working shown**<br>Tap any fraction in the tree to see where it came from. Events get the full sum, the common denominator and the reduction. |
| <img src="docs/assets/icons/download-light.svg#gh-light-mode-only" width="30" height="30" align="middle" alt=""><img src="docs/assets/icons/download-dark.svg#gh-dark-mode-only" width="30" height="30" align="middle" alt="">&nbsp; **Export**<br>PNG or SVG, for homework and slides. |
| <img src="docs/assets/icons/wifi-off-light.svg#gh-light-mode-only" width="30" height="30" align="middle" alt=""><img src="docs/assets/icons/wifi-off-dark.svg#gh-dark-mode-only" width="30" height="30" align="middle" alt="">&nbsp; **Offline**<br>Fonts and icon are embedded, and the file runs from `file://`. |
| <img src="docs/assets/icons/flask-conical-light.svg#gh-light-mode-only" width="30" height="30" align="middle" alt=""><img src="docs/assets/icons/flask-conical-dark.svg#gh-dark-mode-only" width="30" height="30" align="middle" alt="">&nbsp; **Tests**<br>`core/` and `nlp/` never touch the DOM, so they run under Node with 20 unit tests. |

## <a name="the-maths"></a><img src="docs/assets/icons/sigma-light.svg#gh-light-mode-only" width="30" height="30" alt="" align="middle"><img src="docs/assets/icons/sigma-dark.svg#gh-dark-mode-only" width="30" height="30" alt="" align="middle"> The maths

Everything below is what `src/core` computes.

**1. Branch probability.** `n_c` is the number of balls of colour *c* and `N` the number of balls in the bag. When a ball is not put back, both numbers drop after the draw.

<p align="center">
<img src="docs/assets/math/branch-light.svg#gh-light-mode-only" alt="p equals n sub c over N">
  <img src="docs/assets/math/branch-dark.svg#gh-dark-mode-only" alt="p equals n sub c over N">
</p>

**2. Leaf probability.** Multiply the branch probabilities along a path of `s` stages. The numerator and denominator are kept as a pair, so nothing is reduced behind your back.

<p align="center">
<img src="docs/assets/math/leaf-light.svg#gh-light-mode-only" alt="P of leaf equals the product of p sub i for i from 1 to s">
  <img src="docs/assets/math/leaf-dark.svg#gh-dark-mode-only" alt="P of leaf equals the product of p sub i for i from 1 to s">
</p>

**3. Simultaneous draw of `k` balls.** `k_c` is how many of the balls taken have colour *c*. Each valid split of `k` becomes one branch.

<p align="center">
<img src="docs/assets/math/simul-light.svg#gh-light-mode-only" alt="P equals the product over c of C(n_c, k_c), divided by C(N, k)">
  <img src="docs/assets/math/simul-dark.svg#gh-dark-mode-only" alt="P equals the product over c of C(n_c, k_c), divided by C(N, k)">
</p>

**4. Probability of an event.** Add the leaves that belong to `A`. The sum is written over the least common denominator first (`sumUnreduced`), then reduced by the gcd, the way a student would write it.

<p align="center">
<img src="docs/assets/math/event-light.svg#gh-light-mode-only" alt="P of A equals the sum of P of leaf l for l in A">
  <img src="docs/assets/math/event-dark.svg#gh-dark-mode-only" alt="P of A equals the sum of P of leaf l for l in A">
</p>

**5. Conditional probability.** Intersection, union and complement work on sets of leaf indexes. If `P(B)` is zero the result is `null`, not a division error.

<p align="center">
<img src="docs/assets/math/cond-light.svg#gh-light-mode-only" alt="P of A given B equals P of A and B over P of B, with P of B not zero">
  <img src="docs/assets/math/cond-dark.svg#gh-dark-mode-only" alt="P of A given B equals P of A and B over P of B, with P of B not zero">
</p>

## <a name="how-it-works"></a><img src="docs/assets/icons/workflow-light.svg#gh-light-mode-only" width="30" height="30" alt="" align="middle"><img src="docs/assets/icons/workflow-dark.svg#gh-dark-mode-only" width="30" height="30" alt="" align="middle"> How it works

<img src="docs/assets/diagrams/flow-light.svg#gh-light-mode-only" alt="Data flow: input, actions, state, refresh, core, render; the parser feeds the state" width="790">
  <img src="docs/assets/diagrams/flow-dark.svg#gh-dark-mode-only" alt="Data flow: input, actions, state, refresh, core, render; the parser feeds the state" width="790">

A click or a typed problem goes through `ui/actions`, which only edits `state.js`. `ui/refresh` then rebuilds the tree and the events from that state using `core/*`, and the `ui/render-*` modules redraw the page. Nothing reads values back from the DOM.

The parser in `nlp/*` follows the same rule. It receives text and returns data: a problem, a question to ask the user, or a failure. The interface shows the question or the confirmation card and calls the parser again with the answer.

### <a name="a-worked-example"></a><img src="docs/assets/icons/network-light.svg#gh-light-mode-only" width="26" height="26" alt="" align="middle"><img src="docs/assets/icons/network-dark.svg#gh-dark-mode-only" width="26" height="26" alt="" align="middle"> A worked example

A bag with 3 red and 2 green balls, two draws without replacement:

<img src="docs/assets/diagrams/tree-light.svg#gh-light-mode-only" alt="Probability tree for 3 red and 2 green balls, two draws without replacement" width="690">
  <img src="docs/assets/diagrams/tree-dark.svg#gh-dark-mode-only" alt="Probability tree for 3 red and 2 green balls, two draws without replacement" width="690">

The leaves add up to `6/20 + 6/20 + 6/20 + 2/20 = 20/20`. For the event "exactly one red", the app keeps `RV` and `VR`:

<img src="docs/assets/diagrams/event-light.svg#gh-light-mode-only" alt="Event pipeline: leaves, filter, sumUnreduced, reduce" width="740">
  <img src="docs/assets/diagrams/event-dark.svg#gh-dark-mode-only" alt="Event pipeline: leaves, filter, sumUnreduced, reduce" width="740">

> [!NOTE]
> Fractions appear unreduced at first (`6/20`) on purpose, because that is what a student writes before simplifying. The `1/4 ⇄ 2/8` button in the tree toolbar switches to reduced form.

<p align="center">
  <img src="docs/assets/screenshot-tree-light.png#gh-light-mode-only" alt="The same tree as the app draws it" width="760">
  <img src="docs/assets/screenshot-tree-dark.png#gh-dark-mode-only" alt="The same tree as the app draws it" width="760">
</p>

### <a name="word-problems"></a><img src="docs/assets/icons/languages-light.svg#gh-light-mode-only" width="26" height="26" alt="" align="middle"><img src="docs/assets/icons/languages-dark.svg#gh-dark-mode-only" width="26" height="26" alt="" align="middle"> Word problems

Paste a problem in Arabic or French. The parser lists what it understood and waits for your confirmation.

```text
كيس فيه 5 كريات حمراء و2 خضراء. نسحب كريتين على التوالي بدون إرجاع.
Un sac contient 3 boules rouges et 2 boules vertes. On tire 2 boules successivement sans remise.
```

<p align="center">
  <img src="docs/assets/screenshot-nlp.png#gh-light-mode-only" alt="The confirmation card: bag, draws and events as the parser understood them" width="620">
  <img src="docs/assets/screenshot-nlp-dark.png#gh-dark-mode-only" alt="The confirmation card in dark mode" width="620">
</p>

The built-in writing guide lists the phrasings it knows. Anything else shows up as a warning instead of a guess.

## <a name="quick-start"></a><img src="docs/assets/icons/terminal-light.svg#gh-light-mode-only" width="30" height="30" alt="" align="middle"><img src="docs/assets/icons/terminal-dark.svg#gh-dark-mode-only" width="30" height="30" alt="" align="middle"> Quick start

```bash
git clone https://github.com/bxlt3-m/probability-tree-calculator.git
cd probability-tree-calculator
npm install
npm run build
```

Open `dist/index.html` in a browser. Other scripts:

```bash
npm test                 # 20 unit tests (core, nlp, spring)
npm run lint
npm run format
npm run build -- --minify
```

CI runs lint, tests and the build on Node 22.

### <a name="deploying-to-vercel"></a><img src="docs/assets/icons/rocket-light.svg#gh-light-mode-only" width="26" height="26" alt="" align="middle"><img src="docs/assets/icons/rocket-dark.svg#gh-dark-mode-only" width="26" height="26" alt="" align="middle"> Deploying to Vercel

`vercel.json` sets the build command and serves `dist/`. Set the Root Directory to the folder that contains `package.json`, keep the framework preset on **Other**, and deploy. `dist/` is ignored by git, so Vercel builds it.

## <a name="project-structure"></a><img src="docs/assets/icons/folder-tree-light.svg#gh-light-mode-only" width="30" height="30" alt="" align="middle"><img src="docs/assets/icons/folder-tree-dark.svg#gh-dark-mode-only" width="30" height="30" alt="" align="middle"> Project structure

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                # lint, test and build on every push
├── assets/
│   ├── avatar.jpg                # channel avatar shown in the header
│   └── favicon.webp              # site icon, transparent background
├── docs/
│   ├── assets/                   # 62 images: screenshots, diagrams, maths, icons, badges, logo
│   ├── ARCHITECTURE.md
│   └── DESIGN.md
├── licenses/
│   ├── fonts/                    # full OFL text for each font
│   └── icons/                    # Phosphor Icons MIT license
├── scripts/
│   ├── build.mjs                 # bundles everything into one HTML file
│   └── fonts.mjs                 # inlines the self-hosted fonts
├── src/
│   ├── core/                     # pure maths, no DOM
│   │   ├── colors.js             # colour palette and symbols
│   │   ├── combinatorics.js      # binomials and compositions
│   │   ├── conditions.js         # event conditions
│   │   ├── fraction.js           # BigInt fractions
│   │   ├── probability.js        # leaf and event probabilities
│   │   └── tree.js               # tree builder
│   ├── data/
│   │   └── examples.js           # examples for the writing guide
│   ├── fx/                       # visual effects, kept apart from logic
│   │   ├── ascii-background.js
│   │   ├── liquid-glass.js
│   │   ├── liquid-switch.js
│   │   ├── pen-animation.js
│   │   ├── perf-watch.js
│   │   ├── spring.js
│   │   └── surface-glass.js
│   ├── i18n/
│   │   └── messages.js           # every message, Arabic and French
│   ├── nlp/                      # word-problem parser (Arabic, French)
│   │   ├── bag.js
│   │   ├── condition.js
│   │   ├── errors.js
│   │   ├── lexicon.js
│   │   ├── problem.js            # returns the problem, a question, or a failure
│   │   └── text.js
│   ├── styles/                   # one CSS file per concern
│   │   ├── ai-box.css
│   │   ├── base.css
│   │   ├── calculator.css
│   │   ├── effects.css
│   │   ├── footer.css
│   │   ├── guide.css
│   │   ├── header.css
│   │   ├── layout.css
│   │   ├── manifest.json
│   │   ├── settings.css
│   │   ├── tokens.css
│   │   ├── tree.css
│   │   └── utilities.css
│   ├── ui/                       # rendering, actions, router, export
│   │   ├── actions.js
│   │   ├── ai-box.js
│   │   ├── dom.js
│   │   ├── download.js
│   │   ├── event-text.js
│   │   ├── explain.js
│   │   ├── export.js
│   │   ├── fit-tree.js
│   │   ├── formatting.js
│   │   ├── refresh.js
│   │   ├── render-bag.js
│   │   ├── render-events.js
│   │   ├── render-stages.js
│   │   ├── render-table.js
│   │   ├── render-tree.js
│   │   ├── router.js
│   │   ├── settings-panel.js
│   │   ├── text-metrics.js
│   │   └── theme.js
│   ├── main.js                   # entry point
│   └── state.js                  # single source of truth
├── tests/                        # node:test suites
│   ├── core.test.js
│   ├── nlp.test.js
│   └── spring.test.js
├── .editorconfig
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── index.html
├── LICENSE
├── package-lock.json
├── package.json
├── README.md
├── THIRD_PARTY_LICENSES.md       # font, icon and maths-renderer licenses
└── vercel.json                   # Vercel build settings
```

`docs/ARCHITECTURE.md` explains the data model and the condition syntax. `docs/DESIGN.md` covers the visual choices.

## <a name="known-limits"></a><img src="docs/assets/icons/triangle-alert-light.svg#gh-light-mode-only" width="30" height="30" alt="" align="middle"><img src="docs/assets/icons/triangle-alert-dark.svg#gh-dark-mode-only" width="30" height="30" alt="" align="middle"> Known limits

- One bag with one set of colours (up to 6). No numbered balls, no several bags, no random variables.
- The tree is capped at 150 leaves.
- A simultaneous draw takes 2 to 4 balls, and a problem has at most 6 stages.
- The parser knows common phrasings only. Read the confirmation card before you accept it.
- The full liquid-glass effect works in Chrome and Edge. Other browsers get a plain blur.

## <a name="credits-and-licenses"></a><img src="docs/assets/icons/scale-light.svg#gh-light-mode-only" width="30" height="30" alt="" align="middle"><img src="docs/assets/icons/scale-dark.svg#gh-dark-mode-only" width="30" height="30" alt="" align="middle"> Credits and licenses

Designed and written by **Farah Mohamed Amine**. Code under the [MIT License](LICENSE).

The four fonts (Readex Pro, Aref Ruqaa Ink, Funnel Display, Inter) are embedded under the SIL Open Font License 1.1. The README icons are from [Phosphor Icons](https://phosphoricons.com) (MIT), and the equation images were rendered with [MathJax](https://www.mathjax.org) (Apache 2.0). Full texts are in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) and `licenses/`.

حقوق النشر والحفظ والطباعة للقناة <https://t.me/STUDY_2AS_Math_Scientifique>.
