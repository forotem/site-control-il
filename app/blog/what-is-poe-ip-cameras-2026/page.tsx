import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'מה זה PoE ולמה כל מצלמת IP תלויה בו | Site-Control',
  description: 'מדריך מקיף: מה זה PoE ולמה כל מצלמת IP צריכה אותו כדי לחסוך חיווט מורכב בבית ובעסק. טיפים של מתקינים מוסמכים.',
  keywords: ["מה זה PoE ולמה כל מצלמת IP צריכה אותו","מצלמות IP","Hikvision","Uniview","מקליט NVR","מצלמות אבטחה קוויות","AcuSense","Site-Control"],
  authors: [{ name: 'צוות Site-Control', url: 'https://www.site-control-il.com' }],
  openGraph: {
    title: 'מה זה PoE ולמה כל מצלמת IP תלויה בו',
    description: 'מדריך מקיף: מה זה PoE ולמה כל מצלמת IP צריכה אותו כדי לחסוך חיווט מורכב בבית ובעסק. טיפים של מתקינים מוסמכים.',
    type: 'article',
    publishedTime: '2026-12-24',
    locale: 'he_IL',
    siteName: 'Site-Control',
    url: 'https://www.site-control-il.com/blog/what-is-poe-ip-cameras-2026',
    images: [
      {
        url: 'https://www.site-control-il.com/blog-images/what-is-poe-ip-cameras-2026/hero.webp',
        width: 1200,
        height: 630,
        alt: 'מה זה PoE ולמה כל מצלמת IP תלויה בו',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'מה זה PoE ולמה כל מצלמת IP תלויה בו',
    description: 'מדריך מקיף: מה זה PoE ולמה כל מצלמת IP צריכה אותו כדי לחסוך חיווט מורכב בבית ובעסק. טיפים של מתקינים מוסמכים.',
    images: ['https://www.site-control-il.com/blog-images/what-is-poe-ip-cameras-2026/hero.webp'],
  },
  alternates: {
    canonical: 'https://www.site-control-il.com/blog/what-is-poe-ip-cameras-2026',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: `{"@context":"https://schema.org","@type":"Article","headline":"מה זה PoE ולמה כל מצלמת IP תלויה בו","description":"מדריך מקיף: מה זה PoE ולמה כל מצלמת IP צריכה אותו כדי לחסוך חיווט מורכב בבית ובעסק. טיפים של מתקינים מוסמכים.","image":"https://www.site-control-il.com/blog-images/what-is-poe-ip-cameras-2026/hero.webp","datePublished":"2026-12-24","dateModified":"2026-12-24","author":{"@type":"Organization","name":"צוות Site-Control","url":"https://www.site-control-il.com"},"publisher":{"@type":"Organization","name":"Site-Control","logo":{"@type":"ImageObject","url":"https://www.site-control-il.com/images/site-control-logo.webp"}},"mainEntityOfPage":{"@type":"WebPage","@id":"https://www.site-control-il.com/blog/what-is-poe-ip-cameras-2026"},"keywords":"מה זה PoE ולמה כל מצלמת IP צריכה אותו, מצלמות IP, Hikvision, Uniview, מקליט NVR, מצלמות אבטחה קוויות, AcuSense, Site-Control","articleSection":"מדריכי קנייה","url":"https://www.site-control-il.com/blog/what-is-poe-ip-cameras-2026","isPartOf":{"@type":"Blog","@id":"https://www.site-control-il.com/blog","name":"בלוג Site-Control"}}` }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: `{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"האם אני חייב ידע טכני כדי להתקין מערכת PoE בעצמי?","acceptedAnswer":{"@type":"Answer","text":" ממש לא. מערכות PoE מודרניות עובדות בשיטת Plug & Play. אתה מחבר את כבל הרשת מהמצלמה ישירות ליציאת ה-PoE במקליט, והתמונה מיד מופיעה על המסך בלי הגדרות רשת מסובכות."}},{"@type":"Question","name":"מה אורך כבל הרשת המקסימלי האפשרי במערכת PoE?","acceptedAnswer":{"@type":"Answer","text":"התקן המקצועי לכבל רשת סטנדרטי (CAT5e/CAT6) הוא עד 100 מטר לכל מקטע, מה שמעניק גמישות עצומה בפריסת המצלמות גם במגרשים גדולים או מתחמי ענק."}},{"@type":"Question","name":"האם מצלמות PoE צריכות חיבור לשקע חשמל קרוב?","acceptedAnswer":{"@type":"Answer","text":"ממש לא. זה כל הקסם בטכנולוגיית PoE – החשמל מועבר ישירות על גבי כבל התקשורת מהמקליט או מהמתג (Switch), כך שאין שום צורך בשקע חשמל בנקודת ההתקנה של המצלמה."}},{"@type":"Question","name":"האם אפשר לשלב מצלמות ישנות במערכת IP חדשה?","acceptedAnswer":{"@type":"Answer","text":"אם מדובר במצלמות אנלוגיות ישנות, תצטרכו מקליט היברידי כמו ה-Hikvision iDS-7208HQHI-M1/XT שיודac לקבל גם אנלוגי וגם IP. אם מדובר במצלמות IP ישנות התומכות בתקן ONVIF, בדרך כלל ניתן לשלבן במקליט חדש."}},{"@type":"Question","name":"מה עדיף – איסוף עצמי או התקנת צוות מקצועי?","acceptedAnswer":{"@type":"Answer","text":"אם יש לכם ידיים טובות וגישה נוחה להעברת כבלים, תוכלו לרכוש את הציוד ישירות מהחנות שלנו. למי שמעדיף ראש שקט, קידוחים מדויקים וכיוון אופטימלי של הזוויות, אנו ממליצים בחום להיעזר בשירותי התקנה על ידי הצוות שלנו."}}]}` }}
      />
      <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
        <nav style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1.5rem' }}>
          <a href="/" style={{ color: '#007bff', textDecoration: 'none' }}>דף הבית</a>
          <span> / </span>
          <a href="/blog" style={{ color: '#007bff', textDecoration: 'none' }}>בלוג</a>
          <span> / </span>
          <span>מה זה PoE ולמה כל מצלמת IP תלויה בו</span>
        </nav>
        <article style={{ lineHeight: '1.8', color: 'var(--text)' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text)', marginTop: '2rem' }}>
            מה זה PoE ולמה כל מצלמת IP תלויה בו
          </h1>
          <picture>
            <img
              src="/blog-images/what-is-poe-ip-cameras-2026/hero.webp"
              alt="מה זה PoE ולמה כל מצלמת IP תלויה בו"
              style={{ width: '100%', maxWidth: '1200px', height: 'auto', margin: '2rem 0', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
              width={1200} height={670} fetchPriority="high" decoding="async"
            />
          </picture>
          <p style={{ margin: '1rem 0', fontStyle: 'italic', color: 'var(--muted)' }}>
            מעודכן ל-24.12.2026 | צוות Site-Control
          </p>
          <div dangerouslySetInnerHTML={{ __html: `<div class="toc">
  <h3>תוכן עניינים</h3>
  <ul>
    <li><a href="#intro">הדילמה בשטח: למה כל המצלמות נראות אותו דבר?</a></li>
    <li><a href="#what-is-poe">מה זה PoE ולמה כל מצלמת IP צריכה אותו</a></li>
    <li><a href="#terms">המילון של המתקין: צבע, זיהוי ומה שביניהם</a></li>
    <li><a href="#comparison">טבלת השוואה: איזה ציוד לבחור?</a></li>
    <li><a href="#scenarios">שלושה תרחישים ישראליים טיפוסיים</a></li>
    <li><a href="#mistakes">הטעויות הנפוצות ביותר בקניית מערכת אבטחת סייבר ביתית</a></li>
    <li><a href="#faq">שאלות נפוצות על מצלמות IP וטכנולוגיית PoE</a></li>
  </ul>
</div>

<h2 id="intro">הדילמה בשטח: למה כל המצלמות נראות אותו דבר?</h2>
<p>אתה עומד מול המסך, גולל באתרים, ורואה עשרות מצלמות אבטחה. כולן עגולות או מלבניות, כולן בצבע לבן או שחור, וכולן מבטיחות לך ביטחון מלא ושקט נפשי. המחירים נעים מעשרות שקלים ועד אלפים, והמפרטים נראים כמו בליל של אותיות באנגלית ונתונים טכניים שלא אומרים לך שום דבר.</p>
<p>התסכול מוכר. הלקוח הממוצע רוצה בסך הכל לדעת מי מסתובב לו בחצר, האם השליח באמת הניח את החבילה ליד הדלת, או מה קורה בחנות בזמן שהוא בבית. בתור מתקינים שמגיעים לבתים, לעסקים ולבניינים בכל רחבי הארץ דרך <a href="">החנות של Site-Control</a>, אנחנו שומעים את השאלה הזו כל יום: "אחים שלי, מה ההבדל האמיתי חוץ מהמחיר?".</p>
<p>כלל האצבע הראשון שלנו אליכם, עוד לפני שנגענו במפרטים: <strong>אם אתם מחפשים אמינות אמיתית בלי ניתוקים, בלי סוללות שנגמרות ובלי תקיעות בוויי-פיי – אתם חייבים מערכת קווית המבוססת על מצלמות IP וטכנולוגיית PoE.</strong> נקודה. ברגע שמבינים את זה, כל השאר הופך להיות הרבה יותר פשוט.</p>

<h2 id="what-is-poe">מה זה PoE ולמה כל מצלמת IP צריכה אותו</h2>
<p>המונח PoE הוא ראשי תיבות של Power over Ethernet, ובעברית פשוטה: חשמל על גבי כבל רשת. פעם, כדי לחבר מצלמת אבטחה מקצועית, היינו צריכים להעביר שני כבלים שונים לכל נקודה בקיר: כבל תקשורת לבן שמעביר את התמונה, וכבל חשמל נפרד עם שנאי שמתחבר לשקע קרוב.</p>
<p>תארו לעצמכם שצריך למצוא שקע חשמל חיצוני מתחת לגג, או לקדוח חורים ענקיים בקירות הבטון כדי להעביר צרור כבלים מכוער. זה היה סיוט להתקנה ומקור בלתי נדלה לתקלות, כי שנאים נשרפים בשמש הישראלית ומגעים מתרופפים.</p>
<p>טכנולוגיית ה-PoE משנה את כל המשחק. כבל רשת סטודרטי אחד (כבל תקשורת מסוג CAT5e או CAT6) עושה את כל העבודה. הוא מעביר את נתוני הווידאו ברזולוציה גבוהה וגם מספק את מתח החשמל הדרוש להפעלת המצלמה – הכל דרך אותו כבל בדיוק. המצלמה מתחברת ישירות למקליט תומך כמו <a href="/store/ds-7608nxi-k1-8p">Hikvision DS-7608NXI-K1/8P(D)</a> הכולל מתג חשמלי מובנה, או לסוויץ' ייעודי. התוצאה היא התקנה נקייה, מהירה ובטוחה לחלוטין שמחזיקה מעמד שנים רבות.</p>

<h2 id="terms">המילון של המתקין: צבע, זיהוי ומה שביניהם</h2>
<p>כדי שלא תלכו לאיבוד בתוך עולם המושגים של עולם האבטחה, ריכזנו עבורכם את המושגים החשובים ביותר שאתם חייבים להכיר לפני שאתם בוחרים ציוד מתוך המלאי שלנו:</p>
<ul>
  <li><strong>ColorVu:</strong> טכנולוגיה מתקדמת שמאפשרת למצלמה לראות תמונה צבעונית ומוארת גם בלילה לחלוטין, בזכות חיישנים רגישים ותאורת לד לבנה חלשה. נגמרו הימים של תמונות שחור-לבן מטושטשות בחשכה.</li>
  <li><strong>אינפרא (IR):</strong> תאורת לילה מסורתית המבוססת על אור אינפרא-אדום בלתי נראה. נותנת תמונה שחור-לבן איכותית למרחקים ארוכים בלי לסנוור את הסביבה.</li>
  <li><strong>מצב היברידי:</strong> השילוב האולטימטיבי. המצלמה עובדת בשגרה עם תאורת אינפרא שקטה (שחור-לבן), וכאשר חיישן התנועה מזהה אדם או רכב מתקרב – האור הלבן נדלק וצובע את התמונה.</li>
  <li><strong>AcuSense:</strong> מערכת בינה מלאכותית חכמה שמתעלמת מחתולים, עלים נופלים או פנסי מכוניות חולפות, ושולחת לכם התראה לנייד אך ורק כאשר מדובר באדם אמיתי או ברכב.</li>
  <li><strong>2 גידים:</strong> פתרון גאוני שמאפשר לשדרג מערכות אינטרקום ישנות בבניינים משותפים, ולנצל את זוג החוטים הקיים כדי להעביר תקשורת ומתח מבלי להחליף את כל צמת החוטים בבניין.</li>
</ul>

<h2 id="comparison">טבלת השוואה: איזה ציוד לבחור?</h2>
<p>כדי לעשות לכם סדר, בחרנו מתוך קטלוג המוצרים שלנו בחנות כמה מהרכיבים הפופולריים ביותר שמתאימים לכל תקציב ולכל צורך:</p>
<table>
  <thead>
    <tr>
      <th>דגם המוצר</th>
      <th>מחיר משוער</th>
      <th>מה מיוחד בו?</th>
      <th>למי זה מתאים במיוחד?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="/store/ipc3614lb-af28k-dl2">Uniview IPC3614LB-AF28K-DL2</a></td>
      <td>259 ₪</td>
      <td>רזולוציית 4MP חדה, מיקרופון מובנה ותאורה כפולה (IR + לבנה).</td>
      <td>בתים פרטיים ועסקים קטנים שמחפשים תמורה אדירה לכסף.</td>
    </tr>
    <tr>
      <td><a href="/store/ds-2cd2043g2-iu-2-8mm">Hikvision DS-2CD2043G2-IU 2.8mm</a></td>
      <td>569 ₪</td>
      <td>מצלמת צינור מקצועית עם טכנולוגיית AcuSense למניעת התראות שווא.</td>
      <td>כניסות לחצרות, חנויות ומקומות רגישים שדורשים סינון חכם.</td>
    </tr>
    <tr>
      <td><a href="/store/ds-2cd2955g0-isu-1-05mm">Hikvision DS-2CD2955G0-ISU 1.05mm</a></td>
      <td>940 ₪</td>
      <td>מצלמת עין דג פנורמית המכסה שטח מלא של 180 מעלות בלי שטחים מתים.</td>
      <td>חללים רחבים, אולמות תצוגה, מחסנים ומשרדים פתוחים.</td>
    </tr>
    <tr>
      <td><a href="/store/nvr301-08s3">Uniview NVR301-08S3</a></td>
      <td>456 ₪</td>
      <td>מקליט 8 ערוצים איכותי בתקן 4K עם תמיכה בדיסק קשיח יחיד.</td>
      <td>מערכות קטנות עד בינוניות שדורשות אמינות ויציבות לאורך זמן.</td>
    </tr>
    <tr>
      <td><a href="/store/ids-7208hqhi-m1-xt">Hikvision iDS-7208HQHI-M1/XT</a></td>
      <td>1,259 ₪</td>
      <td>מקליט DVR היברידי המאפשר לחבר מצלמות אנלוגיות ישנות יחד עם מצלמות IP וטכנולוגיית AcuSense.</td>
      <td>שדרוג מערכות קיימות בבניינים ועסקים בלי זרקת הציוד הישן לפח.</td>
    </tr>
    <tr>
      <td><a href="/store/ds-7608nxi-k1-8p">Hikvision DS-7608NXI-K1/8P(D)</a></td>
      <td>1,590 ₪</td>
      <td>מקליט NVR חכם עם 8 יציאות PoE מובנות לפיצ'ר Plug & Play אמיתי.</td>
      <td>מי שרוצה חיבור ישיר וקל של המצלמות למקליט בלי סוויצ'ים נוספים בדרך.</td>
    </tr>
  </tbody>
</table>

<h2 id="scenarios">שלושה תרחישים ישראליים טיפוסיים</h2>
<p>לכל סביבה יש את הדרישות הייחודיות שלה. הנה שלוש דוגמאות מתוך עבודת היומיום שלנו בשטח:</p>
<h3>1. בית פרטי במושב עם היקף רחב</h3>
<p>במושבים יש מרחקים גדולים, חשוך מסביב בלילה, ויש צורך לכסות את השבילים והחצר האחורית. ההמלצה שלנו היא לשלב מצלמות צינור בעלות טכנולוגיית AcuSense כמו ה-<a href="/store/ds-2cd2043g2-iu-2-8mm">Hikvision DS-2CD2043G2-IU 2.8mm</a> המחוברות למקליט מתקדם עם PoE מובנה. כך אתם נמנעים מהתראות שווא שנגרמות מחתולים או רוח, ומקבלים זיהוי מדויק רק כשמישהו מתקרב באמת לגדר.</p>
<h3>2. דירה בבניין מגורים ישן</h3>
<p>רוצים לאבטח את דלת הכניסה או את החניה המשותפת בלי להעביר כבלים חדשים ומכוערים דרך חדרי המדרגות של כל השכנים? במקרים רבים אפשר לשלב פתרונות חכמים מבוססי תשתית קיימת או להתקין מצלמת טורט איכותית כמו ה-<a href="/store/ipc3614lb-af28k-dl2">Uniview IPC3614LB-AF28K-DL2</a> יחד עם מערכת הקלטה קטנה, כדי לקבל תמונה נקייה וברורה של הנעשה ברכוש הפרטי שלכם.</p>
<h3>3. חנות קטנה בקניון שכונתי</h3>
<p>בעל חנות צריך כיסוי של כל מרחב המכירה והקופה, לעיתים בשטח מצומצם יחסית. ההמלצה המושלמת כאן היא שימוש במצלמת עין דג פנורמית כמו ה-<a href="/store/ds-2cd2955g0-isu-1-05mm">Hikvision DS-2CD2955G0-ISU 1.05mm</a> שמתקינים במרכז התקרה. מצלמה אחת כזו נותנת תצוגה מלאה של 180 מעלות ומבטלת לחלוטין את כל השטחים המתים בחנות.</p>

<h2 id="mistakes">הטעויות הנפוצות ביותר בקניית מערכת אבטחת סייבר ביתית</h2>
<p>לפני שאתם מוציאים שקל מהארנק, שימו לב לטעויות האלו שאנחנו רואים לקוחות עושים פעם אחר פעם:</p>
<ul>
  <li><strong>קניית מצלמות זולות ללא חיבור קווי (Wi-Fi בלבד):</strong> מצלמות אלחוטיות ביתיות נחמדות לחדר ילדים, אבל בעסק או בחצר הן סובלות מניתוקים, תקיעות ופגיעות קלה לשיבוש אלחוטי.</li>
  <li><strong>התעלמות מנפח האחסון:</strong> קניית מקליט בלי לבדוק כמה ימי אחסון הדיסק הקשיח מספק, או רכישת דיסק שאינו מיועד לעבודה מאומצת של 24/7.</li>
  <li><strong>חיבור ללא הגנת מתח וברקים:</strong> בישראל יש הפסקות חשמל וברקים בחורף. חשוב לחבר את מערכות ה-PoE דרך אל-פסק או מגן ברקים ייעודי כדי להגן על הרגישות של הרכיבים.</li>
  <li><strong>חוסר התאמה בין המצלמה למקליט:</strong> ערבוב מותגים שונים ללא בדיקת תאימות בתקן ONVIF, מה שגורם לכך שפיצ'רים חכמים כמו זיהוי פנים או תנועה מתקדמת מפסיקים לעבוד.</li>
</ul>

<h2 id="faq">שאלות נפוצות על מצלמות IP וטכנולוגיית PoE</h2>
` }} />
          <div dangerouslySetInnerHTML={{ __html: `<section style="margin-top: 3rem; padding: 2rem; background: rgba(15,52,96,0.05); border-radius: 12px;">
        <h2 style="font-size: 2rem; font-weight: bold; margin-bottom: 1.5rem; color: var(--accent, #e94560);">שאלות נפוצות</h2>
        
          <details style="margin-bottom: 1rem; padding: 1rem; background: var(--card, #fff); border-radius: 8px; border: 1px solid var(--border, #eee);">
            <summary style="font-weight: bold; cursor: pointer; color: var(--text, #333); font-size: 1.1rem;">האם אני חייב ידע טכני כדי להתקין מערכת PoE בעצמי?</summary>
            <p style="margin-top: 0.75rem; line-height: 1.8; color: var(--text, #555);"> ממש לא. מערכות PoE מודרניות עובדות בשיטת Plug & Play. אתה מחבר את כבל הרשת מהמצלמה ישירות ליציאת ה-PoE במקליט, והתמונה מיד מופיעה על המסך בלי הגדרות רשת מסובכות.</p>
          </details>
        
          <details style="margin-bottom: 1rem; padding: 1rem; background: var(--card, #fff); border-radius: 8px; border: 1px solid var(--border, #eee);">
            <summary style="font-weight: bold; cursor: pointer; color: var(--text, #333); font-size: 1.1rem;">מה אורך כבל הרשת המקסימלי האפשרי במערכת PoE?</summary>
            <p style="margin-top: 0.75rem; line-height: 1.8; color: var(--text, #555);">התקן המקצועי לכבל רשת סטנדרטי (CAT5e/CAT6) הוא עד 100 מטר לכל מקטע, מה שמעניק גמישות עצומה בפריסת המצלמות גם במגרשים גדולים או מתחמי ענק.</p>
          </details>
        
          <details style="margin-bottom: 1rem; padding: 1rem; background: var(--card, #fff); border-radius: 8px; border: 1px solid var(--border, #eee);">
            <summary style="font-weight: bold; cursor: pointer; color: var(--text, #333); font-size: 1.1rem;">האם מצלמות PoE צריכות חיבור לשקע חשמל קרוב?</summary>
            <p style="margin-top: 0.75rem; line-height: 1.8; color: var(--text, #555);">ממש לא. זה כל הקסם בטכנולוגיית PoE – החשמל מועבר ישירות על גבי כבל התקשורת מהמקליט או מהמתג (Switch), כך שאין שום צורך בשקע חשמל בנקודת ההתקנה של המצלמה.</p>
          </details>
        
          <details style="margin-bottom: 1rem; padding: 1rem; background: var(--card, #fff); border-radius: 8px; border: 1px solid var(--border, #eee);">
            <summary style="font-weight: bold; cursor: pointer; color: var(--text, #333); font-size: 1.1rem;">האם אפשר לשלב מצלמות ישנות במערכת IP חדשה?</summary>
            <p style="margin-top: 0.75rem; line-height: 1.8; color: var(--text, #555);">אם מדובר במצלמות אנלוגיות ישנות, תצטרכו מקליט היברידי כמו ה-Hikvision iDS-7208HQHI-M1/XT שיודac לקבל גם אנלוגי וגם IP. אם מדובר במצלמות IP ישנות התומכות בתקן ONVIF, בדרך כלל ניתן לשלבן במקליט חדש.</p>
          </details>
        
          <details style="margin-bottom: 1rem; padding: 1rem; background: var(--card, #fff); border-radius: 8px; border: 1px solid var(--border, #eee);">
            <summary style="font-weight: bold; cursor: pointer; color: var(--text, #333); font-size: 1.1rem;">מה עדיף – איסוף עצמי או התקנת צוות מקצועי?</summary>
            <p style="margin-top: 0.75rem; line-height: 1.8; color: var(--text, #555);">אם יש לכם ידיים טובות וגישה נוחה להעברת כבלים, תוכלו לרכוש את הציוד ישירות מהחנות שלנו. למי שמעדיף ראש שקט, קידוחים מדויקים וכיוון אופטימלי של הזוויות, אנו ממליצים בחום להיעזר בשירותי <a href="/contact">התקנה על ידי הצוות שלנו</a>.</p>
          </details>
        
      </section>` }} />
          <div style={{ marginTop: '3rem', padding: '2rem', background: 'linear-gradient(135deg, #1a1a2e, #16213e)', borderRadius: '12px', color: 'white', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>לא בטוחים איזה דגם מתאים לכם?</h3>
            <p style={{ marginBottom: '1.5rem', opacity: 0.9 }}>חמש שאלות קצרות בחנות שלנו ותקבלו המלצה מנומקת עם מחיר משוער, או שאלו אותנו בווצאפ</p>
            <a href="/store/finder" style={{ display: 'inline-block', padding: '12px 32px', background: '#e94560', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
              לשאלון ההתאמה בחנות
            </a>
          </div>
        </article>
      </div>
    </>
  );
}
