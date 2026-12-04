// לשון נקבה בגוף ראשון בקו של רלי. הבוט כותב שם בשם רלי, וההנחיות והבודק דורשים "אני בודקת", "מבינה". בבדיקות על
// יבש (3-4.12.2026) המודל עדיין כתב מדי פעם "אני בודק" או "מבין לגמרי", והבודק לא תמיד תפס. לכן תיקון קבוע אחרי המודל,
// רק למקרים שבהם ברור שזה גוף ראשון: הפועל בא אחרי "אני", פועל שני שמחובר אליו ("אני בודקת וחוזר אליך"), או "מבין"
// בתחילת משפט ("מבין לגמרי"). פועל שמתייחס ללקוח או למישהו אחר ("אתה יכול", "והוא חוזר אליך") לא משתנה. עבר ועתיד
// בגוף ראשון ("בדקתי", "אבדוק") זהים בזכר ובנקבה ואין מה לתקן בהם.
const FEM: Record<string, string> = {
  מבין: "מבינה", בודק: "בודקת", שולח: "שולחת", ממליץ: "ממליצה", חוזר: "חוזרת", מתקשר: "מתקשרת", יכול: "יכולה", שמח: "שמחה",
  מעדכן: "מעדכנת", יודע: "יודעת", מציע: "מציעה", רושם: "רושמת", מעביר: "מעבירה", זמין: "זמינה", מוודא: "מוודאת", ממשיך: "ממשיכה",
  מסכים: "מסכימה", מתנצל: "מתנצלת", חושב: "חושבת", מניח: "מניחה", מצרף: "מצרפת", מתאם: "מתאמת", בטוח: "בטוחה", מוכן: "מוכנה",
  עוזר: "עוזרת", מחזיר: "מחזירה", מבטיח: "מבטיחה", דואג: "דואגת", מסדר: "מסדרת", מכין: "מכינה", מברר: "מבררת", מזמין: "מזמינה",
  מאשר: "מאשרת", מטפל: "מטפלת", נמצא: "נמצאת", מקבל: "מקבלת", מוסיף: "מוסיפה", שומר: "שומרת", מסביר: "מסבירה", פנוי: "פנויה",
};
const WORDS = Object.keys(FEM).join("|");
// "אני", וגם "ואני", "שאני", "כשאני", עם מילה קטנה באמצע ("אני כבר שולח")
const AFTER_ANI = new RegExp(`(^|[^א-ת])((?:ו|ש|כש|וש|וכש)?אני(?: (?:לא|כבר|עדיין|גם|רק|ממש|כן|תמיד))?) (${WORDS})(?![א-ת])`, "g");
const SENTENCE_START = /(^|[.!?\n]\s*)מבין (לגמרי|אותך|את זה|לחלוטין)/g;
// פועל שני באותו משפט, אחרי "אני": "אני בודקת עכשיו מול היבואן וחוזר אליך"
const AND_VERB = new RegExp(` ו(${WORDS})(?![א-ת])`, "g");
// נושא אחר בזכר בין ה"אני" לפועל השני: אז הפועל שלו, לא של רלי ("אני מעבירה לעידן, והוא חוזר אליך")
const OTHER_SUBJECT = /(^|[\s,])(?:ו|ש|כש)?(?:הוא|אתה|המתקין|עידן|רותם|השליח|הטכנאי)(?=[\s,]|$)|(^|[\s,])(?:ו|ש)היבואן(?=[\s,]|$)/;
const ANI = /(^|[^א-ת])(?:ו|ש|כש|וש|וכש)?אני(?![א-ת])/g;

export function feminineFirstPerson(text: string): string {
  const fixed = text
    .replace(AFTER_ANI, (_m, pre: string, ani: string, w: string) => `${pre}${ani} ${FEM[w]}`)
    .replace(SENTENCE_START, "$1מבינה $2");
  return fixed.split(/(?<=[.!?\n])/).map((sentence) => sentence.replace(AND_VERB, (m: string, w: string, at: number) => {
    let lastAni = -1;
    for (const x of sentence.slice(0, at).matchAll(ANI)) lastAni = (x.index ?? 0) + x[0].length;
    return lastAni >= 0 && !OTHER_SUBJECT.test(sentence.slice(lastAni, at)) ? ` ו${FEM[w]}` : m;
  })).join("");
}

// רותם 4.12.2026: "שללקוח לא יגיע בבת אחת צ'אנק גדול של מילים. שקודם כל יתחיל ב'היי אסף', ואז יעלה כזה כאילו הוא
// כותב, ואז יהיה עוד 2 משפטים, אחר כך עוד כתיבה, ואז עוד 2 משפטים, שזה יהיה כאילו בן אדם אמיתי כותב את זה".
// התשובה של הבוט נכתבת בחלקים קצרים עם שורה ריקה ביניהם, וכל חלק יוצא כהודעה נפרדת עם "מקליד..." לפניה.
const GREETING_RE = /^(היי|הי |שלום|אהלן|בוקר טוב|בוקר אור|צהריים טובים|ערב טוב|שבוע טוב)/;
const SENTENCE_END = /(?<=[.!?…])\s+(?=\S)/;

/** מחלק תשובה להודעות קצרות: לפי שורות ריקות; פסקה ארוכה מתחלקת לשני משפטים בהודעה. קישורי המוצרים יוצאים בהודעה אחת,
 *  לפני השאלה שבסוף (כדי שהדבר האחרון שהלקוח רואה הוא השאלה). עד max הודעות טקסט, ועוד אחת לקישורים. */
export function humanChunks(body: string, links: string[] = [], max = 4): string[] {
  let parts = body.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).flatMap((p) => {
    if (p.length <= 170) return [p];
    const sentences = p.split(SENTENCE_END).map((x) => x.trim()).filter(Boolean);
    if (sentences.length < 2) return [p];
    const out: string[] = [];
    for (let i = 0; i < sentences.length; i += 2) out.push(sentences.slice(i, i + 2).join(" "));
    return out;
  });
  // פנייה כפולה ("בוקר טוב אבי," ואחריה "היי, אני רלי..."): קורה כשהבודק משכתב את הפתיחה. משאירים ברכה אחת
  if (parts.length > 1 && parts[0].length < 45 && GREETING_RE.test(parts[0])) parts[1] = parts[1].replace(/^(?:היי|הי|שלום|אהלן)[,!. ]+\s*/, "").trim() || parts[1];
  // יותר מדי חלקים: מאחדים את השניים שלפני האחרון, והחלק האחרון (בדרך כלל השאלה) נשאר לבד
  while (parts.length > max) parts.splice(parts.length - 3, 2, `${parts[parts.length - 3]}\n${parts[parts.length - 2]}`);
  const linkMsg = links.filter(Boolean).join("\n\n");
  if (linkMsg) {
    // לפני השאלה שבסוף, אבל לא מיד אחרי "היי אסף 🙂": כשיש רק פנייה ושאלה, הקישור יוצא אחרון
    const endsWithQuestion = parts.length > 1 && /\?\s*$/.test(parts[parts.length - 1]);
    const onlyGreetingBefore = parts.length === 2 && parts[0].length < 45 && GREETING_RE.test(parts[0]);
    if (endsWithQuestion && !onlyGreetingBefore) parts.splice(parts.length - 1, 0, linkMsg);
    else parts.push(linkMsg);
  }
  if (!parts.length) parts = [body.trim()].filter(Boolean);
  return parts.map((p) => p.slice(0, 3500));
}

/** כמה זמן "מקליד..." לפני הודעה: לפי האורך שלה, בין שנייה וחצי לשבע שניות */
export const typingMs = (text: string): number => Math.max(1500, Math.min(7000, Math.round(900 + text.length * 40)));

/** ניקוי אחרון לפני שליחה בקו של רלי: לשון נקבה בגוף ראשון, ובלי ניקוד (בבדיקה על יבש של 4.12.2026 הבודק כתב "אבּי" עם דגש) */
export const raliPolish = (text: string): string => feminineFirstPerson(text).replace(/[\u0591-\u05C7]/g, "");
