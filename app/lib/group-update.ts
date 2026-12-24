// הודעה אחת לכל שיחה בקבוצת site-control-il. רותם 24.12.2026: "לא צריך שהבוט ישלח על אותו לקוח ואותה השיחה הרבה הודעות
// ומזה חוזר על התוכן... תרכז להודעה אחת". עד אז כל תשובה של הבוט הוציאה עדכון 🤖 חדש, ובנוסף התראת 🟢 / ❓ והערת 🔎 נפרדות
// (לקוח אחד, 5 דקות: 10 הודעות). עכשיו ההודעה הראשונה נערכת במקום (editMessage, ווצאפ מרשה עד 15 דקות). אחרי זה הודעה
// חדשה יוצאת רק כשהלקוח כתב משהו חדש, לא על "תודה" או 👍.
//
// השורה הראשונה והשדות "שאלה:", "סיכום:", "אפיון:", "הלקוח כתב:" הם חוזה עם הכלים המקומיים (handoff.js, idan-loop.js,
// deals.js, rali-answers.js), שקוראים אותם מהקבוצה במספר העסקי. לא לשנות אותם בלי לעדכן שם.
export const READY_MARK = "🟢 טל: לקוח מוכן לקנות";
export const ASK_MARK = "❓ טל צריך אותך";
export const UPDATE_MARK = "🤖 Site-Control:";
/** דקה פחות מהמגבלה של ווצאפ: עריכה מאוחרת חוזרת 200 מ-GreenAPI אבל לא מתבצעת */
export const EDIT_WINDOW_S = 14 * 60;

export type GroupMsg = { idMessage?: string; timestamp?: number; type?: string; text: string };
export type Live = { id: string; at: number; text: string };

const hhmm = (sec: number) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jerusalem", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(sec * 1000));
const startOf = (text: string) => (text.match(/🕐 (\d{2}:\d{2})/) || [])[1] || "";
const field = (text: string, label: string) => ((text.match(new RegExp(`^${label}: (.+)$`, "m")) || [])[1] || "").trim();
const line = (s: string, max: number) => s.replace(/\s+/g, " ").trim().slice(0, max);
const FINAL_RE = /^(תשלום|נסגר):/;

/** ההודעה הפתוחה של הלקוח הזה, שעוד אפשר לערוך. שעת ההתחלה שבטקסט מזהה את ההודעה המקורית: בהיסטוריה עריכה יכולה
 *  להופיע כרשומה נוספת עם מזהה ושעה משלה, ורק המקורית ניתנת לעריכה. */
export function findLive(history: GroupMsg[], phone: string, nowS: number): Live | null {
  const mine = history.filter((m) => m.type === "outgoing" && m.idMessage && m.timestamp && startOf(m.text)
    && [READY_MARK, ASK_MARK, UPDATE_MARK].some((k) => m.text.startsWith(k)) && m.text.split("\n")[0].includes(`(${phone})`))
    .sort((a, b) => a.timestamp! - b.timestamp!);
  const originals = mine.filter((m) => nowS - m.timestamp! < EDIT_WINDOW_S && [m.timestamp!, m.timestamp! - 60].some((t) => hhmm(t) === startOf(m.text)));
  if (!originals.length) return null;
  const start = startOf(originals[originals.length - 1].text);
  const orig = originals.find((m) => startOf(m.text) === start)!;
  const newest = mine.filter((m) => startOf(m.text) === start && m.timestamp! >= orig.timestamp!).pop()!;
  return { id: orig.idMessage!, at: orig.timestamp!, text: newest.text };
}

/** "תודה", "סבבה", 👍: לא מוסיף מידע */
export function isAck(said: string): boolean {
  const t = said.replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, "").replace(/[\s.,!'"׳״]+/g, " ").trim();
  return !t || /^((תודה|תןדה|רבה|המון|לך|סבבה|אוקיי?|או קיי?|ok|okay|thanks|בסדר|גמור|מעולה|אחלה|יופי|מצוין|בכיף|בכייף|יום|לילה|ערב|טוב)( |$))+$/i.test(t);
}

export type Turn = {
  phone: string; name: string; from: string; nowS: number;
  /** ready = הלקוח מוכן לקנות; ask = צריך את רלי / רותם; none = עדכון בלבד */
  alert: "ready" | "ask" | "none";
  question: string; summary: string; profile: string; ref: string;
  flags: string[]; corrections: string;
  lastIn: string; earlier: string[]; reply: string;
  /** מה שהלקוח כתב בתור הזה ("" בפנייה יזומה) */
  said: string; proactive: boolean;
  /** תשלום, חשבונית, מייל: שווה הודעה חדשה שמקפיצה התראה, גם כשאפשר לערוך */
  newFact: boolean;
};

/** מה לעשות: לערוך את ההודעה הפתוחה, לשלוח חדשה, או כלום */
export function planUpdate(t: Turn, live: Live | null): { action: "edit" | "send" | "none"; id?: string; text: string } {
  const ack = !t.proactive && isAck(t.said);
  const prevQ = live ? field(live.text, "שאלה") : "";
  const finalNow = FINAL_RE.test(t.question) && prevQ.slice(0, 5) !== t.question.slice(0, 5);
  const fresh = !live || t.newFact || finalNow;
  if (fresh && ack && !t.newFact && !finalNow) return { action: "none", text: "" };
  // שאלה פתוחה לרלי נשארת בהודעה גם כשהלקוח המשיך לכתוב. "תשלום:" / "נסגר:" נשארים רק אחרי "תודה": הודעה עניינית
  // אחריהם אומרת שהלקוח עוד לא סגר, ו-handoff.js היה מעביר אותו לחיוב
  const question = t.question || (prevQ && (ack || !FINAL_RE.test(prevQ)) ? prevQ : "");
  const mark = t.alert === "ready" || (ack && live?.text.startsWith(READY_MARK)) ? READY_MARK : t.alert === "ask" || question ? ASK_MARK : UPDATE_MARK;
  const start = live && !fresh ? startOf(live.text) : hhmm(t.nowS);
  const end = hhmm(t.nowS);
  const earlier = line(t.earlier.filter((x) => !isAck(x)).join(" | "), 400);
  const text = [
    `${mark} (${t.phone})`,
    [t.name, t.from].map((x) => line(x, 90)).filter(Boolean).join(" · "),
    `🕐 ${start}${end !== start ? `, עודכן ${end}` : ""}`,
    t.flags.join(" · "),
    question && `שאלה: ${line(question, 400)}`,
    t.summary && `סיכום: ${line(t.summary, 300)}`,
    t.profile && `אפיון: ${t.profile}`,
    t.ref && `מס' פנייה: ${t.ref}`,
    earlier && `לפני כן כתב: ${earlier}`,
    t.lastIn && `הלקוח כתב: ${line(t.lastIn, 300)}`,
    `הבוט ענה: ${line(t.reply, 350)}`,
    t.corrections && `🔎 הבודק תיקן: ${line(t.corrections, 250)}`,
  ].filter(Boolean).join("\n");
  return live && !fresh ? { action: "edit", id: live.id, text } : { action: "send", text };
}
