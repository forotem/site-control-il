// הבדיקות המתוזמנות של בוט מטבחי החוץ (app/lib/kitchen-tick.ts): תזכורת לרלי לפני שיחה, "דיברת איתו?" שעתיים אחריה,
// לקוח שמחכה לתשובה, והסיכום היומי לרותם. נקרא כל רבע שעה מ-Vercel cron (vercel.json). אין כאן שום הודעה ללקוח.
// הרשאה: CRON_SECRET כשהוא מוגדר ב-Vercel (Vercel שולח אותו ב-Authorization). בלעדיו: רק קריאה של Vercel cron לפי
// ה-user-agent. זה לא סוד, אבל הנתיב לא מחזיר שום מידע ולא שולח דבר פעמיים, כך שקריאה זרה לא משיגה כלום.
import { NextRequest, NextResponse } from "next/server";
import { kitchenTick } from "../../../../lib/kitchen-tick";
import { KITCHEN_KEY_SHA256 } from "../../../../lib/kitchen-bot";
import { createHash, timingSafeEqual } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300; // 60 עד 4.12.2026: תורות הבוקר של דני, עם תמונה, לוקחים עד דקה כל אחד

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const ok = secret ? req.headers.get("authorization") === `Bearer ${secret}` : /^vercel-cron\//.test(req.headers.get("user-agent") || "");
  // אבחון, קריאה בלבד (6.12.2026): ?dry=1 עם מפתח המטבחים בכותרת x-kitchen-key. מחזיר מה היה נשלח ומה מצב כל שיחה, ולא שולח כלום
  const key = req.headers.get("x-kitchen-key") || "";
  if (!ok && req.nextUrl.searchParams.get("dry") === "1" && key.length >= 20 && key.length <= 200) {
    const h = createHash("sha256").update(key).digest("hex");
    if (h.length === KITCHEN_KEY_SHA256.length && timingSafeEqual(Buffer.from(h), Buffer.from(KITCHEN_KEY_SHA256)))
      return NextResponse.json(await kitchenTick({ dry: true }).catch((e) => ({ ok: false, why: e instanceof Error ? e.message : "error" })));
  }
  if (!ok) return NextResponse.json({ error: "not found" }, { status: 404 });
  const r = await kitchenTick({ budgetMs: maxDuration * 1000 - 10_000 }).catch((e) => { console.error("kitchen tick", e instanceof Error ? e.message : e); return { ok: false, why: "error", sent: 0 }; });
  if (!r.ok) console.warn("kitchen tick:", r.why);
  return NextResponse.json({ ok: r.ok, sent: r.sent || 0 });
}
