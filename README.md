# probability-tree-calculator 4.5

حاسبة شجرة الاحتمالات · Calculatrice d'arbre de probabilités

أداة لتلاميذ الثانية ثانوي، بالعربية والفرنسية (RTL). تعمل في المتصفح من ملف HTML واحد، بلا خادم ولا اتصال.
Outil pour les élèves de 2AS, en arabe et en français. Un seul fichier HTML, sans serveur ni connexion.

## ما تفعله · Ce que fait l'outil

- تبني الشجرة من كيس كرات وسلسلة سحبات: بإرجاع، بدون إرجاع، أو في آن واحد (ويمكن الجمع بينها).
- تحسب احتمال كل حادثة بكسور دقيقة (BigInt) وتكتب الحل: الحدود، المجموع، الاختزال.
- تحسب التقاطع والاتحاد والاحتمال الشرطي والمتممة لحادثتين.
- تقرأ نص المسألة بالعربية أو الفرنسية بقواعد محلية، وتسأل عند الغموض. لا ذكاء اصطناعي ولا إنترنت.
- تصدّر الشجرة PNG أو SVG.

## التشغيل · Utilisation

```bash
npm install
npm test        # tests de core/, nlp/ et fx/spring
npm run build   # produit dist/arbre-probabilites.html
npm run lint
```

افتح `dist/arbre-probabilites.html` مباشرة في المتصفح، فهو يعمل من `file://`.
`npm run build -- --minify` يصغّر الشيفرة.

## البنية · Structure

```
src/core/     calculs: fractions, combinatoire, arbre, conditions, probabilités
src/nlp/      lecture des énoncés (arabe/français)
src/i18n/     messages "arabe · français"
src/ui/       rendu, actions, routeur, zone de texte, export, réglages
src/fx/       décor: fond ASCII, stylo rouge, verre liquide, ressorts
src/styles/   CSS par sujet (ordre dans manifest.json)
tests/        node:test
```

التفاصيل في [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) و[docs/DESIGN.md](docs/DESIGN.md).

## الحدود الحالية · Limites actuelles

- كيس واحد بمجموعة ألوان واحدة (حتى 6 ألوان). لا كرات مرقّمة ولا صناديق متعددة ولا متغيرات عشوائية.
- الشجرة محدودة بـ 150 ورقة.
- السحب في آن واحد من 2 إلى 4 كرات، والمسألة حتى 6 سحبات.
- قارئ النص يفهم الصيغ الشائعة فقط (انظر أمثلة «دليل الكتابة»)؛ ما لا يفهمه يظهر كتحذير بدل أن يُخمَّن.
- خطوط Google تُحمَّل من الشبكة. بدون إنترنت تُستعمل خطوط النظام.
- الزجاج السائل الكامل يعمل في Chrome وEdge فقط؛ المتصفحات الأخرى تعرض تمويهًا عاديًا.

## الحقوق · Droits

صمّمه وكتبه Farah Mohamed Amine. حقوق النشر والحفظ والطباعة للقناة
<https://t.me/STUDY_2AS_Math_Scientifique>.

الترخيص: MIT، انظر [LICENSE](LICENSE).
