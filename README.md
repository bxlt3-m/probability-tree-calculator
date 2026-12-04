<div align="center">

<img src="assets/icon.webp" alt="Probability tree icon" width="110" height="110">

<h1>Probability tree calculator</h1>

<p>Write a ball-drawing problem in Arabic or French and get the tree, every probability as an exact fraction, and the written solution.<br>Plain JavaScript modules, bundled into a single HTML file. No server, no framework.</p>

<p>
<img src="https://img.shields.io/badge/Version-4.5-5B67E0?style=for-the-badge" alt="Version 4.5">
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
<img src="https://img.shields.io/badge/esbuild-FFCF00?style=for-the-badge&logo=esbuild&logoColor=black" alt="esbuild">
<img src="https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel">
<img src="https://img.shields.io/badge/Tests-20_passing-2E7D6B?style=for-the-badge" alt="20 tests passing">
<img src="https://img.shields.io/badge/License-MIT-555555?style=for-the-badge" alt="MIT license">
</p>

</div>

---

## <img src=".github/icons/book-open.svg" width="24" height="24" align="absmiddle" alt=""> About the tool

Built for second-year secondary students (2AS, mathematics). A typical exercise reads: *a bag holds 5 red, 2 green and 1 yellow ball, draw three without replacement, find the probability of at least two red balls.* The tool reads that text, builds the tree, and answers every question the exercise asks, showing the steps a student would write by hand.

<table>
<tr>
<td align="center" width="33%"><img src=".github/icons/languages.svg" width="28" height="28" align="absmiddle" alt=""><br><b>Write</b><br>The problem in Arabic or French, as it appears in the exercise.</td>
<td align="center" width="33%"><img src=".github/icons/network.svg" width="28" height="28" align="absmiddle" alt=""><br><b>Build</b><br>The tree is drawn and every branch carries its probability.</td>
<td align="center" width="33%"><img src=".github/icons/sigma.svg" width="28" height="28" align="absmiddle" alt=""><br><b>Compute</b><br>Exact fractions and a written solution, step by step.</td>
</tr>
</table>

Everything runs in the browser from one file. Nothing is sent anywhere, and there is no account.

## <img src=".github/icons/sparkles.svg" width="24" height="24" align="absmiddle" alt=""> Features

**Problem and tree**

- <img src=".github/icons/scan-text.svg" width="16" height="16" align="absmiddle" alt=""> Reads Arabic and French problem statements with local rules, no AI and no network. When a sentence is ambiguous it asks a question instead of guessing
- <img src=".github/icons/repeat.svg" width="16" height="16" align="absmiddle" alt=""> Single draws with or without replacement, simultaneous draws of 2 to 4 balls, and any mix of them across up to 6 stages
- <img src=".github/icons/network.svg" width="16" height="16" align="absmiddle" alt=""> Tree drawn as SVG with zoom, fraction reduction toggle (1/4 ⇄ 2/8), and PNG or SVG export
- <img src=".github/icons/mouse-pointer-click.svg" width="16" height="16" align="absmiddle" alt=""> Events can be written as conditions (`R>=2`, `same`, `seq:R,*,!V`) or picked leaf by leaf on the tree
- <img src=".github/icons/table-2.svg" width="16" height="16" align="absmiddle" alt=""> Table of all cases with each leaf and its probability

**Results**

- <img src=".github/icons/calculator.svg" width="16" height="16" align="absmiddle" alt=""> Fractions are `BigInt` pairs, so results stay exact for large bags
- <img src=".github/icons/sigma.svg" width="16" height="16" align="absmiddle" alt=""> For each event: the leaves kept, the sum over the common denominator, then the reduced result
- <img src=".github/icons/combine.svg" width="16" height="16" align="absmiddle" alt=""> Intersection, union, complement and conditional probability for any two events
- <img src=".github/icons/keyboard.svg" width="16" height="16" align="absmiddle" alt=""> Ctrl + Enter solves the problem from the text box

**Interface**

- <img src=".github/icons/languages.svg" width="16" height="16" align="absmiddle" alt=""> Arabic (right to left) and French side by side in every label
- <img src=".github/icons/moon.svg" width="16" height="16" align="absmiddle" alt=""> Light and dark theme that follows the system and remembers the choice
- <img src=".github/icons/sliders-horizontal.svg" width="16" height="16" align="absmiddle" alt=""> Settings page to switch the ASCII background, the glass effect and animations on or off
- <img src=".github/icons/gauge.svg" width="16" height="16" align="absmiddle" alt=""> The ASCII background turns itself off on devices that cannot keep up
- <img src=".github/icons/smartphone.svg" width="16" height="16" align="absmiddle" alt=""> Layout tested from 320 to 430 px, with touch targets of at least 40 px

## <img src=".github/icons/images.svg" width="24" height="24" align="absmiddle" alt=""> Screenshot

<div align="center">

<img src="docs/screenshots/tree.png" alt="Probability tree" width="640">

<sub>The tree for a bag of 5 red, 2 green and 1 yellow ball, three draws without replacement. Each branch carries its probability, each leaf its outcome.</sub>

</div>

## <img src=".github/icons/workflow.svg" width="24" height="24" align="absmiddle" alt=""> How it works

```
problem text
   │
   ▼
src/nlp/            reads colours and counts, draw type, events
   │
   ▼
src/core/tree.js    one branch per possible draw, one leaf per full path
   │
   ▼
src/core/conditions.js   which leaves satisfy each event
   │
   ▼
src/core/probability.js  P(A), A∩B, A∪B, P(A|B), complement
   │
   ▼
src/ui/             SVG tree, table, written solution
```

1. **Reading.** `nlp/` turns the text into data: colours and counts, the kind of each draw, and the events. If something is unclear it returns a question and the interface asks it.
2. **Tree.** `core/tree.js` walks the draws one at a time and creates a branch for each possible result, with its probability.
3. **Leaves.** Each complete path is a leaf. It keeps how many balls of each colour were drawn, the colour at each stage, and its exact probability.
4. **Events.** A condition such as `R>=2` or `seq:R,*,!V` selects a set of leaves.
5. **Results.** Every probability is computed from those sets of leaves.

`core/` never touches the DOM. It takes and returns plain objects, which is why it can be tested under Node.

### <img src=".github/icons/sigma.svg" width="20" height="20" align="absmiddle" alt=""> The mathematics

Every formula below comes from the function that implements it.

**Exact fractions.** A fraction is a pair of `BigInt` values, never a float. Reduction uses Euclid's algorithm:

$$\frac{n}{d} \longrightarrow \frac{n/g}{d/g}, \qquad g=\gcd(|n|,|d|)$$

The sign is carried by the numerator, and a zero denominator gives `0/1` instead of an error. Addition uses the common denominator:

$$\frac{a}{b}+\frac{c}{d}=\frac{ad+cb}{bd}\ \text{then reduce}$$

To show the line a student writes before simplifying, `sumRaw` returns the **unreduced** sum over $L=\operatorname{lcm}(d_1,\dots,d_k)$:

$$\sum_i \frac{n_i}{d_i}=\frac{\sum_i n_i\,L/d_i}{L}\qquad\text{e.g. }\frac{1}{6}+\frac{1}{3}=\frac{3}{6}=\frac{1}{2}$$

**One branch, one draw.** For a bag $(n_1,\dots,n_k)$ with $N=\sum n_i$ balls:

- *Single ball.* For each colour $i$ with $n_i>0$ the branch has probability $\dfrac{n_i}{N}$. With replacement the bag stays the same. Without replacement it becomes $(n_1,\dots,n_i-1,\dots,n_k)$.
- *Simultaneous draw of $m$ balls.* Each composition $(x_1,\dots,x_k)$ with $0\le x_i\le n_i$ and $\sum x_i=m$ is a branch:

$$P(x_1,\dots,x_k)=\frac{\prod_{i=1}^{k}\binom{n_i}{x_i}}{\binom{N}{m}}$$

For a bag $3R+2G$ and $m=2$ this gives $P(2R)=\frac{3}{10}$, $P(1R,1G)=\frac{6}{10}$, $P(2G)=\frac{1}{10}$, which add up to 1. The binomial coefficient is computed without factorials: $\binom{n}{k}=\prod_{i=1}^{k}\frac{n-k+i}{i}$.

**Probability of a leaf.** The product rule along the path. Numerators and denominators are multiplied separately, so nothing is rounded:

$$P(\text{leaf})=\prod_{j=1}^{s} p_j=\frac{\prod_j a_j}{\prod_j b_j}$$

For a bag $5R+2G+1Y$ and three draws without replacement:

$$P(R,R,R)=\frac{5}{8}\cdot\frac{4}{7}\cdot\frac{3}{6}=\frac{60}{336}$$

Leaves are pairwise disjoint and together they cover every outcome, so $\sum P(\text{leaf})=1$.

**Events.** A condition is tested on each leaf using its colour counts $c=(c_1,\dots,c_k)$:

| Condition | Test on the leaf |
| --- | --- |
| `R>=2` | $c_R \ge 2$ (operators `= != < <= > >=`) |
| `V+J=0` | $c_V+c_J=0$ |
| `same` | one colour only: $\#\{i : c_i>0\}=1$ |
| `diff` | all different: $c_i\le 1$ for every $i$ |
| `mixed` | at least two colours: $\#\{i : c_i>0\}\ge 2$ |
| `seq:R,*,!V` | stage 1 drew R, stage 2 anything, stage 3 not V |
| `a et b`, `a ou b` | intersection, union of the matching leaves |

The event $A$ is the set of leaves that pass, and by additivity:

$$P(A)=\sum_{f\in A}P(f)$$

**Two events.**

$$P(A\cap B)=\sum_{f\in A\cap B}P(f)\qquad P(A\cup B)=P(A)+P(B)-P(A\cap B)$$

$$P(\bar A)=1-P(A)\qquad P(A\mid B)=\frac{P(A\cap B)}{P(B)}\quad(P(B)\ne 0)$$

When $P(B)=0$ the conditional probability is undefined and nothing is shown. The complement is computed directly as the set of leaves outside $A$.

**Worked example.** Bag $5R+2G+1Y$, three draws without replacement. $A$: at least two red. $B$: same colour. $C$: no yellow.

| | Leaves | Calculation | Result |
| --- | --- | --- | --- |
| $P(A)$ | 7 | $\frac{60+40+20+40+20+40+20}{336}$ | $\frac{5}{7}$ |
| $P(B)$ | 1 | $P(R,R,R)=\frac{60}{336}$ | $\frac{5}{28}$ |
| $P(C)$ | 7 | $\frac{60+40+40+10+40+10+10}{336}$ | $\frac{5}{8}$ |
| $P(A\cap B)$ | 1 | $\frac{60}{336}$ | $\frac{5}{28}$ |
| $P(A\mid B)$ | | $\frac{5/28}{5/28}$ | $1$ |
| $P(B\mid A)$ | | $\frac{5/28}{5/7}$ | $\frac{1}{4}$ |

## <img src=".github/icons/layers.svg" width="24" height="24" align="absmiddle" alt=""> Tech stack

| Layer | Choice |
| --- | --- |
| Language | JavaScript, native ES modules |
| Maths | `BigInt` fractions, no libraries |
| Drawing | SVG for the tree, canvas for the ASCII background, SVG filters for the glass |
| Styling | Plain CSS split by topic, custom properties for theme and spacing |
| Fonts | Readex Pro, Aref Ruqaa Ink, Funnel Display and Inter from Google Fonts |
| Build | esbuild, one self-contained HTML file |
| Hosting | Vercel, static, with `cleanUrls` |
| Tests | `node:test` |
| Lint and format | ESLint, Prettier |
| CI | GitHub Actions: lint, test, build |

## <img src=".github/icons/folder-tree.svg" width="24" height="24" align="absmiddle" alt=""> Project structure

```
/
├── index.html                  Page template, markup for all three views
├── package.json                Scripts and dev dependencies, version 4.5.0
├── package-lock.json
├── eslint.config.js            ESLint rules
├── .prettierrc                 Prettier options (100 columns)
├── .editorconfig
├── .gitignore                  node_modules, dist
├── vercel.json                 Vercel settings: build command, output folder, `/` served by the built page
├── LICENSE                     MIT license
├── README.md
├── assets/
│   ├── avatar.jpg              Author photo, inlined into the build
│   └── icon.webp               Site icon (512×512, transparent), used as favicon and in this README
├── .github/
│   ├── workflows/
│   │   └── ci.yml              Lint, test and build on every push and pull request
│   └── icons/                  Lucide SVG icons used by this README only
├── docs/
│   ├── ARCHITECTURE.md         Data flow, data model, condition syntax
│   ├── DESIGN.md               Colors, type, surfaces, motion
│   └── screenshots/
│       └── tree.png            The tree image used in this README
├── scripts/
│   ├── build.mjs               Bundles src/ and the CSS into dist/arbre-probabilites.html
│   └── screenshots.py          Playwright script that captures docs/screenshots/tree.png
├── src/
│   ├── main.js                 Entry point, wires every module together
│   ├── state.js                The single state object, stage limit, new colour and event helpers
│   ├── core/
│   │   ├── fraction.js         BigInt fractions: reduce, add, sum, unreduced sum, format
│   │   ├── combinatorics.js    Binomial coefficient and compositions of a draw
│   │   ├── colors.js           Default bag, palette, known colour names
│   │   ├── tree.js             Builds the tree and its leaves, 150-leaf limit
│   │   ├── conditions.js       Evaluates conditions such as R>=2 or seq:R,*,!V
│   │   └── probability.js      P(A), intersection, union, complement, conditional
│   ├── nlp/
│   │   ├── lexicon.js          Colour, number, ordinal and draw-verb patterns (Arabic, French)
│   │   ├── text.js             Normalising, tokenising and sentence splitting
│   │   ├── bag.js              Reads the bag: colours and counts
│   │   ├── condition.js        Turns an event sentence into a condition
│   │   ├── problem.js          Reads a whole problem, returns data or a question
│   │   └── errors.js           NlpError class
│   ├── i18n/
│   │   └── messages.js         Messages in Arabic and French, looked up by code
│   ├── data/
│   │   └── examples.js         Example problems offered in the interface
│   ├── ui/
│   │   ├── actions.js          Click handlers, one table keyed by data-action
│   │   ├── refresh.js          Rebuilds the tree and re-evaluates events
│   │   ├── ai-box.js           Problem text box, questions and confirmation
│   │   ├── render-bag.js       Bag editor
│   │   ├── render-stages.js    Draw stages editor
│   │   ├── render-tree.js      SVG tree
│   │   ├── render-table.js     Table of all cases
│   │   ├── render-events.js    Events, results and operations between events
│   │   ├── fit-tree.js         Marks the tree section "fit" when it fits in the window
│   │   ├── formatting.js       Fractions as text and HTML, equations
│   │   ├── explain.js          Written explanation of a branch or a leaf
│   │   ├── event-text.js       Fills an event from a typed sentence
│   │   ├── text-metrics.js     Measures label width for the tree
│   │   ├── export.js           PNG and SVG export
│   │   ├── download.js         Saves a blob as a file
│   │   ├── router.js           Home, guide and settings views, driven by the URL hash
│   │   ├── settings-panel.js   Switches for background, glass and animations
│   │   ├── theme.js            Light and dark theme
│   │   └── dom.js              escapeHtml and motion preference helpers
│   ├── fx/
│   │   ├── ascii-background.js Animated ASCII background (canvas)
│   │   ├── pen-animation.js    Red pen that reduces fractions
│   │   ├── liquid-glass.js     Glass with SVG refraction
│   │   ├── surface-glass.js    Applies the glass to header, footer and panels
│   │   ├── liquid-switch.js    Spring-driven switches in the settings page
│   │   ├── spring.js           Spring, projection, rubber band and clamp helpers
│   │   └── perf-watch.js       Turns the background off when frames are slow
│   └── styles/
│       ├── manifest.json       Order in which the CSS files are concatenated
│       ├── tokens.css          Colors for both themes, spacing
│       ├── base.css            Global type and reset
│       ├── layout.css          Page grid and headings
│       ├── header.css          Top bar
│       ├── calculator.css      Bag, stage and event rows
│       ├── tree.css            Tree drawing
│       ├── ai-box.css          Problem box and conversation
│       ├── guide.css           Writing guide view
│       ├── settings.css        Settings view and glass surfaces
│       ├── footer.css          Footer and its links
│       ├── effects.css         Switches that turn effects off
│       └── utilities.css       Small helpers
└── tests/
    ├── core.test.js            Fractions, tree, conditions, probabilities
    ├── nlp.test.js             Problem reading in Arabic and French
    └── spring.test.js          Spring helpers
```

More detail in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DESIGN.md](docs/DESIGN.md).

## <img src=".github/icons/terminal.svg" width="24" height="24" align="absmiddle" alt=""> Run locally

```bash
npm install
npm run build
```

Open `dist/arbre-probabilites.html` in a browser. It works straight from `file://`.

To work on the code without building, serve the folder with any static server, since ES modules do not load from `file://`:

```bash
python3 -m http.server 8000
```

| Command | What it does |
| --- | --- |
| `npm test` | Runs the 20 tests in `tests/` |
| `npm run lint` | ESLint over `src`, `tests` and `scripts` |
| `npm run format` | Prettier over the same folders |
| `npm run build` | Writes `dist/arbre-probabilites.html` |
| `npm run build -- --minify` | Same, minified |
| `python scripts/screenshots.py` | Regenerates `docs/screenshots/tree.png` (needs Playwright) |

## <img src=".github/icons/cloud-upload.svg" width="24" height="24" align="absmiddle" alt=""> Deploy to Vercel

The site is hosted on Vercel as a static page. `vercel.json` already sets the build command (`npm run build`), the output folder (`dist`) and serves the built page at `/`.

```bash
npm i -g vercel
vercel --prod
```

Or import the repository in the Vercel dashboard. Framework preset: **Other**. Leave the build settings as they are, they come from `vercel.json`. `dist/` is not committed, Vercel builds it on every deploy.

| File | Live URL |
| --- | --- |
| `dist/arbre-probabilites.html` | `/` |

## <img src=".github/icons/zap.svg" width="24" height="24" align="absmiddle" alt=""> Performance

- <img src=".github/icons/calculator.svg" width="16" height="16" align="absmiddle" alt=""> Fractions are `BigInt`, so there is no rounding to correct afterwards
- <img src=".github/icons/network.svg" width="16" height="16" align="absmiddle" alt=""> The tree is capped at 150 leaves so a large bag cannot freeze the page
- <img src=".github/icons/gauge.svg" width="16" height="16" align="absmiddle" alt=""> `perf-watch.js` measures real frame times after load and turns the ASCII background off on slow devices, unless the user has saved a choice
- <img src=".github/icons/layers.svg" width="16" height="16" align="absmiddle" alt=""> Cards use a plain `backdrop-filter: blur`. The refraction glass is used only on the header, the footer and the settings page
- <img src=".github/icons/sliders-horizontal.svg" width="16" height="16" align="absmiddle" alt=""> Every effect can be switched off in the settings page, and animations respect `prefers-reduced-motion`

## <img src=".github/icons/wrench.svg" width="24" height="24" align="absmiddle" alt=""> Customising

- Bag colours and colour names live in `src/core/colors.js` (`PALETTE`, `KNOWN_COLORS`). The words the reader recognises are in `src/nlp/lexicon.js`.
- Theme colors are in `src/styles/tokens.css`. The order in which the CSS is concatenated is in `src/styles/manifest.json`.
- Example problems are in `src/data/examples.js`.
- Interface text and error messages are in `src/i18n/messages.js`, in Arabic and French.
- The leaf limit is `MAX_LEAVES` in `src/core/tree.js`. The stage limit is `MAX_STAGES` in `src/state.js` and in `src/nlp/problem.js`, so change both.
- To add a condition word, edit `src/core/conditions.js` and add a test in `tests/core.test.js`.

## <img src=".github/icons/triangle-alert.svg" width="24" height="24" align="absmiddle" alt=""> Limits

- One bag with one set of colours. No numbered balls, several boxes or random variables.
- Up to 150 leaves. A simultaneous draw takes 2 to 4 balls, and a problem has up to 6 draws.
- The reader understands common phrasings only (see the writing guide). Anything else is reported as a warning, never guessed.
- Fonts are loaded from Google Fonts. Without a connection the system fonts are used.
- The full refraction glass needs a Chromium browser. Other browsers get a plain blur.

## <img src=".github/icons/globe.svg" width="24" height="24" align="absmiddle" alt=""> Browser support

Any current browser. The refraction glass effect is limited to Chrome and Edge, and the rest of the interface uses standard features.

## <img src=".github/icons/scale.svg" width="24" height="24" align="absmiddle" alt=""> License and attribution

© 2026 **Farah Mohamed Amine**. Released under the [MIT License](LICENSE).

Publication, saving and printing rights belong to the Telegram channel <https://t.me/STUDY_2AS_Math_Scientifique>.

## <img src=".github/icons/user.svg" width="24" height="24" align="absmiddle" alt=""> Author

Written, designed and built by Farah Mohamed Amine.

<div align="center">

<sub>Icons by <a href="https://lucide.dev">Lucide</a> (ISC). Fonts Readex Pro, Aref Ruqaa Ink, Funnel Display and Inter (SIL Open Font License) via Google Fonts.</sub>

</div>
