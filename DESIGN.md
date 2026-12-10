---
name: "חדו״א 1ת — הכנה לבוחן אמצע"
description: "ממשק תרגול והכנה לבוחן בעברית"
colors:
  primary: "#1e40af"
  primary-hover: "#1e3a8a"
  primary-tint: "rgba(30, 64, 175, 0.07)"
  primary-border: "rgba(30, 64, 175, 0.22)"
  success: "#16a34a"
  warning: "#b45309"
  error: "#dc2626"
  desk: "#f5f7fa"
  surface: "#ffffff"
  surface-subtle: "#f1f4f9"
  surface-answer: "#fafbfd"
  ink: "#111827"
  ink-secondary: "#4b5565"
  ink-muted: "#6b7487"
  border-ink: "rgba(17, 24, 39, 0.11)"
  border-soft: "rgba(17, 24, 39, 0.075)"
  dark-primary: "#60a5fa"
  dark-primary-hover: "#3b82f6"
  dark-success: "#4cc38a"
  dark-warning: "#eab308"
  dark-error: "#e5484d"
  dark-desk: "#0b0d14"
  dark-surface: "#11141c"
  dark-surface-subtle: "#1a1e28"
  dark-surface-answer: "#0e1118"
  dark-ink: "#eef0f5"
  dark-ink-secondary: "#a3a9b8"
  dark-ink-muted: "#7a8296"
typography:
  display:
    fontFamily: "'Noto Sans Hebrew', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Noto Sans Hebrew', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 600
    lineHeight: 1.25
  title:
    fontFamily: "'Noto Sans Hebrew', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "'Noto Sans Hebrew', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Noto Sans Hebrew', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: ".8rem"
    fontWeight: 500
  mono-code:
    fontFamily: "'Noto Sans Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
  action-label:
    fontFamily: "'Noto Sans Hebrew', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: ".9rem"
    fontWeight: 600
rounded:
  segment: "6px"
  compact: "7px"
  control: "8px"
  field: "9px"
  card: "12px"
  pill: "999px"
spacing:
  control-gap: "8px"
  daily-grid-gap: "12px"
  shell-gap: "16px"
  shell-gutter: "20px"
  desk-grid: "24px"
  shell-bottom: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.action-label}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "38px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-dark:
    backgroundColor: "{colors.dark-primary}"
    textColor: "{colors.dark-desk}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.compact}"
    padding: ".2rem .6rem"
    height: "30px"
  search-field:
    backgroundColor: "{colors.desk}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: ".4rem .8rem"
    height: "40px"
  navigation-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.control}"
    padding: ".32rem .62rem"
    height: "34px"
  preset-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.segment}"
    padding: ".16rem .55rem"
  home-primary-action:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.action-label}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "44px"
  home-track-icon:
    backgroundColor: "{colors.primary-tint}"
    textColor: "{colors.primary}"
    rounded: "{rounded.control}"
    size: "34px"
  theorem-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  theorem-card-header:
    backgroundColor: "{colors.surface-subtle}"
    padding: "12px 20px"
  daily-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px"
  daily-progress:
    backgroundColor: "{colors.border-soft}"
    rounded: "{rounded.pill}"
    height: "7px"
---

# Design System: חדו״א 1ת — הכנה לבוחן אמצע

## Overview

**Creative North Star: "אפליקציה ממוקדת ללמידה לקראת בוחן"**

הממשק ענייני, שקט ומסודר. הרקע המשובץ הדק מגדיר את סביבת העבודה, והכרטיסים מרכזים את השאלה, ההתקדמות או הפעולה הבאה. רכיבי הבקרה קומפקטיים והכחול מדגיש את הפעולות ואת הבחירה הנוכחית. בדף הבית הכותרת והמדדים יושבים ישירות על הרקע, ומשטחי התוכן מרוכזים בשני מסלולי היום. במסך „משפטים וכלים” כרטיס אחד מרכז את פעולת השליפה ואת המשוב.

`@AGENTS.md` הוא מקור הסמכות לכללי הפרויקט. הטוקנים בראש המסמך מתעדים ערכים קיימים מתוך `@css/styles.css`, `@index.html` והתצוגות שנבנות בקוד האפליקציה.

**Key Characteristics:**

- רקע משובץ דק, משטחי תוכן מובחנים וניגוד בין כותרות למטא־דאטה.
- כחול לפעולות ולבחירה. ירוק, ענבר ואדום למשוב ולמצבים.
- פריסת RTL, נוסחאות מבודדות ומספרי התקדמות מיושרים.

## Colors

- **Primary.** כחול קובלט לפעולות ראשיות, לבחירה ולמיקוד. גוון כהה יותר משמש במעבר עכבר מעל הכפתור הראשי. tint ומסגרת בגוון הכחול מסמנים בחירה ברכיבים משניים.
- **צבעי מצב.** ירוק להתקדמות שהושלמה, ענבר לחיזוק או אזהרה, ואדום לשגיאה או פעולה מסוכנת. הטוקן `--teal` בקוד מייצג את הירוק הקיים.
- **Neutral.** דיו כהה ואפור קר בולטים ברקע, במשטחי הקריאה ובהיררכיית הטקסט. צבעי המשטח מפרידים בין הדף, הכרטיסים, פסי הבקרה ואזורי התשובה. במצב כהה המשטחים עוברים לכחול־שחור והכחול הראשי מתבהר.

## Typography

- גוף ודפדוף בעברית משתמשים ב־Noto Sans Hebrew עם Noto Sans וגופני מערכת לגיבוי. קודי סנכרון משתמשים ב־Noto Sans Mono.
- כותרת הבית ממורכזת בגודל 2rem ויורדת ל־1.5rem עד 640px. שורת ההקשר קטנה ומשנית. כותרת מסך „משפטים וכלים” היא בגודל 1.25rem, וכותרות מסלולי היום בגודל 1.2rem. הכותרות משתמשות במשקל 600. גוף המסך שומר על גובה שורה 1.55.
- מונים, ציונים וספירת פריטים משתמשים בספרות טבלאיות. כרטיסי תרגול תומכים בקנה המידה שנבחר בבקרת גודל הגופן.

## Layout

- מעטפת הלומד ממורכזת עד רוחב 840px. ברוחב רגיל יש שוליים פנימיים של 20px בצדדים ורווח של 16px בין אזורי המעטפת. רקע הדף מציג רשת בקצב 24px.
- כרטיסי התרגול היומי נערמים בטור ועוברים לשתי עמודות שוות מ־720px. עד 640px הניווט עובר לשתי שורות עם חמש לשוניות מקוצרות, השוליים מצטמצמים והפעולות הראשיות בכרטיסי הבית נפרשות לרוחבם. בסימולציה סרגל השאלות מציג את מספרי השאלות וסימוני המצב.
- בבית הכותרת ושורת ההקשר ממורכזות מעל מדדים ללא מסגרת. למדדים רוחב מרבי של 32rem, ארבע עמודות וקווי הפרדה דקים ביניהן. מתחת ל־360px המדדים מסתדרים בשתי עמודות. כרטיסי המסלולים יושבים אחריהם באותה מעטפת.
- במסך „משפטים וכלים” סדר הקריאה הוא כותרת ופעולות גישה, בחירת מצב, סינון ומעקב, ואז כרטיס תרגול יחיד. בתוך הכרטיס סרגל המטא־דאטה קודם לשאלה, ואזור השליפה והמשוב קודם לכפתורי המעבר.
- המעטפת ותוכן בעברית משתמשים ב־`lang="he"` וב־`dir="rtl"` בשורש התצוגה. בתוך שורה שמשלבת עברית ונוסחה, רק רכיב הנוסחה מבודד ב־LTR. פסי התקדמות מתמלאים מימין, וחיצי גרירה בין שורות בעברית מצביעים שמאלה (`↵`). נוסחאות רחבות יכולות להיגלל אופקית בתוך אזור מתוחם.

## Elevation & Depth

משטחי התוכן בנויים בשכבות דקות עם צל עדין. כרטיסים תחומים בקו דק ומקבלים צל של 1px בהיסט אנכי ו־2px טשטוש, בעוצמה נמוכה. במצב כהה, כרטיסים משתמשים בהארה פנימית דקה בשפה העליונה. המחוון הפעיל בניווט מוסיף צל משלו.

## Shapes

כרטיסים משתמשים בפינות של 12px, כפתורים ראשיים ובקרי ניווט ב־8px, בחירות קטנות ב־6px ושדה חיפוש ב־9px. פסי התקדמות קצרים בגובה 7px מעוגלים עד הקצה. מסגרות דקות שומרות על הפרדה בין משטחים סמוכים.

## Components

הכפתורים, השדות והכרטיסים קומפקטיים וברורים, עם תגובה עדינה לפעולה.

- **כפתורים.** פעולה ראשית מופיעה בכחול מלא עם כיתוב בהיר בערכה הבהירה וכיתוב כהה בערכה הכהה. פעולות גישה וסינון משניות משתמשות במשטח ובמסגרת דקה ומקבלות גוון כחול במעבר עכבר או בבחירה.
- **בוררים.** האפשרות הפעילה בבורר גודל הסט מקבלת משטח, מסגרת בגוון כחול וכיתוב כחול בתוך מסילה בגוון משני.
- **מסלולי היום.** כרטיסי „שינון יומי” ו„תרגול יומי” משלבים כותרת עם אייקון Lucide על ריבוע בגוון כחול בהיר, פס התקדמות לצד מונה, שורות כניסה לתרגול וכפתור ראשי בגובה מינימלי של 44px. בורר גודל הסט שייך לכרטיס התרגול. מצב השלמה משתמש בסימון ובגוון ירוק.
- **מצבי „משפטים וכלים”.** שתי לשוניות עם ספירת כרטיסיות מפרידות בין שליפת משפטים והגדרות לבין ארגז הכלים לפי מטרה. „קריאה מלאה” ו„רשימת כרטיסיות” הן פעולות גישה משניות בכותרת. סינון ומד שליטה שייכים לבקרת המאגר.
- **כרטיס שליפה.** סרגל מטא־דאטה על משטח משני מציג מקום ברצף ושמירה. גוף הכרטיס מציג הנחיה וכותרת מתמטית. אזור השליפה כולל שדה קלט, בדיקה, גישה לסימנים, רמז וחשיפת תשובה. מגזרי ההתקדמות מציינים סעיפים או כלים שנשלפו. השתמש באותה מסגרת בשני המצבים, עם טקסט והתקדמות שמתאימים למשימה.
- **חיפוש.** השדה במאגר נשען על גוון הרקע ומקבל משטח ומסגרת כחולה במיקוד. טבעת המיקוד הכללית היא 2px עם מרווח של 2px מהבקר.
- **ניווט.** אייקון ותווית מזהים כל לשונית. מחוון משותף נע מתחת ללשונית הפעילה והכיתוב הפעיל נצבע בכחול. לחיצה מזיזה או מכווצת מעט בקרי פעולה. העדפת תנועה מופחתת מצמצמת את המעברים.

## Do's and Don'ts

- השתמש במשתני הערכה הקיימים כדי שמשטחים, טקסט ומצבי פעולה יעבדו בשתי ערכות התצוגה.
- שמור על טבעת מיקוד במקלדת ועל העדפת תנועה מופחתת.
- בודד את רכיבי הנוסחה של KaTeX עם `direction: ltr; unicode-bidi: isolate;` דרך `.katex`, `.katex-display`, `.eq-block` או `.stmt-eq`. הגדר `direction: ltr` גם ל־`input[type="range"]` ול־`canvas`.
- כתוב ערך מוחלט עם `\lvert` ו־`\rvert`. השתמש ב־`` String.raw`...` `` בכל מחרוזת JavaScript שמכילה פקודת LaTeX. עטוף שדה נוסחה טהור, כגון `eq`, רק בזמן התצוגה. בשדה טקסט מעורב, כגון `text` או `hint1`, הקף רק את קטעי המתמטיקה בסימני דולר.
- השתמש באייקוני Lucide דרך `@js/core/icons.js` באמצעות `window.CalcIcons.svg(...)` או `data-icon`, עם `currentColor` ו־`aria-label` ברור לכפתור אייקון ללא כיתוב.
- שמור על מינוח הקורס לפי `@docs/משפטים.md` וסיכומי המקור. לדיווח התקדמות השתמש בניסוחים כגון „שולט” או „זכרת X מתוך Y”. השמט מספרי הרצאות מכיתוב, מכרטיסיות, מרמזים ומתשובות.
- אל תחיל `dir="ltr"` או `direction: ltr` על רכיב שמכיל עברית, גם אם מופיעה בו נוסחה. השאר עברית מחוץ למפרידי המתמטיקה ול־`\text{...}` והימנע מעטיפות מתמטיקה כפולות.
- אל תשתמש באימוג׳י כאייקון ממשק או כקישוט של רכיב.
- אל תסתמך על צבע בלבד לציון בחירה, מצב התקדמות או משוב. שמור על הכיתוב, הסמל או מסגרת המצב לפי הרכיב.
