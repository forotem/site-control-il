// שלב 2 של בוט מטבחי החוץ (רותם 2.12.2026: "תבנה גם את שלב 2"): מה שקורה לפי השעון ולא לפי הודעה של לקוח.
// נקרא כל רבע שעה מ-/api/whatsapp/kitchen/tick (Vercel cron). אין כאן מודל ואין שום הודעה ללקוח: רק הודעות לרלי ולרותם.
//  1. תזכורת לרלי לפני שיחה שנקבעה (ברבע השעה שלפניה).
//  2. שעתיים אחרי שעת השיחה, אם רלי לא כתבה בשיחה עם הלקוח: שאלה אחת, "דיברת איתו? מה יצא?". היא עונה לרותם בווצאפ.
//  3. לקוח שכתב ולא קיבל תשובה שעתיים בשעות העבודה: שורה לרותם.
//  4. סיכום יומי לרותם: א'-ה' ב-17:30, שישי ב-13:00.
// אין זיכרון בצד: מה כבר נשלח נקרא מהשיחות עצמן בקו של רלי (ההודעות לרותם יוצאות ממנו, וההודעות לרלי נכנסות אליו),
// כך ששום דבר לא נשלח פעמיים גם אם הנתיב נקרא פעמיים.
import { CUSTOMER_WA, OPS_WA, greenApi, sendWhatsAppId } from "./store-notify";
import { CHAG, hourIL, il, restDay } from "./il-time";
import { bookedCall, kitchenStart, type KH, type KitchenKind } from "./kitchen-bot";

export type TM = KH & { chatId?: string; senderName?: string };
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

export type Chat = { phone: string; name: string; msgs: TM[]; kind: KitchenKind; startAt: number; lastIn?: TM; lastOut?: TM; raliWrote: boolean; botReplies: number; booked: ReturnType<typeof bookedCall> };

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
      botReplies: after.filter((m) => m.type === "outgoing" && m.sendByApi !== false && (m.timestamp || 0) > start.at + 5).length,
      booked: bookedCall(msgs, now),
    });
  }
  return out.sort((a, b) => (b.lastIn?.timestamp || b.startAt) - (a.lastIn?.timestamp || a.startAt));
}

export type TickPlan = { toRali: string[]; toRotem: string[] };

/** מה צריך לצאת עכשיו. all: ההודעות האחרונות בקו של רלי (כולל השיחה עם המספר של רותם, שבה רואים מה כבר נשלח) */
export function planTick(all: TM[], now: Date): TickPlan {
  const plan: TickPlan = { toRali: [], toRotem: [] };
  if (restDay(now)) return plan;
  const chats = kitchenChats(all, now);
  const ops = all.filter((m) => String(m.chatId || "") === `${OPS_WA}@c.us`);
  const toRotem = ops.filter((m) => m.type === "outgoing").map(textOf); // מהקו של רלי אל רותם
  const toRali = ops.filter((m) => m.type === "incoming").map(textOf); // מהמספר של רותם אל הקו של רלי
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

  // 4. הסיכום היומי
  const wd = wdIL(now), h = hourIL(now), mi = Number(il(now, { minute: "2-digit" }));
  const due = (workDay(now) && (h > 17 || (h === 17 && mi >= 30)) && h < 21) || (wd === 5 && !CHAG.includes(dayIL(now)) && h >= 13 && h < 16);
  const today = il(now, { weekday: "long", day: "numeric", month: "numeric" }, "he-IL");
  const head = `${DIGEST_MARK} ${today}`;
  if (due && !toRotem.some((t) => t.startsWith(head))) plan.toRotem.push(digest(chats, ops, now, head));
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
export async function kitchenTick(o: { now?: Date; dry?: boolean } = {}): Promise<{ ok: boolean; why?: string; plan?: TickPlan; sent?: number }> {
  const now = o.now || new Date();
  if (restDay(now)) return { ok: true, why: "shabbat" };
  const minutes = 5 * 1440;
  const [inc, outg] = await Promise.all([
    greenApi<TM[]>("lastIncomingMessages", undefined, { minutes }, "customer", 20_000),
    greenApi<TM[]>("lastOutgoingMessages", undefined, { minutes }, "customer", 20_000),
  ]);
  // בלי שתי הרשימות לא שולחים כלום: בלי היוצאות היינו חושבים ששום דבר עוד לא נשלח
  if (!inc || !outg) return { ok: false, why: "no history" };
  const all = [...inc.map((m) => ({ ...m, type: "incoming" })), ...outg.map((m) => ({ ...m, type: "outgoing" }))];
  const plan = planTick(all, now);
  if (o.dry) return { ok: true, plan };
  let sent = 0;
  for (const t of plan.toRali.slice(0, 6)) if (await sendWhatsAppId(CUSTOMER_WA, t, "ops").catch(() => null)) sent++;
  for (const t of plan.toRotem.slice(0, 6)) if (await sendWhatsAppId(OPS_WA, t, "customer").catch(() => null)) sent++;
  return { ok: true, plan, sent };
}
