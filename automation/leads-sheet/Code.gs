/**
 * טבלת הלידים של רלי (Site-Control). רותם 20.10.2026: "הלידים מגיעים לרלי. והכל מתעדכן בטבלה".
 *
 * מה הסקריפט עושה:
 * 1. מקבל מהאתר (app/lib/leads-sheet.ts) כל ליד: טופס, הצ'אט בחנות, הזמנה, שיחת ווצאפ עם טל. שורה אחת לכל טלפון:
 *    ליד חדש נוסף למטה, ליד קיים מתעדכן. העמודות של רלי (איפה זה עומד, מי מטפל, הערות, לחזור בתאריך) לא נדרסות אף פעם.
 * 2. עונה לטל מי מטפל בליד (עמודה "מי מטפל"): "רלי" = טל לא עונה בשיחה, "טל" = טל חוזר לענות.
 * 3. "שלח פתיחה": רלי מוסיפה שורה (למשל ליד מפייסבוק או אינסטגרם) עם שם וטלפון, מסמנת את התיבה, וטל שולח הודעת
 *    פתיחה מהקו של רלי. התוצאה נכתבת בעמודה "הודעת פתיחה".
 * 4. תקרת הודעות הפתיחה (reserve / release): ספירה נעולה (LockService) ליום ולכל IP לשעה, משותפת לכל השרתים של האתר.
 *
 * העמודות נמצאות לפי שם הכותרת בשורה 1 (לא לפי מיקום): רלי יכולה להזיז, להוסיף ולמחוק עמודות. עמודה חסרה = לא כותבים.
 * הלשונית נמצאת לפי המזהה שלה (נשמר ב-setup): שינוי שם הלשונית לא שובר כלום.
 *
 * התקנה (פעם אחת): פרויקט Apps Script עצמאי (script.google.com > פרויקט חדש) של חשבון שיש לו עריכה בגיליון, להדביק,
 * לשמור ולהריץ את setup (לאשר הרשאות). 20.10.2026: סקריפט שמחובר לגיליון (הרחבות > Apps Script) נכשל בפריסה עם
 * "You do not have permission", כי רק בעלת הגיליון יכולה לפרוס אותו; פרויקט עצמאי פותח את הגיליון לפי SHEET_ID.
 * אחר כך: פריסה > פריסה חדשה > סוג: אפליקציית אינטרנט, "הפעלה בתור: אני", "למי יש גישה: כל אחד". את הכתובת שמקבלים
 * שמים ב-Vercel כ-LEADS_SHEET_URL. הסוד: setup מייצר אותו ומדפיס ביומן (LEADS_SHEET_SECRET ב-Vercel).
 * הגישה "כל אחד" בטוחה: בלי הסוד הסקריפט לא עושה כלום. אחרי שינוי קוד: פריסה > ניהול פריסות > עריכה > גרסה חדשה.
 */

const TAB = "לידים";
const SHEET_ID = "1Asdy-kueGoK3n16BiRQt1JSCA0JyWqeEh_i86ffNeX8"; // הגיליון של רלי
/** הגיליון: המחובר (אם הסקריפט מחובר לגיליון), אחרת לפי SHEET_ID */
const book = () => SpreadsheetApp.getActive() || SpreadsheetApp.openById(SHEET_ID);
// חמש העמודות הראשונות הן אלה שרלי פתחה בגיליון (שם, טלפון, מייל, בקשת הלקוח, איפה זה עומד). האוטומטיות אחריהן.
const COLS = [
  "שם", "טלפון", "מייל", "בקשת הלקוח", "איפה זה עומד",
  "מקור", "תאריך", "מה טל הבין", "אפיון", "מצב (אוטומטי)", "מי מטפל", "שלח פתיחה", "הודעת פתיחה",
  "מס' פנייה", "יישוב", "דף", "הודעה אחרונה מהלקוח", "עודכן", "הערות", "לחזור בתאריך", "מי מטפל עודכן",
];
// השדות שמגיעים מהאתר -> עמודה. "keep" = לא דורסים ערך קיים (המקור והבקשה הראשונים נשארים)
const FIELDS = {
  name: { col: "שם", keep: true },
  source: { col: "מקור", keep: true },
  need: { col: "בקשת הלקוח", keep: true },
  tal: { col: "מה טל הבין" },
  leadType: { col: "אפיון" },
  status: { col: "מצב (אוטומטי)" },
  opening: { col: "הודעת פתיחה" },
  ref: { col: "מס' פנייה", keep: true },
  email: { col: "מייל", keep: true },
  city: { col: "יישוב", keep: true },
  page: { col: "דף", keep: true },
  lastMessage: { col: "הודעה אחרונה מהלקוח" },
};
// עמודות שמתנקות כשליד חדש נכנס לשורה (שאולי נשארו בה שאריות: תיבה שסומנה בטעות, "מי מטפל" שנבחר בשורה ריקה)
const RESET_ON_NEW = ["מקור", "בקשת הלקוח", "מה טל הבין", "אפיון", "מצב (אוטומטי)", "מי מטפל", "שלח פתיחה", "הודעת פתיחה", "מס' פנייה", "מייל", "יישוב", "דף", "הודעה אחרונה מהלקוח", "מי מטפל עודכן"];
const REQUIRED = ["שם", "טלפון", "תאריך", "עודכן", "מי מטפל", "שלח פתיחה", "הודעת פתיחה", "מצב (אוטומטי)", "מי מטפל עודכן"];
const MY_STATUS = ["חדש", "בטיפול", "הצעה נשלחה", "ממתין ללקוח", "נסגר", "לא רלוונטי"];
// רותם 26.10.2026: "מה שרלי מעדכנת בטבלה, היא מתקנת את זה, כנראה היא יודעת על מה מדובר". "מצב (אוטומטי)" לא נדרס כש:
//   - רלי כתבה בו בעצמה (נרשם בטריגר העריכה, לפי טלפון, ב-Script Properties "manual:<טלפון>"; ניקוי התא מחזיר את האוטומציה)
//   - "איפה זה עומד" = נסגר / לא רלוונטי (הלקוח שכתב שוב עדיין מופיע ב"הודעה אחרונה מהלקוח" וב"עודכן")
const DONE_STATUS = ["נסגר", "לא רלוונטי"];
const manualKey = (phone) => "manual:" + norm(phone);

const props = () => PropertiesService.getScriptProperties();
const siteUrl = () => (props().getProperty("SITE_URL") || "https://www.site-control-il.com").replace(/\/$/, "");

/** טלפון בפורמט אחיד להשוואה: 9725XXXXXXXX */
function norm(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "972" + d.slice(1);
  else if (/^5\d{8}$/.test(d)) d = "972" + d; // טלפון שהוקלד כמספר בגיליון מאבד את ה-0
  return d;
}
/** לתצוגה בטבלה: 050-1234567 */
function pretty(phone) {
  const d = norm(phone);
  return /^9725\d{8}$/.test(d) ? `0${d.slice(3, 5)}-${d.slice(5)}` : String(phone || "");
}

/** הלשונית: לפי המזהה שנשמר ב-setup, אחרת לפי השם "לידים", אחרת הלשונית הראשונה */
function sheet() {
  const ss = book();
  const saved = props().getProperty("SHEET_GID");
  if (saved !== null && saved !== "") {
    const byId = ss.getSheets().find((s) => s.getSheetId() === Number(saved));
    if (byId) return byId;
  }
  return ss.getSheetByName(TAB) || ss.getSheets()[0];
}

/** מספרי העמודות לפי שמות הכותרות בשורה 1 */
function colMap(sh) {
  const head = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
  const m = {};
  head.forEach((h, i) => { const k = String(h).trim(); if (k && !m[k]) m[k] = i + 1; });
  return m;
}
const missing = (C) => REQUIRED.filter((k) => !C[k]);

/** טקסט מהאתר נשמר כטקסט: ערך שמתחיל ב-= + - @ היה הופך לנוסחה, ומספר או תאריך היו מומרים (בדיקה 20.10.2026) */
function asText(v) {
  const t = String(v);
  return /^[=+\-@]/.test(t) || /^[\d\s/.:-]+$/.test(t) ? "'" + t : t;
}

/** השורה האחרונה שיש בה שם או טלפון (לא getLastRow: תיבות סימון ורשימות בשורות ריקות לא נחשבות) */
function lastDataRow(sh, C) {
  const max = sh.getLastRow();
  if (max < 2) return 1;
  const a = sh.getRange(2, C["שם"], max - 1, 1).getValues();
  const b = sh.getRange(2, C["טלפון"], max - 1, 1).getValues();
  for (let i = a.length - 1; i >= 0; i--) if (String(a[i][0]).trim() || String(b[i][0]).trim()) return i + 2;
  return 1;
}

/** הרצה ידנית פעם אחת (ושוב אחרי שינויים): כותרות חסרות נוספות בסוף, תיבות סימון, רשימות, סוד, וטריגר לעריכה */
function setup() {
  const sh = sheet();
  props().setProperty("SHEET_GID", String(sh.getSheetId()));
  if (sh.getName() !== TAB && !book().getSheetByName(TAB)) sh.setName(TAB);
  sh.setRightToLeft(true);
  let C = colMap(sh);
  if (!Object.keys(C).length) {
    sh.getRange(1, 1, 1, COLS.length).setValues([COLS]);
  } else {
    // לא דורסים את הסדר של רלי: רק מוסיפים בסוף כותרות שחסרות
    const add = COLS.filter((k) => !C[k]);
    if (add.length) sh.getRange(1, sh.getLastColumn() + 1, 1, add.length).setValues([add]);
  }
  C = colMap(sh);
  sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight("bold").setBackground("#e8f0fe");
  sh.setFrozenRows(1);
  const rows = Math.max(sh.getMaxRows() - 1, 999);
  sh.getRange(2, C["מי מטפל"], rows).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["טל", "רלי"], true).setAllowInvalid(false).build());
  // תיבת סימון בלי ערך (רק אימות נתונים): תאים ריקים לא מזיזים את "השורה האחרונה"
  sh.getRange(2, C["שלח פתיחה"], rows).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  if (C["איפה זה עומד"]) sh.getRange(2, C["איפה זה עומד"], rows).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(MY_STATUS, true).build());
  if (C["לחזור בתאריך"]) sh.getRange(2, C["לחזור בתאריך"], rows).setDataValidation(SpreadsheetApp.newDataValidation().requireDate().build());
  sh.getRange(2, C["טלפון"], rows).setNumberFormat("@");
  sh.hideColumns(C["מי מטפל עודכן"]);
  [["תאריך", 110], ["שם", 120], ["טלפון", 110], ["מקור", 170], ["בקשת הלקוח", 240], ["מה טל הבין", 260], ["מצב (אוטומטי)", 200], ["הודעת פתיחה", 200], ["הודעה אחרונה מהלקוח", 240], ["הערות", 240]]
    .forEach(([name, w]) => { if (C[name]) sh.setColumnWidth(C[name], w); });
  if (!props().getProperty("LEADS_SHEET_SECRET")) props().setProperty("LEADS_SHEET_SECRET", Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, ""));
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === "onEditSendOpening").forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("onEditSendOpening").forSpreadsheet(book()).onEdit().create();
  console.log("LEADS_SHEET_SECRET = " + props().getProperty("LEADS_SHEET_SECRET"));
}

function findRow(sh, C, phone) {
  const n = norm(phone);
  const last = lastDataRow(sh, C);
  if (!n || last < 2) return 0;
  const vals = sh.getRange(2, C["טלפון"], last - 1, 1).getValues();
  for (let i = vals.length - 1; i >= 0; i--) if (norm(vals[i][0]) === n) return i + 2;
  return 0;
}

/** נעילה קצרה: האתר מחכה לכל היותר כמה שניות, אז עדיף "busy" מסודר מאשר דף שגיאה */
function withLock(ms, fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(ms)) return { error: "busy" };
  try { return fn(); } finally { lock.releaseLock(); }
}

function upsert(row) {
  const sh = sheet();
  const C = colMap(sh);
  if (missing(C).length) return { error: "missing columns: " + missing(C).join(", ") };
  return withLock(8000, () => {
    const now = new Date();
    let r = findRow(sh, C, row.phone);
    if (!r) {
      r = lastDataRow(sh, C) + 1;
      if (r > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 100);
      RESET_ON_NEW.forEach((k) => { if (C[k]) sh.getRange(r, C[k]).clearContent(); });
      sh.getRange(r, C["תאריך"]).setValue(now).setNumberFormat("dd/MM/yyyy HH:mm");
      sh.getRange(r, C["טלפון"]).setNumberFormat("@").setValue(pretty(row.phone));
      if (C["איפה זה עומד"]) sh.getRange(r, C["איפה זה עומד"]).setValue("חדש");
    }
    Object.keys(FIELDS).forEach((k) => {
      const v = row[k];
      const col = C[FIELDS[k].col];
      if (v === undefined || v === null || v === "" || !col) return;
      if (FIELDS[k].keep && sh.getRange(r, col).getValue() !== "") return;
      if (k === "status" && statusLocked(sh, C, r)) return;
      sh.getRange(r, col).setValue(asText(v));
    });
    sh.getRange(r, C["עודכן"]).setValue(now).setNumberFormat("dd/MM HH:mm");
    return { ok: true, row: r };
  });
}

/** "מצב (אוטומטי)" של השורה שייך לרלי: היא כתבה בו בעצמה, או סימנה את הליד כנסגר / לא רלוונטי */
function statusLocked(sh, C, r) {
  if (C["איפה זה עומד"] && DONE_STATUS.indexOf(String(sh.getRange(r, C["איפה זה עומד"]).getValue()).trim()) >= 0) return true;
  return Boolean(props().getProperty(manualKey(sh.getRange(r, C["טלפון"]).getValue())));
}

/** תפיסת מקום בתקרת הודעות הפתיחה: יום (שעון ישראל) וכתובת IP לשעה. נעול, כדי שבקשות במקביל לא יעברו יחד.
 *  rid (מזהה בקשה מהאתר): ניסיון חוזר עם אותו rid מחזיר את אותה תשובה בלי לספור שוב. גוגל לפעמים מאבד את התשובה של
 *  ה-Web App (דף שגיאה במקום JSON) אחרי שהפעולה כבר רצה, והאתר מנסה שוב (בדיקה 20.10.2026). */
function reserve(o) {
  return withLock(6000, () => {
    const p = props();
    const now = new Date();
    const day = Utilities.formatDate(now, "Asia/Jerusalem", "yyyy-MM-dd");
    const hour = Utilities.formatDate(now, "Asia/Jerusalem", "yyyy-MM-dd-HH");
    const rid = String(o.rid || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 40);
    if (rid) { const prev = p.getProperty("rid:" + rid); if (prev) return JSON.parse(prev); }
    // ניקוי מונים ישנים ומזהי בקשה מלפני יותר משעה
    const cutoff = now.getTime() - 3600 * 1000;
    p.getKeys().forEach((k) => {
      if ((k.startsWith("cap:") && k !== "cap:" + day) || (k.startsWith("ip:") && !k.endsWith(":" + hour))) p.deleteProperty(k);
      else if (k.startsWith("rid:")) { try { if ((JSON.parse(p.getProperty(k)).t || 0) < cutoff) p.deleteProperty(k); } catch (e) { p.deleteProperty(k); } }
    });
    const capKey = "cap:" + day;
    const cap = Number(p.getProperty(capKey)) || 0;
    const ip = String(o.ip || "").slice(0, 60);
    const ipKey = ip ? "ip:" + ip + ":" + hour : "";
    let out;
    if (cap >= Number(o.perDay || 0)) out = { ok: false, reason: "day" };
    else if (ipKey && (Number(p.getProperty(ipKey)) || 0) >= Number(o.perIpHour || 0)) out = { ok: false, reason: "ip" };
    else {
      p.setProperty(capKey, String(cap + 1));
      if (ipKey) p.setProperty(ipKey, String((Number(p.getProperty(ipKey)) || 0) + 1));
      out = { ok: true, day: day, hour: hour, ip: ip, rid: rid };
    }
    if (rid) p.setProperty("rid:" + rid, JSON.stringify(Object.assign({ t: now.getTime() }, out)));
    return out;
  });
}

/** החזרת מקום שנתפס כשהפתיחה לא נשלחה. עם rid: פעם אחת בלבד, גם אם האתר שלח שוב */
function release(o) {
  return withLock(6000, () => {
    const p = props();
    const rid = String(o.rid || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 40);
    if (rid) {
      const prev = p.getProperty("rid:" + rid);
      if (!prev) return { ok: true, skipped: "unknown rid" };
      const rec = JSON.parse(prev);
      if (!rec.ok || rec.released) return { ok: true, skipped: "nothing to release" };
      rec.released = true;
      p.setProperty("rid:" + rid, JSON.stringify(rec));
    }
    const dec = (k) => { const n = Number(p.getProperty(k)) || 0; if (n > 0) p.setProperty(k, String(n - 1)); };
    if (o.day) dec("cap:" + o.day);
    if (o.ip && o.hour) dec("ip:" + String(o.ip).slice(0, 60) + ":" + o.hour);
    return { ok: true };
  });
}

/* ===== China Steel (מטבחי חוץ): טבלה נפרדת. רותם 25.11.2026: "צריך טבלא נפרדת לציינה סטייל" =====
 * פניות מדף המטבחים (chinasteel-kitchens.vercel.app) מגיעות לאותו קו ווצאפ של רלי, אבל הן לא לידים של Site-Control:
 *  - טופס יצירת הקשר באתר המטבחים: האתר שם (api/lead.js) שולח לכאן עם kitchenKey, לא עם הסוד של Site-Control.
 *    בקוד נמצא רק ה-SHA-256 של המפתח; המפתח עצמו ב-Vercel של chinasteel-kitchens (KITCHEN_KEY).
 *  - הודעת ווצאפ בקו של רלי ממספר שאין לו שורה בטבלה שלה, שמזכירה מטבח חוץ / China Steel (או ממספר שכבר רשום בטבלת
 *    המטבחים): ה-upsert נכתב בטבלת המטבחים במקום בטבלה של רלי, ורותם מקבל הודעה על פנייה חדשה.
 * לא מנותבים: מספר שכבר יש לו שורה אצל רלי, וכל מה שהגיע מהאתר של Site-Control (טופס, צ'אט, הזמנה, כפתור עם קוד SCW).
 * כל תקלה בניתוב: ממשיכים כרגיל לטבלה של רלי.
 *
 * רותם 25.11.2026 (ערב): "לפעמים היא רושמת ואחר כך נמחק לה שורה כי דורס אותה משהו אחר... תלמד מהעבר... שיהיה לה
 * עבודה נוחה". הכללים של טבלת המטבחים, מהלקחים של הטבלה של רלי (26.10: האוטומציה דרסה תא שרלי כתבה בו):
 *  1. ליד חדש נכנס בשורה חדשה שמוכנסת מתחת לכותרת (insertRowBefore), לא ב"שורה הריקה הבאה": כך הוא אף פעם לא נכתב
 *     לתוך שורה שרלי מקלידה בה באותו רגע, והחדשים תמיד למעלה.
 *  2. "איפה זה עומד", "הערות", "לחזור בתאריך" שייכות לרלי: "חדש" נכתב פעם אחת כשהשורה נוצרת, ואחר כך לא נוגעים.
 *  3. שם, עיר, סוג, מקור: נכתבים רק לתא ריק.
 *  4. תאים שמתעדכנים (ההודעה מהלקוח, המטבח, הסכום, הקישור, הודעת הפתיחה): מתעדכנים רק אם התא עדיין מכיל את מה
 *     שהאוטומציה כתבה בו בפעם הקודמת (נשמר בעמודת העזר הנסתרת). תא שרלי שינתה ביד נשאר שלה.
 *  5. העמודות לפי שם הכותרת: אפשר להזיז, להוסיף ולמיין. עמודה שנמחקה פשוט לא נכתבת. */
const KITCHEN_SHEET_ID = "1DoAu1XT0NZimVLmgaEIWi0IU08ppDYSYIBxYv1EgDu8";
const KITCHEN_KEY_SHA256 = "957eff5ba76d16794719675b20dbaff82f3629141b0b2fb409af5b8db9c0d6c5";
const KITCHEN_TAB = "לידים";
const KITCHEN_RE = /China ?Steel|chinasteel|מטבח(?:י)? ?ה?חוץ/i;
const KITCHEN_AUTO = "אוטומטי (לא לגעת)";
const KITCHEN_SHEET_URL = "https://docs.google.com/spreadsheets/d/" + KITCHEN_SHEET_ID + "/edit";
// הודעות פתיחה מהקו של רלי ללידים מהטופס: מספר ששולח להרבה אנשים שלא כתבו לו נחסם בווצאפ, והטופס פתוח לכל אחד
const KITCHEN_OPENINGS_PER_DAY = 8;
const KITCHEN_OPENINGS_PER_IP_HOUR = 2;
function kitchenKeyOk(key) {
  if (typeof key !== "string" || key.length < 20 || key.length > 200) return false;
  const hex = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key, Utilities.Charset.UTF_8)
    .map((b) => ((b + 256) % 256).toString(16).padStart(2, "0")).join("");
  return hex === KITCHEN_KEY_SHA256;
}
function kitchenSheet() {
  return SpreadsheetApp.openById(KITCHEN_SHEET_ID).getSheetByName(KITCHEN_TAB);
}
function kitchenFind(sh, C, phone) {
  const n = norm(phone);
  const last = sh.getLastRow();
  if (!n || last < 2) return 0;
  const vals = sh.getRange(2, C["טלפון"], last - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) if (norm(vals[i][0]) === n) return i + 2;
  return 0;
}
/** תפיסת מקום להודעת פתיחה (בתוך הנעילה של kitchenUpsert). מחזיר "" כשמותר, אחרת את הסיבה לטבלה */
function kitchenReserve(ip) {
  const p = props();
  const now = new Date();
  const day = Utilities.formatDate(now, "Asia/Jerusalem", "yyyy-MM-dd");
  const hour = Utilities.formatDate(now, "Asia/Jerusalem", "yyyy-MM-dd-HH");
  p.getKeys().forEach((k) => {
    if ((k.indexOf("kcap:") === 0 && k !== "kcap:" + day) || (k.indexOf("kip:") === 0 && k.slice(-hour.length - 1) !== ":" + hour)) p.deleteProperty(k);
  });
  const cap = Number(p.getProperty("kcap:" + day)) || 0;
  if (cap >= KITCHEN_OPENINGS_PER_DAY) return "לא נשלחה: הגענו לתקרה של " + KITCHEN_OPENINGS_PER_DAY + " הודעות פתיחה ביום. לכתוב ללקוח ידנית";
  const ipKey = ip ? "kip:" + String(ip).slice(0, 60) + ":" + hour : "";
  const hits = ipKey ? Number(p.getProperty(ipKey)) || 0 : 0;
  if (ipKey && hits >= KITCHEN_OPENINGS_PER_IP_HOUR) return "לא נשלחה: כמה פניות מאותו מחשב בשעה האחרונה. לבדוק ולכתוב ידנית";
  p.setProperty("kcap:" + day, String(cap + 1));
  if (ipKey) p.setProperty(ipKey, String(hits + 1));
  return "";
}
/** שורה אחת לכל טלפון בטבלת המטבחים (הכללים בראש הקטע). o.wantOpening: לליד חדש מוחזר open=true אם מותר לשלוח לו
 *  הודעת פתיחה (התקרות), או openStatus עם הסיבה שלא. */
function kitchenUpsert(o) {
  if (!/^9725\d{8}$/.test(norm(o.phone))) return { error: "phone" };
  const sh = kitchenSheet();
  if (!sh) return { error: "kitchen sheet missing" };
  const C = colMap(sh);
  if (!C["טלפון"]) return { error: "kitchen columns" };
  return withLock(8000, () => {
    const now = new Date();
    let r = kitchenFind(sh, C, o.phone);
    const isNew = !r;
    if (isNew) {
      sh.insertRowBefore(2);
      r = 2;
      sh.getRange(r, 1, 1, sh.getLastColumn()).setFontWeight("normal").setBackground(null);
      sh.getRange(r, C["טלפון"]).setNumberFormat("@").setValue(pretty(o.phone));
      if (C["תאריך"]) sh.getRange(r, C["תאריך"]).setValue(now).setNumberFormat("dd/MM/yyyy HH:mm");
      if (C["איפה זה עומד"]) sh.getRange(r, C["איפה זה עומד"]).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(MY_STATUS, true).setAllowInvalid(true).build()).setValue("חדש");
      if (C["לחזור בתאריך"]) sh.getRange(r, C["לחזור בתאריך"]).setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true).build()).setNumberFormat("dd/MM/yyyy");
    }
    // מה האוטומציה כתבה בשורה הזאת בפעם הקודמת: תא שכבר לא שווה לזה = רלי שינתה אותו, והוא שלה
    let last = {};
    if (C[KITCHEN_AUTO] && !isNew) {
      try { last = JSON.parse(String(sh.getRange(r, C[KITCHEN_AUTO]).getValue() || "{}")) || {}; } catch (e) { last = {}; }
    }
    const put = (col, v, updating) => {
      if (!C[col] || v === undefined || v === null) return;
      const text = String(v).trim().slice(0, 1500);
      if (!text) return;
      const cell = sh.getRange(r, C[col]);
      const cur = String(cell.getValue());
      if (cur !== "" && (!updating || last[col] === undefined || cur !== last[col] || cur === text)) return;
      cell.setNumberFormat("@").setValue(asText(text));
      if (updating) last[col] = text;
    };
    put("סוג", o.type); put("שם", o.name); put("עיר", o.city); put("מקור", o.source);
    put("הודעה מהלקוח", o.message, true); put("המטבח שתכנן", o.plan, true); put('סה"כ לפי מחירון', o.total, true);
    put("קיט / התקנה", o.delivery, true); put("קישור לתכנון", o.link, true); put("הודעת פתיחה", o.opening, true);
    if (C[KITCHEN_AUTO]) sh.getRange(r, C[KITCHEN_AUTO]).setNumberFormat("@").setValue(JSON.stringify(last));
    if (C["עודכן"]) sh.getRange(r, C["עודכן"]).setValue(now).setNumberFormat("dd/MM HH:mm");
    const out = { ok: true, kitchen: true, row: r, isNew: isNew };
    if (isNew && o.wantOpening) {
      const why = kitchenReserve(o.ip);
      out.open = !why;
      if (why) out.openStatus = why;
    }
    return out;
  });
}
/** הודעה לרותם בווצאפ על פנייה חדשה (דרך האתר של Site-Control, שמחזיק את החיבור לקו של רלי). תוספת: הליד כבר רשום */
function kitchenNotify(text) {
  try {
    UrlFetchApp.fetch(siteUrl() + "/api/whatsapp/kitchen", {
      method: "post",
      contentType: "text/plain;charset=utf-8",
      payload: JSON.stringify({ secret: props().getProperty("LEADS_SHEET_SECRET"), action: "notify", text: String(text).slice(0, 1500) }),
      muteHttpExceptions: true,
    });
  } catch (err) { /* לא עוצר כלום */ }
}
/** upsert מהאתר של Site-Control: האם זו פנייה על מטבחי חוץ שהגיעה בווצאפ לקו של רלי? אם כן נכתבת בטבלת המטבחים.
 *  מחזיר null כשזה לא המקרה (או כשמשהו נכשל), ואז ה-upsert הרגיל כותב בטבלה של רלי. */
function kitchenRoute(row) {
  try {
    const src = String(row.source || "");
    if (src && src.indexOf("ווצאפ") !== 0) return null; // טופס, צ'אט, הזמנה: של Site-Control
    if (row.ref || row.tal || row.leadType || row.email) return null; // כפתור באתר של Site-Control / שיחה עם טל
    const sh = sheet();
    const C = colMap(sh);
    if (missing(C).length || findRow(sh, C, row.phone)) return null; // כבר ליד של רלי
    const ks = kitchenSheet();
    if (!ks) return null;
    const KC = colMap(ks);
    if (!KC["טלפון"]) return null;
    const text = [row.lastMessage, row.need].join(" ");
    if (!KITCHEN_RE.test(text) && !kitchenFind(ks, KC, row.phone)) return null;
    const res = kitchenUpsert({ phone: row.phone, name: row.name, type: "ווצאפ", message: row.lastMessage || row.need, source: "ווצאפ לקו של רלי" });
    if (!res || !res.ok) return null;
    if (res.isNew) kitchenNotify("💬 פנייה חדשה על מטבחי חוץ, בווצאפ של רלי\n" + [row.name, pretty(row.phone)].filter(Boolean).join(", ") + "\n\"" + String(row.lastMessage || row.need || "").slice(0, 300) + "\"\nרלי עונה מהטלפון.\nהטבלה: " + KITCHEN_SHEET_URL);
    return res;
  } catch (err) {
    return null;
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json({ error: "bad request" }); }
  if (body.kitchenKey !== undefined) {
    if (!kitchenKeyOk(body.kitchenKey)) return json({ error: "not found" });
    try { return json(kitchenUpsert(body.row || {})); } catch (err) { return json({ error: "kitchen: " + String(err).slice(0, 120) }); }
  }
  const secret = props().getProperty("LEADS_SHEET_SECRET");
  if (!secret || body.secret !== secret) return json({ error: "not found" });
  if (body.action === "upsert" && body.row && body.row.phone) return json(kitchenRoute(body.row) || upsert(body.row));
  if (body.action === "reserve") return json(reserve(body));
  if (body.action === "release") return json(release(body));
  if (body.action === "handler") {
    const sh = sheet();
    const C = colMap(sh);
    if (missing(C).length) return json({ error: "missing columns" });
    const r = findRow(sh, C, body.phone);
    if (!r) return json({ handler: "", at: 0 });
    const at = sh.getRange(r, C["מי מטפל עודכן"]).getValue();
    // 2.12.2026: גם "איפה זה עומד" ו"הערות" של רלי, כדי שהבוט ימשיך את השיחה לפי מה שהיא סיכמה (ולא יענה לליד שסגרה)
    const cell = (name) => (C[name] ? String(sh.getRange(r, C[name]).getValue() || "").slice(0, 500) : "");
    return json({ handler: String(sh.getRange(r, C["מי מטפל"]).getValue() || ""), at: at instanceof Date ? at.getTime() : Number(at) || 0, mine: cell("איפה זה עומד"), notes: cell("הערות") });
  }
  return json({ error: "bad action" });
}

/** טריגר עריכה (מותקן ב-setup):
 *  - "מי מטפל" שונה: נרשם מתי (העמודה הנסתרת "מי מטפל עודכן"), כדי ש"טל" יחזיר את השיחה לטל רק עד שרלי כותבת שוב.
 *  - "מצב (אוטומטי)" נערך ביד: השורה נרשמת כ"של רלי" והאוטומציה לא דורסת אותה (תא שנוקה חוזר לאוטומציה).
 *  - "שלח פתיחה" סומן: הודעת פתיחה מטל דרך האתר, לכל שורה שסומנה (גם כמה בבת אחת). */
function onEditSendOpening(e) {
  const range = e && e.range;
  if (!range) return;
  const sh = range.getSheet();
  if (sh.getSheetId() !== sheet().getSheetId()) return;
  const C = colMap(sh);
  if (missing(C).length) return;
  const c0 = range.getColumn(), c1 = range.getLastColumn(), r0 = Math.max(2, range.getRow()), r1 = range.getLastRow();
  if (r1 < 2) return;
  if (c0 <= C["מצב (אוטומטי)"] && C["מצב (אוטומטי)"] <= c1) {
    const p = props();
    for (let r = r0; r <= r1; r++) {
      const phone = sh.getRange(r, C["טלפון"]).getValue();
      if (!norm(phone)) continue;
      if (String(sh.getRange(r, C["מצב (אוטומטי)"]).getValue()).trim()) p.setProperty(manualKey(phone), new Date().toISOString());
      else p.deleteProperty(manualKey(phone));
    }
  }
  if (c0 <= C["מי מטפל"] && C["מי מטפל"] <= c1) {
    sh.getRange(r0, C["מי מטפל עודכן"], r1 - r0 + 1, 1).setValue(new Date());
  }
  if (!(c0 <= C["שלח פתיחה"] && C["שלח פתיחה"] <= c1)) return;
  for (let r = r0; r <= r1; r++) {
    const box = sh.getRange(r, C["שלח פתיחה"]);
    if (box.getValue() === true) sendOpeningRow(sh, C, r, box);
  }
}

function sendOpeningRow(sh, C, r, box) {
  const get = (k) => (C[k] ? sh.getRange(r, C[k]).getValue() : "");
  const phone = get("טלפון");
  // שורה ריקה (תיבה שסומנה בטעות): רק מנקים את התיבה, בלי לכתוב כלום (אחרת ליד חדש יירש את הסטטוס)
  if (!String(get("שם")).trim() && !String(phone).trim()) { box.clearContent(); return; }
  const out = sh.getRange(r, C["הודעת פתיחה"]);
  if (!norm(phone)) { out.setValue("לא נשלחה: חסר טלפון"); box.clearContent(); return; }
  if (!get("תאריך")) sh.getRange(r, C["תאריך"]).setValue(new Date()).setNumberFormat("dd/MM/yyyy HH:mm");
  out.setValue("שולח...");
  try {
    const res = UrlFetchApp.fetch(siteUrl() + "/api/whatsapp/open", {
      method: "post",
      contentType: "text/plain;charset=utf-8",
      payload: JSON.stringify({
        secret: props().getProperty("LEADS_SHEET_SECRET"),
        phone: pretty(phone), name: get("שם"), source: get("מקור"), need: get("בקשת הלקוח"), ref: get("מס' פנייה"),
      }),
      muteHttpExceptions: true,
    });
    let body = {};
    try { body = JSON.parse(res.getContentText() || "{}"); } catch (err) { body = {}; }
    out.setValue(body.status || `שגיאה (${res.getResponseCode()})`);
    if (body.ok) {
      props().deleteProperty(manualKey(phone)); // רלי שלחה פתיחה מחדש: השורה חוזרת לאוטומציה
      sh.getRange(r, C["מצב (אוטומטי)"]).setValue("פתיחה נשלחה: רלי ממשיכה");
    }
  } catch (err) {
    out.setValue("לא נשלחה: " + err);
  }
  box.clearContent(); // חוזר לתיבה ריקה (טריגר עריכה לא נורה על שינוי שהסקריפט עושה)
  sh.getRange(r, C["עודכן"]).setValue(new Date()).setNumberFormat("dd/MM HH:mm");
}
