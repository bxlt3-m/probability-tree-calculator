const MESSAGES = {
  // tree errors
  empty: "أضف كريات ومراحل سحب · Ajoutez des boules et des tirages",
  not_enough_balls: "عدد الكريات غير كافٍ للسحب · Pas assez de boules",
  too_many_leaves: "الشجرة كبيرة جدًا (أكثر من {limit} ورقة) · Arbre trop grand",

  // condition errors
  no_tree: "لا توجد شجرة صالحة · Pas d’arbre valide",
  empty_condition: "الشرط فارغ · Condition vide",
  empty_part: "شرط فارغ · Condition vide",
  seq_too_long: "عناصر الترتيب أكثر من السحبات · Trop d’éléments",
  seq_unknown_symbol: "رمز غير معروف في الترتيب: {detail}",
  unclear_part: "لا أفهم الجزء «{detail}» · Partie incomprise",
  bad_comparison: "صيغة المقارنة غير صحيحة «{detail}» · Comparaison invalide",
  unknown_color: "اللون «{detail}» غير موجود في الكيس · Couleur inconnue",

  // problem parser: failures
  bag_not_found: "لم أجد الكيس وألوان كرياته",
  sum_mismatch:
    "مجموع الكريات المذكورة {total} لا يساوي {declared}، تحقق من الألوان (المدعومة: أحمر، أخضر، أصفر، أزرق، أسود، أبيض، برتقالي، وردي) · Somme ≠ total",
  group_size: "السحب في آن واحد من 2 إلى 4 كرات",
  too_many_draws: "أكثر من 6 سحبات",
  no_condition: "لم أجد شرطًا واضحًا (لون وعدد، أو «نفس اللون»)",
  color_missing: "اللون «{color}» غير موجود في الكيس",
  ordinal_in_group:
    "ترتيب الكرة رقم {position} غير معرّف داخل سحب في آن واحد · Ordre indéfini dans un tirage simultané",

  // problem parser: questions and their options
  ask_color_count: "كم كرية {ar}؟ · Combien de boules {fr} ?",
  ask_draw_size: "كم كرة تُسحب{where}؟ · Combien de boules ?",
  ask_draw_mode: "كيف تُسحب الكرات{where}؟ · Quel type de tirage ?",
  ask_at_least_or_exact: "«{text}» — هل المقصود على الأقل أم بالضبط؟ · Au moins ou exactement ?",
  mode_with: "بإرجاع · Avec remise",
  mode_without: "بدون إرجاع · Sans remise",
  mode_group: "في آن واحد · Simultané",
  at_least: "على الأقل · Au moins",
  exactly: "بالضبط · Exactement",

  // AI box
  ai_unclear_answer: "لم أفهم الجواب",
  ai_too_many_questions: "كثرت الأسئلة",
  ai_cancelled: "أُلغي",
  ai_help:
    "اكتب مثلًا: كيس فيه 5 حمراء و2 خضراء، نسحب 3 كرات بدون إرجاع. احسب احتمال الحصول على كرتين حمراوين على الأقل. · Ex. : Un sac contient 5 rouges et 2 vertes, on tire 3 boules sans remise. Calculer la probabilité d’obtenir au moins deux rouges.",
  ai_confirm_title: "فهمت ما يلي · Est-ce correct ?",
  ai_confirm: "تأكيد · Confirmer",
  ai_cancel: "إلغاء · Annuler",
  ai_waiting: "أجب عن السؤال أدناه",
  ai_zero_probability: "لا ورقة تحقق هذا الشرط (احتماله 0)",
  ai_try_instead: "جرّب: «كرتان حمراوان على الأقل» أو اكتب الشرط مثل R>=2",
  ai_not_understood: "تعذّر الفهم",
  ai_summary_bag: "الكيس",
  ai_summary_draw: "السحب",
  ai_summary_events: "الحوادث",
  ai_summary_unread: "لم أفهم",
  stage_single_with: "كرة بإرجاع",
  stage_single_without: "كرة بدون إرجاع",
  stage_group: "{size} كرات معًا",
  in_stage: " في المرحلة {stage}",

  // tree / explanations
  total: "المجموع · Total",
  leaves: "ورقة · feuilles",
  leaf_word: "ورقة",
  no_tree_to_download: "لا توجد شجرة للتحميل · Pas d’arbre",
  image_failed: "تعذّر إنشاء الصورة · Échec de l’image",
  save_failed: "تعذّر الحفظ ({code})",
  explain_single_with:
    "{symbol}: في الكيس {bagTotal} كريات منها {available} {symbol} ← {available}/{bagTotal} (بإرجاع: الكيس لا يتغيّر)",
  explain_single_without:
    "{symbol}: في الكيس {bagTotal} كريات منها {available} {symbol} ← {available}/{bagTotal} (بدون إرجاع: ينقص الكيس)",
  explain_group: "سحب {size} كرات معًا: {ways} ÷ C({bagTotal},{size}) = {numerator}/{denominator}",
  choose_on_tree: "حدّد على الشجرة · Choisir sur l’arbre",
  apply: "طبّق · Appliquer",
  event_hint: "بالكلام: كرتان حمراوان على الأقل · Au moins deux rouges",

  // settings
  settings_saved_local: "تُحفظ الإعدادات على هذا الجهاز فقط.",
  settings_saved_local_fr: "Les réglages sont enregistrés uniquement sur cet appareil.",
  settings_no_full_glass: " الزجاج الكامل يعمل في كروم وإيدج، وغيرهما يعرض تمويهاً عادياً.",
  settings_no_full_glass_fr:
    " Le verre liquide complet fonctionne dans Chrome et Edge ; les autres navigateurs affichent un simple flou.",

  // navigation
  back: "رجوع · Retour",
  guide: "دليل الكتابة · Guide",
  settings_label: "الإعدادات",
};

export function t(id, params = {}) {
  const template = MESSAGES[id];
  if (template == null) return id;
  return template.replace(/\{(\w+)\}/g, (_, key) => params[key] ?? "");
}
