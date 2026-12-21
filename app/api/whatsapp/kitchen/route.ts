// הקו של רלי (050-8277907) משמש גם את דף מטבחי החוץ של China Steel: עסק נפרד (הדוד של רותם), האתר שלו ב-
// chinasteel-kitchens.vercel.app והלידים שלו בטבלה נפרדת. פרטי GreenAPI של הקו קיימים רק כאן ב-Vercel, אז האתר ההוא
// (api/lead.js) והסקריפט של טבלת הלידים (automation/leads-sheet/Code.gs) שולחים דרך הנתיב הזה. שתי פעולות בלבד:
//  open:   הודעת פתיחה קבועה בשם רלי לליד שהשאיר פרטים בטופס של דף המטבחים. רותם 25.11.2026: "שמגיע ליד חדש, יירשם
//          בטופס קודם כל, ואחר כך שישלח לליד הודעה מרלי, שיפתח איתו שיחה מהוואטסאפ של רלי". כמו בפתיחה של Site-Control
//          (app/lib/opening.ts): הודעה אחת, קצרה, בלי קישורים ובלי אף מילה שהלקוח הקליד; לא בשבת ובחג; לא למי שכבר
//          בשיחה; תקרה יומית. התקרה המחייבת (יום + כתובת IP) נעולה ב-Apps Script של הטבלה, כאן רק גיבוי.
//  notify: הודעה לרותם על ליד חדש ("אותי אפשר לעדכן בוואטסאפ הפרטי שלי"). היעד קבוע: המספר של רותם.
// הנתיב לא נוגע בלידים של Site-Control, בטבלה של רלי או בטל. הנוסח לא מכיל את הסימנים של isOpeningMessage.
// 30.11.2026, רותם: "שהם מרכיבים מטבח ומשאירים פרטים שזה ישלח להם בווצאפ את התמונה של המטבח שהם ביקשו כולל הצעת
// המחיר". אתר המטבחים שולח כרטיס JPEG אחד (ההדמיה בתלת-ממד + שורות ההצעה, נבנה בדפדפן של הלקוח). כשיש כרטיס, הפתיחה
// היא טקסט (עם OPEN_MARK, לתקרה היומית) ואחריו הכרטיס עם שאלה מתי להתקשר. גם ההודעה לרותם מקבלת את הכרטיס.
// בדיקה (test=true): רק למספר של רותם, בלי בדיקת "כבר בשיחה" ובלי התקרה, כדי שאפשר יהיה לבדוק בלי לקוח אמיתי.
import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import { CUSTOMER_WA, ELI_WA, IDAN_WA, KITCHEN_GROUP, OPS_WA, customerLineReady, greenApi, israeliMobile, sendWhatsAppFile, sendWhatsAppId } from "../../../lib/store-notify";
import { il, restDay } from "../../../lib/il-time";
import { KITCHEN_FORM_MARK, KITCHEN_KEY_SHA256, KITCHEN_PLAN_MARK, NIGHT_MARK, offHours } from "../../../lib/kitchen-bot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** SHA-256 של המפתח של אתר המטבחים (המפתח עצמו רק ב-Vercel של chinasteel-kitchens). אותו ערך כמו ב-Code.gs */
/** מופיע בכל הודעת פתיחה של המטבחים: לפיו נספרת התקרה היומית */
const OPEN_MARK = "ממטבחי החוץ של China Steel";
const OPENING = `היי, כאן רלי ${OPEN_MARK}. ראיתי שהשארת פרטים באתר שלנו.\nאני זמינה כאן בווצאפ לכל שאלה על המטבח, המידות והמחיר. מתי נוח לך שאתקשר?`;
/** פתיחה כשהלקוח תכנן מטבח: הטקסט, ואחריו הכרטיס עם CARD_CAPTION */
// "קוד התכנון" הוא התכנון עצמו (המזהים של היחידות והבחירות, בלי שום טקסט של הלקוח): הבוט (app/lib/kitchen-bot.ts) קורא
// אותו מהשיחה כדי לחשב שינויים. כך לא צריך לשמור את התכנון בשום מקום אחר
const OPENING_PLAN = (code: string) => `היי, כאן רלי ${OPEN_MARK}. ${KITCHEN_PLAN_MARK}, אז הנה ההדמיה והצעת המחיר שלו.${code ? `\nקוד התכנון: ${code}` : ""}`;
const planCodeOf = (v: unknown) => (typeof v === "string" && /^[0-9A-Za-z.\-~]{3,160}$/.test(v) ? v : "");
const CARD_CAPTION = "מתי נוח לך שאתקשר לעבור על זה יחד? ואם תרצה לשנות משהו במטבח או במחיר, אפשר לכתוב לי כאן.";
// מחוץ לשעות (20:00 עד 8:00, רותם 4.12.2026): הפתיחה יוצאת בשם דני ושואלת אם לדבר עכשיו או שיחזור בבוקר. שורת הבוקר
// (NIGHT_MARK) היא מה שמפעיל את תור הבוקר של דני למי שלא ענה (app/lib/kitchen-tick.ts)
const NIGHT_OPENING = `היי, אני דני ${OPEN_MARK}. ${KITCHEN_FORM_MARK}.\nאם נוח לך אפשר לדבר כבר עכשיו כאן בווצאפ, בכתב או בהודעה קולית. ואם עדיף לך, ${NIGHT_MARK}. מה נוח לך?`;
const NIGHT_OPENING_PLAN = (code: string) => `היי, אני דני ${OPEN_MARK}. ${KITCHEN_PLAN_MARK}, אז הנה ההדמיה והצעת המחיר שלו.${code ? `\nקוד התכנון: ${code}` : ""}`;
const NIGHT_CARD_CAPTION = `אם נוח לך אפשר לדבר כבר עכשיו כאן בווצאפ, ואם תרצה לשנות משהו במטבח, כתוב לי. ואם עדיף לך, ${NIGHT_MARK}.`;
const PER_DAY = 8;
/** הכרטיס מאתר המטבחים: JPEG ב-data URL, עד ~1MB. null אם אין או שזה לא JPEG תקין */
function cardOf(v: unknown): Uint8Array | null {
  if (typeof v !== "string" || v.length > 1_450_000) return null;
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(v);
  if (!m) return null;
  const buf = Buffer.from(m[1], "base64");
  return buf.length > 1000 && buf[0] === 0xff && buf[1] === 0xd8 ? new Uint8Array(buf) : null;
}

type H = { timestamp?: number; textMessage?: unknown; extendedTextMessage?: { text?: string } };
const textOf = (m: H) => String(m.textMessage || m.extendedTextMessage?.text || "");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** אתר המטבחים מזדהה במפתח שלו; הסקריפט של טבלת הלידים בסוד המשותף של הטבלה */
function authorized(body: Record<string, unknown>): boolean {
  const key = typeof body.key === "string" ? body.key : "";
  if (key.length >= 20 && key.length <= 200 && same(createHash("sha256").update(key).digest("hex"), KITCHEN_KEY_SHA256)) return true;
  const want = process.env.LEADS_SHEET_SECRET || "";
  const got = typeof body.secret === "string" ? body.secret : "";
  return Boolean(want && got) && same(got, want);
}

async function sendKitchenOpening(phone: string, card: Uint8Array | null = null, test = false, code = ""): Promise<{ sent: boolean; status: string }> {
  const mobile = israeliMobile(phone);
  if (!mobile || mobile === IDAN_WA || mobile === ELI_WA || mobile === CUSTOMER_WA) return { sent: false, status: "לא נשלחה: לא מספר נייד של לקוח" };
  if (test && mobile !== OPS_WA) return { sent: false, status: "לא נשלחה: בדיקה רק למספר של רותם" };
  if (!customerLineReady()) return { sent: false, status: "לא נשלחה: הקו של רלי לא מחובר. לכתוב ללקוח ידנית" };
  if (test) return deliver(mobile, card, "בדיקה: ", code);
  if (restDay()) return { sent: false, status: "לא נשלחה: שבת או חג. לכתוב ללקוח אחרי" };
  // מספר שאין בו ווצאפ (טעות הקלדה, מספר מומצא): לא שולחים. הודעות למספרים כאלה הן מה שמסכן את הקו
  const wa = await greenApi<{ existsWhatsapp?: boolean }>("checkWhatsapp", { phoneNumber: Number(mobile) }, undefined, "customer", 7000);
  if (wa && wa.existsWhatsapp === false) return { sent: false, status: "לא נשלחה: אין ווצאפ במספר הזה. להתקשר ללקוח" };
  const history = await greenApi<H[]>("getChatHistory", { chatId: `${mobile}@c.us`, count: 10 }, undefined, "customer", 7000);
  // בלי היסטוריה (שגיאה ב-GreenAPI) לא שולחים: עדיף לפספס פתיחה מאשר לכתוב למי שכבר מדבר עם רלי
  if (!history) return { sent: false, status: "לא נשלחה: לא הצלחנו לבדוק את השיחה בווצאפ. לכתוב ללקוח ידנית" };
  if (history.some((m) => Date.now() / 1000 - (m.timestamp || 0) < 3 * 24 * 3600)) return { sent: false, status: "לא נשלחה: כבר יש איתו שיחה בווצאפ" };
  const out = await greenApi<H[]>("lastOutgoingMessages", undefined, { minutes: 1440 }, "customer", 7000);
  if (!out) return { sent: false, status: "לא נשלחה: לא הצלחנו לבדוק את התקרה היומית. לכתוב ללקוח ידנית" };
  if (out.filter((m) => textOf(m).includes(OPEN_MARK)).length >= PER_DAY) return { sent: false, status: `לא נשלחה: הגענו לתקרה של ${PER_DAY} הודעות פתיחה ביממה. לכתוב ללקוח ידנית` };
  return deliver(mobile, card, "", code);
}

/** שולח את הפתיחה: עם כרטיס = טקסט + הכרטיס; בלי = ההודעה הקבועה. אם הכרטיס נכשל, הטקסט כבר יצא, אז הסטטוס אומר את זה */
async function deliver(mobile: string, card: Uint8Array | null, prefix = "", code = ""): Promise<{ sent: boolean; status: string }> {
  const at = il(new Date(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }, "en-GB").replace(",", "");
  const late = offHours(new Date());
  const id = await sendWhatsAppId(mobile, card ? (late ? NIGHT_OPENING_PLAN(code) : OPENING_PLAN(code)) : late ? NIGHT_OPENING : OPENING, "customer");
  if (!id) return { sent: false, status: `${prefix}לא נשלחה: שגיאה בווצאפ. לכתוב ללקוח ידנית` };
  if (!card) return { sent: true, status: `${prefix}נשלחה ${at}` };
  const cardId = await sendWhatsAppFile(mobile, card, "kitchen.jpg", "image/jpeg", late ? NIGHT_CARD_CAPTION : CARD_CAPTION, "customer");
  return { sent: true, status: cardId ? `${prefix}נשלחה ${at}, עם ההדמיה והצעת המחיר` : `${prefix}נשלחה ${at}, אבל הכרטיס עם ההדמיה לא יצא. לשלוח ללקוח ידנית` };
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = JSON.parse(await req.text()); } catch { return NextResponse.json({ error: "bad request" }, { status: 400 }); }
  if (!body || typeof body !== "object" || !authorized(body)) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (body.action === "open") {
    const r = await sendKitchenOpening(String(body.phone ?? "").slice(0, 20), cardOf(body.image), body.test === true, planCodeOf(body.plan));
    return NextResponse.json({ ok: true, ...r });
  }
  if (body.action === "notify") {
    const text = String(body.text ?? "").replace(/[<>\r\t]+/g, " ").trim().slice(0, 1500);
    if (!text) return NextResponse.json({ error: "bad request" }, { status: 400 });
    // מהקו של רלי לקבוצת העדכונים של מטבחי החוץ (רותם, משה והבוט); בבדיקה — רק למספר של רותם
    const target = body.test === true ? OPS_WA : KITCHEN_GROUP;
    const sent = Boolean(await sendWhatsAppId(target, text, "customer"));
    const card = cardOf(body.image);
    if (sent && card) await sendWhatsAppFile(target, card, "kitchen.jpg", "image/jpeg", "ההדמיה והצעת המחיר של הליד", "customer");
    return NextResponse.json({ ok: sent, sent });
  }
  return NextResponse.json({ error: "bad action" }, { status: 400 });
}
