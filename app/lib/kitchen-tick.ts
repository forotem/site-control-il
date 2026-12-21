// שלב 2 של בוט מטבחי החוץ (רותם 2.12.2026: "תבנה גם את שלב 2"): מה שקורה לפי השעון ולא לפי הודעה של לקוח.
// נקרא כל רבע שעה מ-/api/whatsapp/kitchen/tick (Vercel cron). אין כאן מודל ואין שום הודעה ללקוח: רק הודעות לרלי ולרותם.
//  1. תזכורת לרלי לפני שיחה שנקבעה (ברבע השעה שלפניה).
//  2. שעתיים אחרי שעת השיחה, אם רלי לא כתבה בשיחה עם הלקוח: שאלה אחת, "דיברת איתו? מה יצא?". היא עונה לרותם בווצאפ.
//  3. לקוח שכתב ולא קיבל תשובה שעתיים בשעות העבודה: שורה לרותם.
//  4. סיכום יומי לרותם: א'-ה' ב-17:30, שישי ב-13:00.
//  5. (4.12.2026) בין 9:00 ל-12:00: דני חוזר ביוזמתו למי שפנה מחוץ לשעות. זה החלק היחיד כאן ששולח הודעה ללקוח.
// אין זיכרון בצד: מה כבר נשלח נקרא מהשיחות עצמן בקו של רלי (ההודעות לרותם יוצאות ממנו, וההודעות לרלי נכנסות אליו),
// כך ששום דבר לא נשלח פעמיים גם אם הנתיב נקרא פעמיים.
import { CUSTOMER_WA, KITCHEN_GROUP, OPS_WA, greenApi, sendWhatsAppId } from "./store-notify";
import { CHAG, hourIL, il, restDay } from "./il-time";
import { NIGHT_MARK, RALI_PAUSE_MIN, bookedCall, kitchenChatState, kitchenStart, kitchenTurn, offHours, type KH, type KitchenKind } from "./kitchen-bot";

export type TM = KH & { chatId?: string; senderName?: string; quotedMessage?: { textMessage?: string; caption?: string; extendedTextMessage?: { text?: string } } };
/** ההודעה שדני שולח לרלי כשאין לו תשובה, וההודעה לרותם אחרי שהתשובה שלה הועברה ללקוח */
export const ASK_RALI_NOTE = "💬 לקוח של מטבחי החוץ מחכה לתשובה ממך";
export const RELAY_NOTE = "↩️ מטבחי חוץ: דני העביר";
export const RALI_LIST = "📋 מטבחי חוץ, מה מחכה לך היום";
export type RaliReply = { phone: string; text: string; at: number };
/** התשובות לשאלות של דני: הודעות Reply על ASK_RALI_NOTE — מרלי מהטלפון (outgoing + sendByApi=false), ובקבוצה
 *  (allowIncoming=true) גם מרותם או ממשה (incoming). */
export function raliReplies(opsChat: TM[], allowIncoming = false): RaliReply[] {
  const out: RaliReply[] = [];
  for (const m of opsChat) {
    const fromRali = m.type === "outgoing" && m.sendByApi === false;
    const fromGroupMember = allowIncoming && m.type === "incoming";
    if ((!fromRali && !fromGroupMember) || !m.quotedMessage) continue;
    const q = String(m.quotedMessage.textMessage || m.quotedMessage.extendedTextMessage?.text || m.quotedMessage.caption || "");
    const ph = /(05\d)-(\d{7})/.exec(q);
    const text = textOf(m).trim();
    if (!q.includes(ASK_RALI_NOTE) || !ph || !text) continue;
    out.push({ phone: `972${ph[1].slice(1)}${ph[2]}`, text, at: m.timestamp || 0 });
  }
  return out;
}
const SITE_MARK = "מטבחי חוץ";
export const REMIND_MARK = "⏰ שיחה בעוד";
export const ASK_MARK = "📋 דיברת עם";
export const WAIT_MARK = "⏳ מטבחי חוץ:";
export const DIGEST_MARK = "📊 מטבחי חוץ, סיכום";
const KIND_HE: Record<KitchenKind, string> = { card: "טופס עם תכנון", quote: "הצעה בווצאפ", form: "טופס בלי תכנון", ad: "פנייה כללית" };
const textOf = (m: KH) => String(m.textMessage || m.extendedTextMessage?.text || m.caption || "");
const said = (m: KH) => textOf(m) || (m.typeMessage === "audioMessage" ? "[הודעה קולית]" : m.typeMessage === "imageMessage" ? "[תמונה]" : m.typeMessage ? `[${m.typeMessage}]` : "");
const local = (phone: string) => phone.replace(/^972(\d{2})/, "0$1-");
const naiveIL = (d: Date) => { const [y, mo, da] = il(d, { year: "numeric", month: "2-digit", day: "2-digit" }, "en-CA").split("-").map(Number); return Date.UTC(y, mo - 1, da, hourIL(d), Number(il(d, { minute: "2-digit" }))) / 60000; };
const dayIL = (d: Date) => il(d, { year: "numeric", month: "2-digit", day: "2-digit" }, "en-CA");
const wdIL = (d: Date) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(il(d, { weekday: "short" }));
const workDay = (d: Date) => wdIL(d) <= 4 && !CHAG.includes(dayIL(d));
const working = (d: Date) => workDay(d) && hourIL(d) >= 9 && hourIL(d) < 17;
/** תשובה שלא מחכה למענה: תודה, אוקיי, לא תודה, אימוג'י */
const CLOSING = /^((תודה( רבה)?|אוקי+|אוקיי+|בסדר( גמור)?|מעולה|סבבה|טוב|יופי|לא תודה|תודה,? לא|לא כרגע|לא עכשיו|אולי בהמשך|לא רלוונטי|לא מעוניינ?ת?|ok|okay)[\s.!,🙏👍]*)+$|^[\s.\-!?,…🙏👍❤️😊🙂]*$/i;

export type Chat = { phone: string; name: string; msgs: TM[]; kind: KitchenKind; startAt: number; lastIn?: TM; lastOut?: TM; raliWrote: boolean; raliAt: number; botReplies: number; booked: ReturnType<typeof bookedCall> };

/** השיחות של מטבחי החוץ מתוך כל ההודעות האחרונות בקו של רלי (נכנסות ויוצאות, כל השיחות) */
export function kitchenChats(all: TM[], now: Date): Chat[] {
  const by = new Map<string, TM[]>();
  for (const m of all) {
    const id = String(m.chatId || "");
    if (!/^9725\d{8}@c\.us$/.test(id)) continue;
    const phone = id.replace("@c.us", "");
    if (phone === OPS_WA || phone === CUSTOMER_WA) continue;
    if (!by.has(phone)) by.set(phone, []);
    by.get(phone)!.push(m);
  }
  const out: Chat[] = [];
  for (const [phone, list] of by) {
    const msgs = [...list].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    const start = kitchenStart(msgs);
    if (!start) continue;
    const after = msgs.filter((m) => (m.timestamp || 0) >= (start.at || 0));
    const lastIn = [...after].reverse().find((m) => m.type === "incoming" && m.typeMessage !== "reactionMessage");
    const lastOut = [...after].reverse().find((m) => m.type === "outgoing");
    out.push({
      phone, msgs, kind: start.kind, startAt: start.at,
      name: [...msgs].reverse().find((m) => m.type === "incoming" && m.senderName)?.senderName || "לקוח",
      lastIn, lastOut,
      raliWrote: after.some((m) => m.type === "outgoing" && m.sendByApi === false),
      raliAt: Math.max(0, ...after.filter((m) => m.type === "outgoing" && m.sendByApi === false).map((m) => m.timestamp || 0)),
      botReplies: after.filter((m, i) => m.type === "outgoing" && m.sendByApi !== false && (m.timestamp || 0) > start.at + 5 && !(i > 0 && after[i - 1].type === "outgoing" && after[i - 1].sendByApi !== false && (after[i - 1].timestamp || 0) > start.at + 5)).length,
      booked: bookedCall(msgs, now),
    });
  }
  return out.sort((a, b) => (b.lastIn?.timestamp || b.startAt) - (a.lastIn?.timestamp || a.startAt));
}

/** היסטוריית שיחה, עם ניסיון שני אחרי שתי שניות: כשכמה קריאות באות ברצף GreenAPI מחזיר לפעמים כלום (נראה באבחון של 6.12.2026) */
async function chatHistory(phone: string): Promise<KH[]> {
  for (let i = 0; i < 2; i++) {
    const h = await greenApi<KH[]>("getChatHistory", { chatId: `${phone}@c.us`, count: 40 }, undefined, "customer", 15_000);
    if (h?.length) return [...h].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    if (!i) await new Promise((r) => setTimeout(r, 2000));
  }
  return [];
}

export type TickPlan = { toRali: string[]; toRotem: string[]; morning: { phone: string; name: string }[]; followups: { phone: string; name: string }[]; answers: { phone: string; text: string; key: string }[]; resume: { phone: string; name: string }[] };
export const FOLLOWUP_NOTE = "🔁 מטבחי חוץ: דני עשה פולו-אפ";
/** הערה שדני שולח לרותם כשהלקוח אמר שהוא לא מעוניין (kitchen-bot.ts) */
const DECLINED_NOTE = "🚫 מטבחי חוץ:";
/** לקוח שאמר שהוא לא מעוניין, בכל ניסוח */
const DECLINED = /לא\s+(מעוניינ|רלוונטי|רלבנטי)|קיבלתי\s+הצעה|סגרתי\s+(עם|כבר)|הזמנתי\s+(כבר|ממקום)|תורידו\s+אותי|אל\s+תשלחו/;

/** מה צריך לצאת עכשיו. all: ההודעות האחרונות בקו של רלי (כולל השיחה עם המספר של רותם, שבה רואים מה כבר נשלח) */
export function planTick(all: TM[], now: Date, replies: RaliReply[] = []): TickPlan {
  const plan: TickPlan = { toRali: [], toRotem: [], morning: [], followups: [], answers: [], resume: [] };
  if (restDay(now)) return plan;
  const chats = kitchenChats(all, now);
  // עדכונים ומשימות לרלי נשלחים לקבוצת מטבחי החוץ (21.12.2026); קוראים גם מ-OPS_WA כדי לשמור על זיכרון של הודעות קודמות
  const updates = all.filter((m) => String(m.chatId || "") === KITCHEN_GROUP || String(m.chatId || "") === `${OPS_WA}@c.us`);
  const toRotem = updates.filter((m) => m.type === "outgoing").map(textOf); // מהקו של רלי אל קבוצת העדכונים (והיסטוריה מרותם)
  const toRali = updates.filter((m) => m.type === "incoming").map(textOf); // מהמספר של רותם אל קבוצת העדכונים (והיסטוריה בפרטי)
  const n = naiveIL(now), nowS = now.getTime() / 1000;

  for (const c of chats) {
    const b = c.booked;
    if (b) {
      const key = `${local(c.phone)} (${b.label === "מיד אחרי ההודעה" ? "שיחה מיידית" : b.label})`;
      // 1. תזכורת: השיחה מתחילה ברבע השעה הקרובה
      if (b.label !== "מיד אחרי ההודעה" && b.at - n >= 0 && b.at - n <= 15 && !toRali.some((t) => t.includes(REMIND_MARK) && t.includes(key)))
        plan.toRali.push(`${REMIND_MARK} ${Math.max(1, Math.round(b.at - n))} דקות, ללקוח של ${SITE_MARK}\n${c.name}, ${key}`);
      // 2. שעתיים אחרי, בשעות העבודה (ואם השעתיים נגמרו בערב: למחרת בבוקר), עד 3 ימים, ורק אם רלי לא כתבה לו מאז
      const callS = nowS - (n - b.at) * 60;
      const raliAfter = c.msgs.some((m) => m.type === "outgoing" && m.sendByApi === false && (m.timestamp || 0) >= callS - 600);
      if (n - b.at >= 120 && n - b.at < 3 * 1440 && working(now) && !raliAfter && !toRali.some((t) => t.includes(ASK_MARK) && t.includes(key)))
        plan.toRali.push(`${ASK_MARK} ${c.name}, ${key}?\nזה הלקוח של ${SITE_MARK} שביקש שיחה. תכתבי לרותם כאן במילה מה יצא, או "לא ענה" 🙏`);
    }
    // 3. לקוח שמחכה לתשובה: ההודעה האחרונה שלו, אף אחד לא ענה אחריה, שעתיים בתוך שעות העבודה של היום, עד 3 ימים
    const li = c.lastIn;
    if (li && working(now) && (!c.lastOut || (c.lastOut.timestamp || 0) < (li.timestamp || 0)) && !CLOSING.test(textOf(li).trim()) && nowS - (li.timestamp || 0) < 3 * 86400) {
      const dayStart = n - (hourIL(now) - 9) * 60 - Number(il(now, { minute: "2-digit" })); // 9:00 היום
      const since = Math.max(naiveIL(new Date((li.timestamp || 0) * 1000)), dayStart);
      const at = il(new Date((li.timestamp || 0) * 1000), { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }, "he-IL");
      const key = `${local(c.phone)} (${at})`;
      if (n - since >= 120 && !toRotem.some((t) => t.includes(WAIT_MARK) && t.includes(key)))
        plan.toRotem.push(`${WAIT_MARK} ${c.name}, ${key} מחכה לתשובה ואף אחד לא ענה.\n"${said(li).replace(/\s+/g, " ").slice(0, 160)}"`);
    }
  }

  // 5. הבוקר (רותם 4.12.2026): מי שפנה מחוץ לשעות וקיבל את הודעת הלילה, או שלא קיבל תשובה בכלל (לילה, שבת), מקבל
  // בין 9:00 ל-12:00 תור יזום של דני. לא כשרלי כבר כתבה לו, ולא לפנייה ישנה מ-60 שעות
  const h9 = hourIL(now);
  if (h9 >= 9 && h9 < 12) for (const c of chats) {
    if ((c.raliAt && nowS - c.raliAt < RALI_PAUSE_MIN * 60) || nowS - c.startAt > 60 * 3600) continue;
    const afterNight = Boolean(c.lastOut && c.lastOut.sendByApi !== false && textOf(c.lastOut).includes(NIGHT_MARK));
    const li = c.lastIn, at = li ? new Date((li.timestamp || 0) * 1000) : null;
    const unanswered = Boolean(li && at && (!c.lastOut || (c.lastOut.timestamp || 0) < (li.timestamp || 0)) && (offHours(at) || restDay(at)) && nowS - (li.timestamp || 0) > 1800 && !CLOSING.test(textOf(li).trim()));
    if (afterNight || unanswered) plan.morning.push({ phone: c.phone, name: c.name });
  }

  // 6. פולו-אפ (רותם 4.12.2026): שלושה עד חמישה ימים בלי שום הודעה בשיחה, פעם אחת, בימי עבודה בין 10:00 ל-13:00.
  // לא למי שרלי כתבה לו, לא למי שנקבעה לו שיחה, ולא למי שכתב שהוא לא מעוניין
  if (workDay(now) && h9 >= 10 && h9 < 13) for (const c of chats) {
    if ((c.raliAt && nowS - c.raliAt < 72 * 3600) || c.booked) continue;
    const lastAt = Math.max(c.lastIn?.timestamp || 0, c.lastOut?.timestamp || 0, c.startAt);
    if (nowS - lastAt < 72 * 3600 || nowS - lastAt > 130 * 3600) continue;
    if (c.lastIn && CLOSING.test(textOf(c.lastIn).trim()) && /לא/.test(textOf(c.lastIn))) continue;
    // 18.12.2026: גם כשהסירוב לא היה ההודעה האחרונה או לא היה קצר ("לא רלוונטי בסוף תודה"): סירוב באחת מהודעות
    // הלקוח, או הערת 🚫 שדני כבר שלח לרותם על הלקוח הזה, עוצרים את הפולו-אפ
    if (c.msgs.some((m) => m.type === "incoming" && DECLINED.test(textOf(m)))) continue;
    if (toRotem.some((t) => t.split("\n").some((l) => l.startsWith(DECLINED_NOTE) && l.includes(local(c.phone))))) continue;
    if (toRotem.some((t) => t.includes(FOLLOWUP_NOTE) && t.includes(local(c.phone)))) continue;
    plan.followups.push({ phone: c.phone, name: c.name });
  }

  // 9. חוזר לשיחה אחרי רלי (רותם 4.12.2026): הלקוח כתב בתוך עשר הדקות שאחרי הודעה של רלי, ולכן דני לא ענה לו. עכשיו,
  // כשעברו עשר דקות מההודעה שלה ואף אחד לא ענה, דני קורא את השיחה (כולל מה שהיא כתבה) ועונה. עד שלוש שעות אחורה
  // (4.12.2026, אחר כך) גם בלי רלי: הודעה של לקוח שנשארה עשר דקות בלי תשובה (תקלה רגעית אצל המודל או בווצאפ) נענית כאן.
  // מה שהבוט לא עונה עליו בכוונה (העברה לרלי, תקרה יומית, הצעה ישנה) נעצר בבדיקת השיחה לפני התור
  for (const c of chats) {
    const li = c.lastIn;
    if (!li || CLOSING.test(textOf(li).trim())) continue;
    const ts = li.timestamp || 0;
    if ((c.lastOut && (c.lastOut.timestamp || 0) > ts) || nowS - ts > 3 * 3600) continue;
    if (c.raliAt && nowS - c.raliAt < RALI_PAUSE_MIN * 60) continue;
    const afterRali = c.raliAt > 0 && ts >= c.raliAt && ts - c.raliAt <= RALI_PAUSE_MIN * 60;
    if (!afterRali && nowS - ts < 10 * 60) continue;
    plan.resume.push({ phone: c.phone, name: c.name });
  }
  // 7. התשובות של רלי (רותם 4.12.2026): Reply שלה על שאלה של דני, מ-48 השעות האחרונות, שעוד לא הועבר ללקוח. לא בלילה
  if (!offHours(now)) for (const r of replies) {
    if (nowS - r.at > 48 * 3600 || nowS - r.at < 60) continue;
    const key = `${local(r.phone)}, ${il(new Date(r.at * 1000), { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }, "he-IL")}`;
    if (toRotem.some((t) => t.includes(RELAY_NOTE) && t.includes(key))) continue;
    plan.answers.push({ phone: r.phone, text: r.text, key });
  }
  // 8. הרשימה של רלי לבוקר: שאלות שעוד לא ענתה עליהן (מארבעת הימים האחרונים) ושיחות של היום. רק כשיש משהו
  if (workDay(now) && h9 === 9 && !toRali.some((t) => t.startsWith(`${RALI_LIST} (${il(now, { day: "numeric", month: "numeric" }, "he-IL")})`))) {
    const items: string[] = [];
    for (const m of updates.filter((o) => o.type === "incoming" && textOf(o).includes(ASK_RALI_NOTE) && nowS - (o.timestamp || 0) < 4 * 86400)) {
      const tx = textOf(m), ph = /(05\d)-(\d{7})/.exec(tx);
      if (!ph) continue;
      const phone = `972${ph[1].slice(1)}${ph[2]}`, chat = chats.find((c) => c.phone === phone);
      if (replies.some((r) => r.phone === phone && r.at > (m.timestamp || 0)) || (chat && chat.raliAt > (m.timestamp || 0))) continue;
      const lines = tx.split("\n");
      items.push(`• שאלה: ${lines[0].replace(`${ASK_RALI_NOTE}: `, "").slice(0, 140)} (${(lines[1] || "").trim()})`);
    }
    const nMid9 = n - h9 * 60 - Number(il(now, { minute: "2-digit" }));
    for (const c of chats) if (c.booked && c.booked.at >= nMid9 && c.booked.at < nMid9 + 1440 && c.booked.label !== "מיד אחרי ההודעה") items.push(`• שיחה: ${c.booked.label}, ${c.name}, ${local(c.phone)}`);
    if (items.length) plan.toRali.push(`${RALI_LIST} (${il(now, { day: "numeric", month: "numeric" }, "he-IL")})\n${items.slice(0, 12).join("\n")}\nעל שאלה עונים ב-Reply על ההודעה של השאלה, ודני מעביר ללקוח. את המכירה עצמה דני מנהל; שיחה היא שיחת סגירה.`);
  }

  // 4. הסיכום היומי
  const wd = wdIL(now), h = hourIL(now), mi = Number(il(now, { minute: "2-digit" }));
  const due = (workDay(now) && (h > 17 || (h === 17 && mi >= 30)) && h < 21) || (wd === 5 && !CHAG.includes(dayIL(now)) && h >= 13 && h < 16);
  const today = il(now, { weekday: "long", day: "numeric", month: "numeric" }, "he-IL");
  const head = `${DIGEST_MARK} ${today}`;
  if (due && !toRotem.some((t) => t.startsWith(head))) plan.toRotem.push(digest(chats, updates, now, head));
  return plan;
}

/** הסיכום היומי: מה קרה היום (מחצות), בלי מודל */
export function digest(chats: Chat[], ops: TM[], now: Date, head: string): string {
  const n = naiveIL(now), nowS = now.getTime() / 1000;
  const midnight = nowS - (hourIL(now) * 60 + Number(il(now, { minute: "2-digit" }))) * 60;
  const isToday = (t?: number) => (t || 0) >= midnight;
  const fresh = chats.filter((c) => isToday(c.startAt));
  const active = chats.filter((c) => isToday(c.lastIn?.timestamp) || isToday(c.startAt));
  const L: string[] = [head];
  const kinds = (["quote", "card", "form", "ad"] as KitchenKind[]).map((k) => [k, fresh.filter((c) => c.kind === k).length] as const).filter(([, x]) => x);
  L.push(fresh.length ? `לידים חדשים בווצאפ: ${fresh.length} (${kinds.map(([k, x]) => `${KIND_HE[k]} ${x}`).join(", ")})` : "לידים חדשים בווצאפ: אין");
  const state = (c: Chat) => {
    const li = c.lastIn, answered = li && c.lastOut && (c.lastOut.timestamp || 0) > (li.timestamp || 0);
    const bits: string[] = [];
    if (!li) bits.push("לא ענה להודעת הפתיחה");
    else if (CLOSING.test(textOf(li).trim()) && /לא/.test(textOf(li))) bits.push("לא מעוניין");
    else if (!answered && !CLOSING.test(textOf(li).trim())) bits.push(`מחכה לתשובה: "${said(li).replace(/\s+/g, " ").slice(0, 60)}"`);
    if (c.booked) bits.push(c.booked.label === "מיד אחרי ההודעה" ? "ביקש שיחה מיד" : `שיחה: ${c.booked.label}${c.booked.past ? (c.raliWrote ? ", רלי כתבה לו" : ", אין סימן שהתקיימה") : ""}`);
    bits.push(c.raliWrote ? "רלי בשיחה" : c.botReplies === 1 ? "דני ענה פעם אחת" : c.botReplies ? `דני ענה ${c.botReplies} פעמים` : "אף אחד לא ענה");
    return bits.join(" · ");
  };
  if (active.length) {
    L.push("", "*השיחות של היום:*");
    for (const c of active.slice(0, 14)) L.push(`• ${c.name}, ${local(c.phone)} (${KIND_HE[c.kind]}): ${state(c)}`);
    if (active.length > 14) L.push(`ועוד ${active.length - 14}.`);
  }
  // שיחות: של היום (עם מה שידוע עליהן), של הימים הקרובים, ושל ימים קודמים שאין סימן שהתקיימו
  const nMid = n - hourIL(now) * 60 - Number(il(now, { minute: "2-digit" }));
  const raliAfter = (c: Chat) => { const callS = nowS - (n - c.booked!.at) * 60; return c.msgs.some((m) => m.type === "outgoing" && m.sendByApi === false && (m.timestamp || 0) >= callS - 600); };
  const label = (c: Chat) => (c.booked!.label === "מיד אחרי ההודעה" ? "שיחה מיידית" : c.booked!.label);
  const booked = chats.filter((c) => c.booked).sort((a, b) => a.booked!.at - b.booked!.at);
  const callsToday = booked.filter((c) => c.booked!.at >= nMid && c.booked!.at < nMid + 1440);
  if (callsToday.length) { L.push("", "*שיחות שנקבעו להיום:*"); for (const c of callsToday.slice(0, 10)) L.push(`• ${label(c)}: ${c.name}, ${local(c.phone)}: ${!c.booked!.past ? "עוד לא הגיעה השעה" : raliAfter(c) ? "רלי כתבה לו אחר כך" : "אין סימן שהתקיימה"}`); }
  const next = booked.filter((c) => c.booked!.at >= nMid + 1440);
  if (next.length) { L.push("", "*שיחות שנקבעו לימים הקרובים:*"); for (const c of next.slice(0, 8)) L.push(`• ${label(c)}: ${c.name}, ${local(c.phone)}`); }
  const open = booked.filter((c) => c.booked!.at < nMid && nMid - c.booked!.at < 4 * 1440 && !raliAfter(c));
  if (open.length) { L.push("", "*שיחות מימים קודמים בלי סימן שהתקיימו:*"); for (const c of open.slice(0, 8)) L.push(`• ${label(c)}: ${c.name}, ${local(c.phone)}`); }
  const asked = ops.filter((m) => m.type === "outgoing" && isToday(m.timestamp)).flatMap((m) => textOf(m).split("\n")).filter((t) => t.startsWith("❓")).map((t) => t.replace(/^❓ מטבחי חוץ: /, ""));
  if (asked.length) { L.push("", "*שאלות שלדני לא הייתה תשובה עליהן:*"); for (const t of asked.slice(0, 8)) L.push(`• ${t.slice(0, 160)}`); }
  L.push("", "מי שמילא טופס בלי ווצאפ מופיע רק בטבלה.");
  return L.join("\n").slice(0, 3800);
}

/** ריצה אחת: קורא את הקו של רלי ושולח מה שצריך. dry: רק מחזיר */
export async function kitchenTick(o: { now?: Date; dry?: boolean; budgetMs?: number } = {}): Promise<{ ok: boolean; why?: string; plan?: TickPlan; diag?: Record<string, unknown>[]; sent?: number; morning?: number; followups?: number; answers?: number; resumed?: number }> {
  const now = o.now || new Date();
  const t0 = Date.now();
  if (restDay(now)) return { ok: true, why: "shabbat" };
  const minutes = 6 * 1440; // שישה ימים: הפולו-אפ מסתכל על שיחות ששקטות שלושה עד חמישה ימים
  const [inc, outg] = await Promise.all([
    greenApi<TM[]>("lastIncomingMessages", undefined, { minutes }, "customer", 20_000),
    greenApi<TM[]>("lastOutgoingMessages", undefined, { minutes }, "customer", 20_000),
  ]);
  // בלי שתי הרשימות לא שולחים כלום: בלי היוצאות היינו חושבים ששום דבר עוד לא נשלח
  if (!inc || !outg) return { ok: false, why: "no history" };
  const all = [...inc.map((m) => ({ ...m, type: "incoming" })), ...outg.map((m) => ({ ...m, type: "outgoing" }))];
  // קבוצת מטבחי החוץ (שם רלי/רותם עונים ב-Reply לדני) + הצ'אט הפרטי לתקופת מעבר
  const [groupChat, opsChat] = await Promise.all([
    greenApi<TM[]>("getChatHistory", { chatId: KITCHEN_GROUP, count: 80 }, undefined, "customer", 15_000),
    greenApi<TM[]>("getChatHistory", { chatId: `${OPS_WA}@c.us`, count: 40 }, undefined, "customer", 15_000),
  ]);
  const plan = planTick(all, now, [...raliReplies(groupChat || [], true), ...raliReplies(opsChat || [], false)]);
  if (o.dry) {
    // אבחון (6.12.2026): מה הבוט רואה בכל שיחת מטבחים מארבעת הימים האחרונים. קריאה בלבד, שום דבר לא נשלח
    const nowS = now.getTime() / 1000, diag: Record<string, unknown>[] = [];
    const hm = (t?: number) => (t ? il(new Date(t * 1000), { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }, "he-IL") : "");
    for (const c of kitchenChats(all, now).filter((c) => nowS - Math.max(c.lastIn?.timestamp || 0, c.startAt) < 4 * 86400).slice(0, 40)) {
      const waiting = Boolean(c.lastIn && (!c.lastOut || (c.lastOut.timestamp || 0) < (c.lastIn.timestamp || 0)));
      const d: Record<string, unknown> = { phone: local(c.phone), name: c.name, kind: c.kind, start: hm(c.startAt), lastIn: hm(c.lastIn?.timestamp), lastInText: c.lastIn ? said(c.lastIn).replace(/\s+/g, " ").slice(0, 70) : "", lastOut: hm(c.lastOut?.timestamp), lastOutApi: c.lastOut?.sendByApi, lastOutText: c.lastOut ? said(c.lastOut).replace(/\s+/g, " ").slice(0, 50) : "", rali: hm(c.raliAt), bot: c.botReplies, waiting };
      if (waiting && diag.filter((x) => x.state).length < 12) {
        const msgs = await chatHistory(c.phone);
        d.state = msgs.length ? kitchenChatState(msgs, now).why || "ok" : "no history";
        d.stateMorning = msgs.length ? kitchenChatState(msgs, now, false, true).why || "ok" : "";
        if (d.state === "ok" && diag.filter((x) => x.turn).length < 3) {
          const r = await kitchenTurn({ msgs, phone: c.phone, name: c.name === "לקוח" ? undefined : c.name, budgetMs: 60_000, dry: true, now }).catch((e) => ({ sent: false, why: `threw: ${e instanceof Error ? e.message : e}` }));
          d.turn = { why: r.why, reply: "reply" in r ? r.reply : undefined, handoff: "handoff" in r ? r.handoff : undefined };
        }
        d.tail = msgs.slice(-6).map((m) => `${hm(m.timestamp)} ${m.type === "incoming" ? "<" : m.sendByApi === false ? "R>" : "B>"} ${said(m).replace(/\s+/g, " ").slice(0, 60)}`);
      }
      diag.push(d);
    }
    return { ok: true, plan, diag };
  }
  let sent = 0;
  for (const t of plan.toRali.slice(0, 6)) if (await sendWhatsAppId(KITCHEN_GROUP, t, "ops").catch(() => null)) sent++;
  for (const t of plan.toRotem.slice(0, 6)) if (await sendWhatsAppId(KITCHEN_GROUP, t, "customer").catch(() => null)) sent++;
  // תורות הבוקר: עם ההיסטוריה המלאה של כל שיחה, ורק אם הבוט עדיין רשאי לענות בה. תור עם תמונה לוקח עד דקה
  let morning = 0;
  let tried_morning = 0;
  for (const m of plan.morning) {
    if (tried_morning >= 4) break;
    const left = (o.budgetMs ?? 55_000) - (Date.now() - t0);
    if (left < 50_000) break;
    const msgs = await chatHistory(m.phone);
    if (!msgs.length) continue;
    if (!kitchenChatState(msgs, now, false, true).ok) continue;
    tried_morning++;
    const r = await kitchenTurn({ msgs, phone: m.phone, name: m.name === "לקוח" ? undefined : m.name, budgetMs: Math.min(100_000, left - 8000), morning: true, now }).catch((e) => { console.error("kitchen morning", e instanceof Error ? e.message : e); return { sent: false }; });
    if (r.sent) morning++;
    else console.warn("kitchen morning: not sent", m.phone.slice(-4), "why" in r ? r.why : "");
  }
  // חוזר לשיחה אחרי רלי: תור רגיל על ההודעה של הלקוח שנשארה בלי תשובה
  let resumed = 0;
  let tried_resume = 0;
  for (const m of plan.resume) {
    if (tried_resume >= 3) break;
    const left = (o.budgetMs ?? 55_000) - (Date.now() - t0);
    if (left < 50_000) break;
    const msgs = await chatHistory(m.phone);
    if (!msgs.length) continue;
    if (!kitchenChatState(msgs, now).ok) continue;
    tried_resume++;
    const r = await kitchenTurn({ msgs, phone: m.phone, name: m.name === "לקוח" ? undefined : m.name, budgetMs: Math.min(100_000, left - 8000), now }).catch((e) => { console.error("kitchen resume", e instanceof Error ? e.message : e); return { sent: false }; });
    if (r.sent) resumed++;
    else console.warn("kitchen resume: not sent", m.phone.slice(-4), "why" in r ? r.why : "");
  }
  // התשובות של רלי: דני מעביר אותן ללקוח וממשיך
  let answers = 0;
  for (const a of plan.answers.slice(0, 3)) {
    const left = (o.budgetMs ?? 55_000) - (Date.now() - t0);
    if (left < 50_000) break;
    const h = await greenApi<KH[]>("getChatHistory", { chatId: `${a.phone}@c.us`, count: 40 }, undefined, "customer", 15_000);
    if (!h?.length) continue;
    const msgs = [...h].sort((x, y) => (x.timestamp || 0) - (y.timestamp || 0));
    if (!kitchenChatState(msgs, now, false, false, true).ok) continue;
    const name = [...(msgs as TM[])].reverse().find((m) => m.type === "incoming" && m.senderName)?.senderName;
    const r = await kitchenTurn({ msgs, phone: a.phone, name, budgetMs: Math.min(100_000, left - 8000), raliAnswer: a.text, answerKey: a.key, now }).catch((e) => { console.error("kitchen answer", e instanceof Error ? e.message : e); return { sent: false }; });
    if (r.sent) answers++;
  }
  // פולו-אפים: עד שלושה בריצה, עם ההיסטוריה המלאה, ורק אם הבוט עדיין רשאי לכתוב בשיחה
  let followups = 0;
  let tried_followups = 0;
  for (const m of plan.followups) {
    if (tried_followups >= 3) break;
    const left = (o.budgetMs ?? 55_000) - (Date.now() - t0);
    if (left < 50_000) break;
    const msgs = await chatHistory(m.phone);
    if (!msgs.length) continue;
    if (!kitchenChatState(msgs, now, false, false, true).ok) continue;
    tried_followups++;
    const r = await kitchenTurn({ msgs, phone: m.phone, name: m.name === "לקוח" ? undefined : m.name, budgetMs: Math.min(100_000, left - 8000), followup: true, now }).catch((e) => { console.error("kitchen followup", e instanceof Error ? e.message : e); return { sent: false }; });
    if (r.sent) followups++;
    else console.warn("kitchen followup: not sent", m.phone.slice(-4), "why" in r ? r.why : "");
  }
  return { ok: true, plan, sent, morning, followups, answers, resumed };
}
