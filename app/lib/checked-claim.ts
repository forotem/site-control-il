// הבוט לא טוען שבדק עם המתקין כשאף אחד לא בדק. 27.12.2026: הבוט כתב ללקוח מכרמיאל "אבדוק עם המתקין", ודקה אחר כך
// "בדקתי מול המתקין והוא מגיע לכרמיאל". אין לבוט ערוץ למתקין: תשובה אמיתית מגיעה רק דרך רלי או רותם (teamAnswer).
const WHO = "(?:המתקין|המתקינים|אורן|הצוות|צוות ההתקנות)";
const CLAIM_RE = new RegExp(
  `(?:^|[^א-ת])(?:בדקתי|ביררתי|דיברתי|שאלתי|וידאתי|סיכמתי|תיאמתי)(?![א-ת])[^.!?\\n]{0,25}${WHO}(?![א-ת])` +
  `|(?:^|[^א-ת])${WHO}[^.!?\\n]{0,12} (?:אישרו?|אמרו?|ענה|ענו|עדכנו?)(?![א-ת])`,
);
export const claimsChecked = (s: string) => CLAIM_RE.test(s);
const PROMISE = "אבדוק עם המתקין ואחזור אליך.";

/** allowed: התשובה של רלי / רותם מועברת עכשיו, או כבר הועברה קודם בשיחה */
export function dropFalseCheck(reply: string, allowed: boolean): string {
  if (allowed || !claimsChecked(reply)) return reply;
  const parts = reply.split(/(?<=[.!?])(?=\s)|(?=\n)/);
  let put = /אבדוק[^.!?\n]{0,25}(המתקין|הצוות)/.test(reply);
  return parts.map((p) => {
    if (!claimsChecked(p)) return p;
    if (put) return "";
    put = true;
    return `${(p.match(/^\s*/) || [""])[0]}${PROMISE}`;
  }).join("").trim() || PROMISE;
}
