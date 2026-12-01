export const COLOR_PATTERNS = [
  [/حمر|^rouges?$/, "أحمر"],
  [/خضر|^verte?s?$/, "أخضر"],
  [/صفر|^jaunes?$/, "أصفر"],
  [/زرق|^bleue?s?$/, "أزرق"],
  [/سود|^noire?s?$/, "أسود"],
  [/بيض|^blanc(he)?s?$/, "أبيض"],
  [/برتقال|^orange/, "برتقالي"],
  [/^ورد|^roses?$/, "وردي"],
];

export const NUMBER_WORDS = {
  واحد: 1,
  واحده: 1,
  اثنان: 2,
  اثنين: 2,
  اثنتان: 2,
  ثلاث: 3,
  ثلاثه: 3,
  اربع: 4,
  اربعه: 4,
  خمس: 5,
  خمسه: 5,
  ست: 6,
  سته: 6,
  سبع: 7,
  سبعه: 7,
  ثمان: 8,
  ثماني: 8,
  ثمانيه: 8,
  تسع: 9,
  تسعه: 9,
  عشر: 10,
  عشره: 10,
  عشرون: 20,
  عشرين: 20,
  كرتان: 2,
  كرتين: 2,
  كريتان: 2,
  كريتين: 2,
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  onze: 11,
  douze: 12,
  treize: 13,
  quatorze: 14,
  quinze: 15,
  seize: 16,
  vingt: 20,
};

export const ORDINAL_WORDS = {
  اولي: 1,
  اول: 1,
  premiere: 1,
  premier: 1,
  ثانيه: 2,
  ثاني: 2,
  deuxieme: 2,
  seconde: 2,
  second: 2,
  ثالثه: 3,
  ثالث: 3,
  troisieme: 3,
  رابعه: 4,
  رابع: 4,
  quatrieme: 4,
};

export const FILLER_WORDS = new Set([
  "كريات",
  "كرات",
  "كره",
  "كريه",
  "boules",
  "boule",
  "de",
  "d",
  "و",
  "et",
  "منها",
  "dont",
  "ذات",
  "لون",
  "لونها",
  "باللون",
  "بلون",
]);

export const DRAW_VERB =
  /^ب?(نسحب|اسحب|سحبت|سحب|يسحب|سحبنا|نخرج|نختار|ناخذ|نسحبون|tire|tirons|tirage|tirer|extrait|extrais)/;

export const EVENT_WORD =
  /^(احتمالات|الاحتمال|الاحتمالات|حوادث|الحوادث|احداث|الاحداث|احتمال|الحصول|احسب|نحسب|حدث|الحدث|حادثه|الحادثه|probabilite|obtenir|calculer|calculez|calcule|evenement)$/;

export const SINGLE_BALL = /^(كريه|كره|boule)$/;
export const BALL_PLURAL = /^(كريات|كرات|boules)$/;
export const STAGE_SEPARATOR = /^(ثم|puis|ensuite|بعدها)$/;
