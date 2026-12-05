// Auto-extracted data module for modA (from module_a.html)
(function () {
  'use strict';
  window.CalcData = window.CalcData || {};

    const TOPICS = [
      'יסודות, אי-שוויונות ו-sup/inf',
      'גבול סופי, סדר ואריתמטיקה',
      'אינסוף, חזקות, מבחנים ו-e',
      'מונוטוניות וקנטור',
      'תתי-סדרות ובולצאנו-ויירשטראס',
      'limsup/liminf ותנאי קושי'
    ];

    const MODE1_CARDS = [
      // --- Topic 1: יסודות, אי-שוויונות ו-sup/inf (7 cards) ---
      {
        id: 'm1-1',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        title: 'תכונות הערך המוחלט ואי-שוויון המשולש (רגיל והפוך)',
        lead: String.raw`לכל $x, y \in \mathbb{R}$ מתקיים:`,
        items: [
          { label: 'חיוביות בהחלט', eq: String.raw`\lvert x \rvert \ge 0`, note: String.raw`ושוויון $\lvert x \rvert = 0$ אמ״ם $x = 0$` },
          { label: 'חסם דו-צדדי', eq: String.raw`-\lvert x \rvert \le x \le \lvert x \rvert` },
          { label: 'כפליות', eq: String.raw`\lvert xy \rvert = \lvert x \rvert \lvert y \rvert`, note: String.raw`ובפרט $\lvert -x \rvert = \lvert x \rvert$` },
          { label: String.raw`פתיחת ערך מוחלט ($a > 0$)`, eq: String.raw`\lvert x \rvert < a \iff -a < x < a`, note: String.raw`וכנ״ל עם $\le$ עבור $a \ge 0$` },
          { label: 'אי-שוויון המשולש', eq: String.raw`\lvert x \pm y \rvert \le \lvert x \rvert + \lvert y \rvert` },
          { label: 'אי-שוויון המשולש ההפוך', eq: String.raw`\lvert x \pm y \rvert \ge \bigl\lvert \lvert x \rvert - \lvert y \rvert \bigr\rvert`, note: String.raw`ובפרט $\lvert x - y \rvert \ge \lvert x \rvert - \lvert y \rvert$` }
        ],
        openReq: String.raw`בהוכחות גבול לפי הגדרה עם מכנה, משתמשים במשולש ההפוך כדי לחסום את המכנה מלמטה (להרחיק מאפס).`,
        trigger: String.raw`פירוק מרחק $\lvert a_n - L \rvert$ או חסימת סכום והפרש בתוך ערך מוחלט.`
      },
      {
        id: 'm1-2',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        title: String.raw`תכונת ארכימדס, צפיפות $\mathbb{Q}$ ו-$\mathbb{R}\setminus\mathbb{Q}$, ועיקרון הסדר הטוב`,
        items: [
          { label: 'תכונת ארכימדס', eq: String.raw`\forall x \in \mathbb{R}\; \exists n \in \mathbb{N}:\; n > x`, note: String.raw`ובפרט לכל $\varepsilon > 0$ קיים $n \in \mathbb{N}$ כך ש-$\frac{1}{n} < \varepsilon$` },
          { label: String.raw`צפיפות ב-$\mathbb{R}$`, eq: String.raw`\forall a < b\; \exists q \in \mathbb{Q},\; r \in \mathbb{R}\setminus\mathbb{Q}:\; a < q,r < b`, note: 'למעשה יש אינסוף רציונלים ואינסוף אי-רציונלים בכל קטע' },
          { label: 'עיקרון הסדר הטוב', eq: String.raw`\emptyset \neq A \subseteq \mathbb{N} \implies \exists \min A` }
        ],
        trap: String.raw`עיקרון הסדר הטוב נכון רק לתת-קבוצה לא ריקה של $\mathbb{N}$ — לא של $\mathbb{R}$ ולא של $\mathbb{Q}_+$.`,
        trigger: String.raw`בחירת $N$ בהוכחת גבול לפי הגדרה, או שלב ב׳ באפיון $\varepsilon$ של $\sup/\inf$.`
      },
      {
        id: 'm1-3',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        title: 'אי-שוויון ברנולי',
        lead: String.raw`לכל מספר ממשי $x > -1$ ולכל $n \in \mathbb{N}$:`,
        items: [
          { eq: String.raw`(1 + x)^n \ge 1 + nx`, block: true }
        ],
        openReq: String.raw`חובה לבדוק ולציין במפורש ש-$x > -1$ ו-$n \in \mathbb{N}$ לפני ההפעלה.`,
        trap: String.raw`עובד גם עבור $x$ שלילי כל עוד $x > -1$ — למשל $x = -\frac{1}{n^2+1}$.`,
        trigger: String.raw`חסימה מלמטה של ביטוי מהצורה $(1 \pm c_n)^n$ לפני כלל הסנדוויץ׳.`
      },
      {
        id: 'm1-4',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        title: 'אי-שוויון הממוצעים (AM-GM)',
        lead: String.raw`לכל $n$ מספרים אי-שליליים $x_1, \dots, x_n \ge 0$:`,
        items: [
          { eq: String.raw`\frac{x_1 + x_2 + \dots + x_n}{n} \ge \sqrt[n]{x_1 x_2 \cdots x_n}`, block: true }
        ],
        openReq: String.raw`חובה לציין שכל האיברים אי-שליליים ($x_i \ge 0$).`,
        trigger: String.raw`מעבר בין סכום למכפלה, או הוכחת מונוטוניות של $\left(1+\frac{1}{n}\right)^n$ עם $n+1$ איברים.`
      },
      {
        id: 'm1-5',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        title: 'מקסימום, מינימום ואפיון קבוצה חסומה',
        lead: String.raw`תהי $\emptyset \neq A \subseteq \mathbb{R}$:`,
        items: [
          { label: String.raw`מקסימום ($M = \max A$)`, eq: String.raw`M \in A \;\land\; (\forall a \in A:\; a \le M)`, note: 'יחיד אם קיים (וכנ״ל מינימום)' },
          { label: 'אפיון חסימות', eq: String.raw`\exists K \ge 0\; \forall x \in A:\; \lvert x \rvert \le K`, note: 'שקול לכך ש-$A$ חסומה מלעיל ומלרע' }
        ],
        trap: String.raw`חסם מלעיל אינו יחיד (יש אינסוף); אסור לקרוא לחסם מלעיל "חסם עליון". בקטע פתוח $(a,b)$ אין מקסימום ומינימום.`,
        trigger: String.raw`הוכחת חסימות של קבוצה או סדרה באי-שוויון אחד עם ערך מוחלט.`
      },
      {
        id: 'm1-6',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        title: String.raw`הגדרת $\sup A$ ו-$\inf A$ והקשר למקסימום`,
        lead: String.raw`תהי $A \subseteq \mathbb{R}$ לא ריקה וחסומה מלעיל:`,
        items: [
          { label: 'תנאי 1 (חסם מלעיל)', eq: String.raw`\forall a \in A:\; a \le M` },
          { label: 'תנאי 2 (הקטן ביותר)', eq: String.raw`(\forall a \in A:\; a \le M') \implies M' \ge M`, note: String.raw`לכל חסם מלעיל $M'$ מתקיים $M' \ge M$ (וכנ״ל $\inf A$ הוא חסם המלרע הגדול ביותר)` },
          { label: 'קשר למקסימום', eq: String.raw`\exists \max A \iff \sup A \in A`, note: String.raw`ואז $\max A = \sup A$. החסם העליון והתחתון יחידים אם קיימים.` }
        ],
        openReq: String.raw`כדי להוכיח ש-$\sup A$ אינו מתקבל, מספיק להראות $a < \sup A$ (חזק) לכל $a \in A$.`,
        trigger: String.raw`שאלות "מצאו $\sup/\inf$ וקבעו האם הם מתקבלים".`
      },
      {
        id: 'm1-7',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        title: String.raw`אפיון $\varepsilon$ של $\sup/\inf$ ואקסיומת השלמות`,
        items: [
          { label: String.raw`אפיון $\varepsilon$ ל-$\sup A = M$`, eq: String.raw`(1)\;\forall a \in A:\; a \le M \qquad (2)\;\forall \varepsilon > 0\; \exists a \in A:\; a > M - \varepsilon`, block: true },
          { label: String.raw`אפיון $\varepsilon$ ל-$\inf A = m$`, eq: String.raw`(1)\;\forall a \in A:\; a \ge m \qquad (2)\;\forall \varepsilon > 0\; \exists a \in A:\; a < m + \varepsilon`, block: true },
          { label: 'אקסיומת השלמות', note: String.raw`לכל קבוצה $A \subseteq \mathbb{R}$ לא ריקה וחסומה מלעיל קיים $\sup A$ (וחסומה מלרע $\implies$ קיים $\inf A$).` }
        ],
        openReq: String.raw`לפני הפעלת אקסיומת השלמות חובה לציין: $A \neq \emptyset$ ו-$A$ חסומה מלעיל/מלרע.`,
        trap: String.raw`אם לכל $a \in A$ קיים $b \in B$ כך ש-$a < b$, נובע רק $\sup A \le \sup B$ (לא בהכרח $<$).`,
        trigger: String.raw`הוכחה ישירה שמספר $M$ הוא $\sup A$ (בלי שלילה).`
      },

      // --- Topic 2: גבול סופי, סדר ואריתמטיקה (8 cards) ---
      {
        id: 'm1-8',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: 'הגדרת הגבול, שלילתה ויחידות הגבול',
        items: [
          { label: String.raw`הגדרה ($\lim_{n\to\infty} a_n = L$)`, eq: String.raw`\forall \varepsilon > 0\; \exists N \in \mathbb{N}\; \forall n > N:\; \lvert a_n - L \rvert < \varepsilon`, block: true },
          { label: String.raw`שלילה (עבור $L$ נתון)`, eq: String.raw`\exists \varepsilon > 0\; \forall N \in \mathbb{N}\; \exists n > N:\; \lvert a_n - L \rvert \ge \varepsilon`, block: true },
          { label: 'יחידות הגבול', eq: String.raw`a_n \to L_1 \;\land\; a_n \to L_2 \implies L_1 = L_2`, note: String.raw`נכון גם במובן הרחב (כולל $\pm\infty$)` }
        ],
        openReq: String.raw`הקפד על סדר הכמתים; בשלילה הופכים כל כמת והופכים $<$ ל-$\ge$.`,
        trap: String.raw`שינוי או השמטה של מספר סופי של איברים אינם משנים התכנסות או גבול.`,
        trigger: String.raw`שאלות "רשמו את הגדרת הגבול והוכיחו לפי ההגדרה".`
      },
      {
        id: 'm1-9',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: 'כל סדרה מתכנסת היא חסומה',
        items: [
          { label: 'ניסוח המשפט', eq: String.raw`\exists L \in \mathbb{R}:\; a_n \to L \implies \exists K \ge 0\; \forall n \in \mathbb{N}:\; \lvert a_n \rvert \le K`, note: String.raw`אם $(a_n)$ מתכנסת לגבול סופי, אז היא חסומה.` }
        ],
        trap: String.raw`רק כיוון אחד נכון! דוגמה נגדית להפוך: $a_n = (-1)^n$ חסומה אך אינה מתכנסת. סדרה השואפת ל-$\infty$ אינה מתכנסת ואינה חסומה.`,
        trigger: String.raw`הוכחה שסדרה לא מתכנסת (ע"י אי-חסימות), או שימוש בחסימות בתוך "אפס כפול חסומה".`
      },
      {
        id: 'm1-10',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: 'תכונות סדר של גבולות של סדרות',
        lead: String.raw`נניח ששתי הסדרות מתכנסות: $a_n \to a$ ו-$b_n \to b$ ($a,b \in \mathbb{R}$):`,
        items: [
          { label: 'מעבר מהגבול לזנב', eq: String.raw`a < b \implies \exists N \in \mathbb{N}\; \forall n > N:\; a_n < b_n` },
          { label: 'מעבר מהסדרה לגבול', eq: String.raw`(\forall n > N:\; a_n \le b_n) \implies a \le b` }
        ],
        openReq: String.raw`חובה לדעת ולציין מראש ששתי הסדרות מתכנסות.`,
        trap: String.raw`אי-שוויון חזק נהיה חלש בגבול: $a_n < b_n$ גורר רק $a \le b$ (דוגמה נגדית: $0 < \frac{1}{n}$ אך הגבולות $0 = 0$).`,
        trigger: String.raw`קישור בין אי-שוויון על איברים לגבול, וסתירות בסדרות רקורסיביות.`
      },
      {
        id: 'm1-11',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: String.raw`מסקנות סדר: קבוע $K$ וסימן הגבול $L \neq 0$`,
        lead: String.raw`נניח $a_n \to L \in \mathbb{R}$:`,
        items: [
          { label: 'חסם על איברים (החל ממקום מסוים)', eq: String.raw`(\forall n > N:\; a_n \le K) \implies L \le K`, note: String.raw`וכנ״ל עם $\ge$` },
          { label: 'חסם חזק על הגבול', eq: String.raw`L < K \implies \exists N\; \forall n > N:\; a_n < K`, note: String.raw`וכנ״ל עם $>$` },
          { label: 'שמירת סימן בזנב', eq: String.raw`L > 0 \implies \exists N\; \forall n > N:\; a_n > 0`, note: String.raw`אם $L < 0$ אז $a_n < 0$ בזנב; בפרט $L \neq 0 \implies a_n \neq 0$ בזנב` }
        ],
        trap: String.raw`אם $L = 0$, אי אפשר לדעת כלום על סימן איברי הסדרה (דוגמה: $\frac{(-1)^n}{n}$).`,
        trigger: String.raw`הצדקת חלוקה ב-$a_n$, הוצאת שורש, או פסילת מועמד שלילי לגבול בנסיגה.`
      },
      {
        id: 'm1-12',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: 'אריתמטיקה של גבולות סופיים',
        lead: String.raw`אם $a_n \to a$ ו-$b_n \to b$ ($a, b \in \mathbb{R}$):`,
        items: [
          { label: 'חיבור וחיסור', eq: String.raw`a_n \pm b_n \to a \pm b` },
          { label: 'כפל', eq: String.raw`a_n b_n \to ab` },
          { label: String.raw`מנה ($b \neq 0$)`, eq: String.raw`\frac{a_n}{b_n} \to \frac{a}{b}`, note: 'מוגדרת היטב החל ממקום מסוים' }
        ],
        openReq: String.raw`במנה חובה לציין $b \neq 0$. אסור להפעיל אריתמטיקה על סכום שמספר מחובריו תלוי ב-$n$!`,
        trap: String.raw`הכיוון ההפוך שקרי: $a_n + b_n$ יכולה להתכנס כש-$a_n, b_n$ מתבדרות (למשל $(-1)^n$ ו-$-(-1)^n$).`,
        trigger: String.raw`בידוד סדרה כמו $b_n = (a_n + b_n) - a_n$.`
      },
      {
        id: 'm1-13',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: String.raw`גבול של ערך מוחלט ($\lvert a_n \rvert \to \lvert L \rvert$ לעומת $L = 0$)`,
        items: [
          { label: 'גבול ערך מוחלט', eq: String.raw`a_n \to L \implies \lvert a_n \rvert \to \lvert L \rvert` },
          { label: 'אפיון שקול', eq: String.raw`a_n \to L \iff \lvert a_n - L \rvert \to 0` },
          { label: 'מקרה פרטי קריטי ($L = 0$)', eq: String.raw`a_n \to 0 \iff \lvert a_n \rvert \to 0`, block: true }
        ],
        trap: String.raw`עבור $L \neq 0$ הכיוון ההפוך שקרי! דוגמה נגדית: $a_n = (-1)^n$ מקיימת $\lvert a_n \rvert \equiv 1 \to 1$, אך $a_n$ מתבדרת.`,
        trigger: String.raw`מעבר מ-$(a_n - b_n)^2 \to 0$ דרך שורש ל-$\lvert a_n - b_n \rvert \to 0$ ומשם ל-$a_n - b_n \to 0$.`
      },
      {
        id: 'm1-14',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: 'כלל הסנדוויץ׳ ו"חסומה כפול שואפת לאפס"',
        items: [
          { label: 'כלל הסנדוויץ׳', eq: String.raw`a_n \le b_n \le c_n \;\land\; a_n \to L,\; c_n \to L \implies b_n \to L`, note: 'מספיק שיתקיים החל ממקום מסוים, וחובה שאותו גבול $L$ בשני הקצוות' },
          { label: 'חסומה כפול שואפת לאפס', eq: String.raw`a_n \to 0 \;\land\; (\lvert b_n \rvert \le K) \implies a_n b_n \to 0`, note: String.raw`מספיק ש-$b_n$ חסומה (לא חייבת להתכנס)` }
        ],
        trap: String.raw`בסנדוויץ׳, אם $a_n \to 0$ ו-$c_n \to 1$ (גבולות שונים), אין שום מסקנה על $b_n$.`,
        trigger: String.raw`סכום של $n$ מחוברים, $\sin(n)$ / $(-1)^n$, או $\sqrt[n]{3^n + 4^n}$.`
      },
      {
        id: 'm1-15',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: String.raw`סדרה הנדסית והגבול המיוחד הראשון ($\sqrt[n]{n}$ ו-$\sqrt[n]{a}$)`,
        items: [
          { label: String.raw`סדרה הנדסית ($a \neq 0$)`, eq: String.raw`\lvert q \rvert < 1 \implies aq^n \to 0 \qquad,\qquad q = 1 \implies aq^n \to a`, note: String.raw`מתבדרת עבור $q = -1$ או $\lvert q \rvert > 1$` },
          { label: 'הגבול המיוחד הראשון', eq: String.raw`\lim_{n\to\infty} \sqrt[n]{n} = 1` },
          { label: String.raw`שורש $n$-י של קבוע ($a > 0$)`, eq: String.raw`\lim_{n\to\infty} \sqrt[n]{a} = 1` }
        ],
        openReq: String.raw`לפני שימוש ב-$\sqrt[n]{a} \to 1$, ציין שהקבוע $a > 0$.`,
        trap: String.raw`גם עבור $0 < a < 1$ (כמו $a = 0.001$), הגבול של $\sqrt[n]{a}$ הוא $1$ ולא $0$.`,
        trigger: String.raw`שורש $n$-י של פולינום כמו $\sqrt[n]{6n^2 - 5n + 8}$.`
      },

      // --- Topic 3: אינסוף, חזקות, מבחנים ו-e (8 cards) ---
      {
        id: 'm1-16',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: 'גבול אינסופי והתכנסות במובן הרחב',
        items: [
          { label: String.raw`שאיפה ל-$\infty$`, eq: String.raw`\forall M \in \mathbb{R}\; \exists N \in \mathbb{N}\; \forall n > N:\; a_n > M` },
          { label: String.raw`שאיפה ל-$-\infty$`, eq: String.raw`\forall M \in \mathbb{R}\; \exists N \in \mathbb{N}\; \forall n > N:\; a_n < M` },
          { label: 'התכנסות במובן הרחב', note: String.raw`$a_n$ מתכנסת לגבול סופי, או שואפת ל-$\infty$, או שואפת ל-$-\infty$.` },
          { label: 'ערך מוחלט', eq: String.raw`a_n \to \pm\infty \implies \lvert a_n \rvert \to \infty` }
        ],
        openReq: String.raw`אומרים "שואפת לאינסוף" ולא "מתכנסת לאינסוף" — סדרה השואפת ל-$\infty$ היא מתבדרת.`,
        trap: String.raw`סדרה לא חסומה אינה בהכרח שואפת ל-$\pm\infty$! דוגמאות: $(-1)^n n$ או $1,0,2,0,3,0,\dots$.`,
        trigger: String.raw`שאלות "בדקו אם הגבול קיים במובן הרחב".`
      },
      {
        id: 'm1-17',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: String.raw`אריתמטיקה עם גבול אינסופי והופכי $\frac{1}{a_n}$`,
        items: [
          { label: 'חיבור', eq: String.raw`\infty + L = \infty \quad,\quad \infty + \infty = \infty`, note: String.raw`וכנ״ל עבור $-\infty$` },
          { label: 'כפל', eq: String.raw`(L > 0)\cdot \infty = \infty \quad,\quad (L < 0)\cdot \infty = -\infty`, note: String.raw`כולל $L = \pm\infty$` },
          { label: 'הופכי של אינסוף', eq: String.raw`a_n \to \pm\infty \implies \frac{1}{a_n} \to 0` },
          { label: 'הופכי של אפס', eq: String.raw`a_n \to 0 \;\land\; a_n > 0 \implies \frac{1}{a_n} \to \infty`, note: String.raw`החל ממקום מסוים (ועם $a_n < 0$ הגבול $-\infty$)` }
        ],
        openReq: String.raw`ב-$\frac{1}{a_n}$ כש-$a_n \to 0$, חובה להצדיק את סימן $a_n$ בזנב!`,
        trap: String.raw`צורות ללא כלל: $\infty - \infty$, $0 \cdot \infty$, $\frac{\infty}{\infty}$, $\frac{0}{0}$. דוגמה להופכי בלי סימן: $\frac{(-1)^n}{n} \to 0$.`,
        trigger: String.raw`מעבר בין $a_n \to 0$ ל-$\frac{1}{a_n} \to \infty$.`
      },
      {
        id: 'm1-18',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: String.raw`אריתמטיקת חזקות $a_n^{b_n}$ — מקרים סופיים`,
        lead: String.raw`נניח $a_n \to a \in \mathbb{R}$ ו-$b_n \to b \in \mathbb{R}$. אז $a_n^{b_n} \to a^b$ כאשר:`,
        items: [
          { label: 'מקרה 1 (בסיס חיובי)', eq: String.raw`a > 0 \;\land\; b \in \mathbb{R}` },
          { label: 'מקרה 2 (בסיס שואף ל-0, אי-שלילי בזנב)', eq: String.raw`a = 0 \;\land\; a_n \ge 0 \;\land\; b > 0`, note: String.raw`בהרצאה 3 נדרש $a_n > 0$ ובהרצאה 4 הורחב ל-$a_n \ge 0$` },
          { label: 'מקרים אלמנטריים', eq: String.raw`(a \neq 0,\; b \in \mathbb{Z}) \;\lor\; (a = 0,\; b \in \mathbb{N})` }
        ],
        trap: String.raw`$0^0$ היא צורת אי-ודאות! (דוגמאות: $0^{1/n} = 0$ לעומת $(1/n)^0 = 1$).`,
        trigger: String.raw`הוצאת שורש מגבול או חישוב $a_n^{b_n}$ עם גבולות סופיים.`
      },
      {
        id: 'm1-19',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: String.raw`אריתמטיקת חזקות $a_n^{b_n}$ — מקרים במובן הרחב`,
        lead: String.raw`נניח $a_n \to a$ ו-$b_n \to b$ במובן הרחב (הרצאה 4, משפט 10):`,
        items: [
          { label: String.raw`עבור $a = \infty$`, eq: String.raw`b > 0 \implies \infty \quad,\quad b < 0 \implies 0`, note: String.raw`כולל $b = \pm\infty$` },
          { label: String.raw`עבור $b = \infty$`, eq: String.raw`0 < a < 1 \implies 0 \quad,\quad a > 1 \implies \infty`, note: String.raw`כולל $a = \infty$` },
          { label: String.raw`עבור $b = -\infty$`, eq: String.raw`0 < a < 1 \implies \infty \quad,\quad a > 1 \implies 0`, note: String.raw`כולל $a = \infty$` },
          { label: String.raw`עבור $a = 0$`, eq: String.raw`(a_n \ge 0,\; b > 0) \implies 0 \quad,\quad (a_n > 0,\; b < 0) \implies \infty`, note: String.raw`כולל $b = \pm\infty$` }
        ],
        trap: String.raw`3 צורות אי-ודאות ללא כלל: $1^\infty$, $0^0$, $\infty^0$. ב-$1^\infty$ עוברים מיד לכלים של $e$!`,
        trigger: String.raw`הבחנה בין מקרים מיידיים כמו $\left(\frac{n+1}{2n}\right)^n \to 0$ לבין צורת $1^\infty$.`
      },
      {
        id: 'm1-20',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: 'כלל הפיצה (השוואה לגבולות אינסופיים)',
        items: [
          { label: String.raw`שאיפה ל-$\infty$`, eq: String.raw`b_n \ge a_n \;\land\; a_n \to \infty \implies b_n \to \infty` },
          { label: String.raw`שאיפה ל-$-\infty$`, eq: String.raw`b_n \le a_n \;\land\; a_n \to -\infty \implies b_n \to -\infty` }
        ],
        openReq: String.raw`מספיק שהאי-שוויון יתקיים החל ממקום מסוים (וצד אחד בלבד, לא שניים כמו בסנדוויץ׳).`,
        trigger: String.raw`הוכחה מהירה שסדרה שואפת ל-$\pm\infty$, כמו $n + \sin n \ge n - 1 \to \infty$.`
      },
      {
        id: 'm1-21',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: 'מבחן השורש לסדרות',
        lead: String.raw`תהי $(a_n)$ אי-שלילית ($a_n \ge 0$), ונניח $q = \lim_{n\to\infty} \sqrt[n]{a_n}$ קיים במובן הרחב:`,
        items: [
          { label: 'שאיפה לאפס', eq: String.raw`q < 1 \implies a_n \to 0` },
          { label: 'שאיפה לאינסוף', eq: String.raw`q > 1 \implies a_n \to \infty`, note: String.raw`כולל $q = \infty$` }
        ],
        openReq: String.raw`חובה לציין במפורש $a_n \ge 0$ לפני הפעלת המבחן.`,
        trap: String.raw`עבור $q = 1$ או כשהגבול לא קיים — המבחן נכשל! (דוגמאות: $a_n = n \to \infty$ ו-$b_n = \frac{1}{n} \to 0$).`,
        trigger: String.raw`סדרה אי-שלילית בחזקת $n$, כמו $\frac{5^n}{n}$.`
      },
      {
        id: 'm1-22',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: 'מבחן המנה לסדרות',
        lead: String.raw`תהי $(a_n)$ חיובית ממש ($a_n > 0$), ונניח $q = \lim_{n\to\infty} \frac{a_{n+1}}{a_n}$ קיים במובן הרחב:`,
        items: [
          { label: 'שאיפה לאפס', eq: String.raw`q < 1 \implies a_n \to 0` },
          { label: 'שאיפה לאינסוף', eq: String.raw`q > 1 \implies a_n \to \infty`, note: String.raw`כולל $q = \infty$` }
        ],
        openReq: String.raw`חובה לציין במפורש $a_n > 0$ ממש (למניעת חלוקה באפס).`,
        trap: String.raw`עבור $q = 1$ המבחן נכשל. התכנסות $a_n$ אינה גוררת קיום $\lim \lvert \frac{a_{n+1}}{a_n} \rvert$.`,
        trigger: String.raw`סדרות עם עצרות ($n!$), מכפלות משתנות או $n^n$.`
      },
      {
        id: 'm1-23',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: String.raw`מספר אוילר $e$, חסם הסדרה וההכללה`,
        items: [
          { label: 'הגדרה', eq: String.raw`e = \lim_{n\to\infty} \left(1 + \frac{1}{n}\right)^n`, note: 'הסדרה עולה וחסומה מלעיל ולכן מתכנסת' },
          { label: 'חסם שימושי', eq: String.raw`2 \le \left(1 + \frac{1}{n}\right)^n \le 3`, note: String.raw`לכל $n \in \mathbb{N}$, ובפרט $2 \le e \le 3$` },
          { label: 'הכללה', eq: String.raw`a_n \to \pm\infty \implies \lim_{n\to\infty} \left(1 + \frac{1}{a_n}\right)^{a_n} = e`, block: true }
        ],
        openReq: String.raw`לפני הפעלת ההכללה חובה להוכיח ולציין ש-$a_n \to \infty$ או $a_n \to -\infty$.`,
        trigger: String.raw`כל גבול בצורת $1^\infty$, והחסם $\left(1+\frac{1}{n}\right)^n \ge 2$ בתרגילי חסמים.`
      },

      // --- Topic 4: מונוטוניות וקנטור (4 cards) ---
      {
        id: 'm1-24',
        topic: 'מונוטוניות וקנטור',
        title: 'הגדרות סדרה מונוטונית',
        lead: String.raw`תהי $(a_n)$ סדרה (לכל $n$):`,
        items: [
          { label: 'מונוטונית עולה (לא יורדת)', eq: String.raw`a_{n+1} \ge a_n` },
          { label: 'מונוטונית יורדת (לא עולה)', eq: String.raw`a_{n+1} \le a_n` },
          { label: 'עולה ממש / יורדת ממש', eq: String.raw`a_{n+1} > a_n \quad/\quad a_{n+1} < a_n` }
        ],
        openReq: String.raw`בודקים ע"י הפרש $a_{n+1}-a_n \ge 0$, מנה $\frac{a_{n+1}}{a_n} \ge 1$ (רק אחרי $a_n > 0$), או אינדוקציה (בסיס, הנחה, צעד).`,
        trigger: String.raw`סדרות רקורסיביות וסכומים חלקיים של איברים אי-שליליים.`
      },
      {
        id: 'm1-25',
        topic: 'מונוטוניות וקנטור',
        title: 'משפט ההתכנסות המונוטונית',
        items: [
          { label: 'עולה וחסומה מלעיל', eq: String.raw`\lim_{n\to\infty} a_n = \sup \{a_n \mid n \in \mathbb{N}\}` },
          { label: 'יורדת וחסומה מלרע', eq: String.raw`\lim_{n\to\infty} a_n = \inf \{a_n \mid n \in \mathbb{N}\}` },
          { label: 'מסקנה (במובן הרחב)', note: String.raw`כל סדרה מונוטונית מתכנסת במובן הרחב: עולה לא חסומה $\implies \infty$, יורדת לא חסומה $\implies -\infty$.` }
        ],
        openReq: String.raw`אסור לסמן $\lim a_n = L$ לפני הוכחת מונוטוניות וחסימות! לניחוש הערכים המועמדים לגבול נסח: "אם $a_n \to L \in \mathbb{R}$, אז...".`,
        trigger: String.raw`סדרות רקורסיביות וסכומים חלקיים חיוביים שאין להם נוסחה סגורה.`
      },
      {
        id: 'm1-26',
        topic: 'מונוטוניות וקנטור',
        title: 'הלמה של קנטור — ניסוח קטעים סגורים',
        lead: String.raw`תהי $(I_n)_{n=1}^\infty$ סדרה של קטעים סגורים וחסומים $I_n = [a_n, b_n]$ עם $I_{n+1} \subseteq I_n$:`,
        items: [
          { label: 'חיתוך לא ריק', eq: String.raw`\bigcap_{n=1}^\infty I_n \neq \emptyset` },
          { label: 'יחידות', eq: String.raw`\lim_{n\to\infty} \lvert I_n \rvert = 0 \implies \exists!\, c \in \bigcap_{n=1}^\infty I_n`, note: String.raw`אם האורכים $b_n - a_n \to 0$, החיתוך מכיל נקודה אחת בדיוק.` }
        ],
        openReq: String.raw`חובה לציין שהקטעים סגורים, חסומים ומקוננים ($I_{n+1} \subseteq I_n$).`,
        trap: String.raw`דוגמאות נגדיות כשהתנאים מופרים: $(0, \frac{1}{n})$ לא סגורים, $[n, \infty)$ לא חסומים — בשניהם החיתוך ריק!`,
        trigger: String.raw`בניית נקודה משותפת (בסיס ההוכחה של בולצאנו-ויירשטראס).`
      },
      {
        id: 'm1-27',
        topic: 'מונוטוניות וקנטור',
        title: 'הלמה של קנטור — ניסוח הסדרות',
        lead: String.raw`נניח שלכל $n$ מתקיים $a_n \le b_n$, הסדרה $(a_n)$ עולה ו-$(b_n)$ יורדת:`,
        items: [
          { label: 'התכנסות', note: String.raw`שתי הסדרות מתכנסות ומתקיים $\lim_{n\to\infty} a_n \le \lim_{n\to\infty} b_n$.` },
          { label: 'שוויון גבולות', eq: String.raw`\lim_{n\to\infty}(b_n - a_n) = 0 \implies \lim_{n\to\infty} a_n = \lim_{n\to\infty} b_n`, block: true }
        ],
        openReq: String.raw`החסימות נובעת אוטומטית מ-$a_1 \le a_n \le b_n \le b_1$.`,
        trigger: String.raw`זוג סדרות מצומדות (עולה ויורדת) שאחת חוסמת את השנייה.`
      },

      // --- Topic 5: תתי-סדרות ובולצאנו-ויירשטראס (6 cards) ---
      {
        id: 'm1-28',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        title: 'הגדרת תת-סדרה ותת-סדרה של סדרה מתכנסת',
        items: [
          { label: 'הגדרת תת-סדרה', eq: String.raw`(a_{n_k})_{k=1}^\infty \quad,\quad 1 \le n_1 < n_2 < \dots`, note: String.raw`אינדקסים טבעיים עולים ממש (ובפרט $n_k \ge k$)` },
          { label: 'משפט', eq: String.raw`a_n \to L \implies \forall (a_{n_k}):\; a_{n_k} \to L`, note: String.raw`נכון גם במובן הרחב (כולל $\pm\infty$)` }
        ],
        openReq: String.raw`להפרכת התכנסות, הצג שתי תתי-סדרות מפורשות המתכנסות לגבולות שונים במובן הרחב.`,
        trigger: String.raw`סדרות עם $\sin(\frac{n\pi}{2})$ או $(-1)^n$, או סנכרון אינדקסים של $a_n + b_n$ כש-$a_n$ מתכנסת.`
      },
      {
        id: 'm1-29',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        title: 'גבול חלקי ואפיון הסביבות',
        items: [
          { label: 'הגדרת גבול חלקי', eq: String.raw`\exists (a_{n_k}):\; \lim_{k\to\infty} a_{n_k} = L`, note: String.raw`במובן הרחב: $L \in \mathbb{R} \cup \{\pm\infty\}$` },
          { label: String.raw`אפיון הסביבות ($L \in \mathbb{R}$)`, eq: String.raw`\forall \varepsilon > 0:\; \lvert \{n \in \mathbb{N} : a_n \in (L-\varepsilon, L+\varepsilon)\} \rvert = \infty`, note: String.raw`בכל $\varepsilon$-סביבה של $L$ יש אינסוף אינדקסים $n$` }
        ],
        trap: String.raw`מדובר באינסוף אינדקסים $n$, לא בהכרח אינסוף ערכים שונים (לסדרה קבועה $1,1,1,\dots$ יש ערך אחד אך אינסוף $n$-ים).`,
        trigger: String.raw`הוכחה ש-$L$ הוא גבול חלקי בלי לבנות נוסחה לתת-סדרה (למשל ברציונלים).`
      },
      {
        id: 'm1-30',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        title: 'משפט הפירוק למספר סופי של תתי-סדרות מתכנסות',
        items: [
          { label: 'ניסוח המשפט', note: String.raw`אם $(a_n)$ מתפרקת ל-$m$ תתי-סדרות מתכנסות (המכסות את כל איברי הסדרה) שגבולותיהן $L_1, \dots, L_m$, אז קבוצת הגבולות החלקיים היא בדיוק:` },
          { eq: String.raw`\mathcal{L} = \{L_1, L_2, \dots, L_m\}`, block: true }
        ],
        openReq: String.raw`חובה לציין שהפירוק הוא למספר סופי של תתי-סדרות ומכסה את כל איברי הסדרה.`,
        trap: String.raw`בפירוק לאינסוף תתי-סדרות עלולים להיווצר גבולות חלקיים חדשים!`,
        trigger: String.raw`מציאת כל הגבולות החלקיים (וגם $\limsup/\liminf$) של סדרות מפוצלות (זוגי/אי-זוגי, מודולו $k$).`
      },
      {
        id: 'm1-31',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        title: 'תת-סדרה של סדרה לא חסומה',
        items: [
          { label: 'לא חסומה מלעיל', eq: String.raw`\exists (a_{n_k}):\; a_{n_k} \to \infty` },
          { label: 'לא חסומה מלרע', eq: String.raw`\exists (a_{n_k}):\; a_{n_k} \to -\infty` }
        ],
        trap: String.raw`רק קיימת תת-סדרה כזו — הסדרה עצמה לא חייבת לשאוף ל-$\pm\infty$.`,
        trigger: String.raw`טענות על סדרה לא חסומה כמו "ל-$\frac{1}{1+a_n^2}$ יש תת-סדרה השואפת ל-0".`
      },
      {
        id: 'm1-32',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        title: 'משפט בולצאנו-ויירשטראס (BW) ומסקנותיו',
        items: [
          { label: 'משפט BW', note: 'לכל סדרה חסומה יש תת-סדרה מתכנסת (לגבול סופי).' },
          { label: 'מסקנה 1', note: String.raw`לכל סדרה חסומה יש גבול חלקי סופי ($\mathcal{L} \neq \emptyset$).` },
          { label: 'מסקנה 2', note: 'לכל סדרה (גם לא חסומה) יש תת-סדרה המתכנסת במובן הרחב.' }
        ],
        openReq: String.raw`עבור תת-סדרה מתכנסת לגבול סופי, חובה להוכיח ולציין שהסדרה חסומה!`,
        trap: String.raw`אם $m \le a_n \le M$, כל הגבולות החלקיים נמצאים ב-$[m, M]$ (כולל הקצוות).`,
        trigger: String.raw`שאלות תיאורטיות על סדרה חסומה שצריך לחלץ ממנה תת-סדרה מתכנסת.`
      },
      {
        id: 'm1-33',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        title: 'אפיון התכנסות דרך גבול חלקי יחיד',
        items: [
          { label: 'סדרה חסומה', note: 'מתכנסת (לגבול סופי) אם ורק אם יש לה גבול חלקי סופי יחיד.' },
          { label: 'סדרה כלשהי', note: 'מתכנסת במובן הרחב אם ורק אם יש לה גבול חלקי יחיד במובן הרחב.' }
        ],
        openReq: String.raw`בסעיף הראשון חובה להוכיח תחילה שהסדרה חסומה!`,
        trap: String.raw`בלי חסימות הטענה שקרית! דוגמה נגדית: $a_{2k} = 2k$, $a_{2k-1} = 0$ (גבול חלקי סופי יחיד $0$, אך מתבדרת כי גם $\infty$ גבול חלקי).`,
        trigger: String.raw`הוכחת התכנסות של סדרה חסומה ע"י הוכחה שכל תת-סדרה מתכנסת שואפת לאותו $L$.`
      },

      // --- Topic 6: limsup/liminf ותנאי קושי (3 cards: 34-36) ---
      {
        id: 'm1-34',
        topic: 'limsup/liminf ותנאי קושי',
        title: String.raw`הגדרת $\limsup$ ו-$\liminf$ (חסומה ולא חסומה)`,
        items: [
          { label: 'לסדרה חסומה', eq: String.raw`\limsup_{n\to\infty} a_n = \sup \mathcal{L} \quad,\quad \liminf_{n\to\infty} a_n = \inf \mathcal{L}`, note: 'שניהם בעצמם גבולות חלקיים (הגדול והקטן ביותר)' },
          { label: 'לא חסומה מלעיל', eq: String.raw`\limsup_{n\to\infty} a_n = \infty`, note: String.raw`ואם $a_n \to \infty$ אז גם $\liminf a_n = \infty$ (אחרת הגבול החלקי הקטן ביותר)` },
          { label: 'לא חסומה מלרע', eq: String.raw`\liminf_{n\to\infty} a_n = -\infty`, note: String.raw`ואם $a_n \to -\infty$ אז גם $\limsup a_n = -\infty$ (אחרת הגבול החלקי הגדול ביותר)` }
        ],
        openReq: String.raw`קיימים תמיד לכל סדרה במובן הרחב (בלי להניח התכנסות), ותמיד $\liminf a_n \le \limsup a_n$.`,
        trigger: String.raw`סדרות שלא ידוע מראש אם הן מתכנסות.`
      },
      {
        id: 'm1-35',
        topic: 'limsup/liminf ותנאי קושי',
        title: String.raw`משפט השקילות ותכונות של $\limsup / \liminf$`,
        items: [
          { label: 'שקילות התכנסות במובן הרחב', eq: String.raw`\limsup a_n = \liminf a_n = L \iff \lim a_n = L`, note: String.raw`עבור $L \in \mathbb{R} \cup \{\pm\infty\}$` },
          { label: 'שמירת חסמים', eq: String.raw`m \le a_n \le M \implies m \le \liminf a_n \le \limsup a_n \le M` },
          { label: 'מינוס (לסדרה חסומה)', eq: String.raw`\limsup(-a_n) = -\liminf a_n` },
          { label: 'חיבור (לסדרות חסומות)', eq: String.raw`\liminf a_n + \liminf b_n \le \liminf(a_n+b_n) \le \limsup(a_n+b_n) \le \limsup a_n + \limsup b_n`, block: true }
        ],
        trap: String.raw`אין שוויון בחיבור או בכפל (דוגמה: $(-1)^n$ ו-$-(-1)^n$). בנוסף, $\limsup a_n < \limsup b_n$ לא גורר $a_n < b_n$ בזנב.`,
        trigger: String.raw`שאלות אמריקאיות על $\limsup/\liminf$, וכן $\limsup \lvert a_n - b_n \rvert = 0 \implies a_n - b_n \to 0$.`
      },
      {
        id: 'm1-36',
        topic: 'limsup/liminf ותנאי קושי',
        title: 'תנאי קושי, משפט קושי והאזהרה הקריטית',
        items: [
          { label: 'תנאי קושי', eq: String.raw`\forall \varepsilon > 0\; \exists N \in \mathbb{N}\; \forall m, n > N:\; \lvert a_m - a_n \rvert < \varepsilon`, block: true },
          { label: 'משפט קושי', note: 'סדרה ממשית מתכנסת (לגבול סופי) אם ורק אם היא מקיימת את תנאי קושי.' }
        ],
        openReq: String.raw`חובה לציין $\forall m, n > N$ (אחיד לשני האינדקסים). להפרכת קושי: הראה למשל $\lvert s_{2n} - s_n \rvert \ge \frac{1}{2}$.`,
        trap: String.raw`התנאי $a_{n+1} - a_n \to 0$ (ואפילו $a_{n+p}-a_n \to 0$ לכל $p$ קבוע) אינו מספיק! דוגמאות נגדיות: $\sqrt{n}$, הסדרה ההרמונית $\sum \frac{1}{k}$, והסדרה המקפצת.`,
        trigger: String.raw`סכומים חלקיים או תנאי כיווץ $\lvert a_{n+1}-a_n \rvert \le q^n$ בלי לדעת את הגבול.`
      }
    ];

    const MODE2_CARDS = [
      {
        id: 'm2-1',
        topic: 'limsup/liminf ותנאי קושי',
        goalTitle: 'להוכיח שסדרה מתכנסת לגבול סופי — בלי לדעת מה ערך הגבול',
        goalHint: 'נסה לשלוף מהזיכרון את כל 5 הכלים שמבטיחים קיום גבול סופי.',
        tools: [
          {
            name: 'משפט ההתכנסות המונוטונית',
            formula: String.raw`עולה וחסומה מלעיל (או יורדת וחסומה מלרע)`,
            when: 'מצוין לסדרות רקורסיביות ולסכומים חלקיים אי-שליליים.'
          },
          {
            name: 'משפט קושי',
            formula: String.raw`$\forall \varepsilon > 0\; \exists N\; \forall m,n > N:\; \lvert a_m - a_n \rvert < \varepsilon$`,
            when: String.raw`כשרואים חסם על הפרש $\lvert a_m - a_n \rvert$ או סכום טלסקופי עם סדרה הנדסית (כולל איברים מתחלפי סימן).`
          },
          {
            name: 'חסומה + גבול חלקי יחיד',
            formula: String.raw`$(a_n)$ חסומה וכל תת-סדרה מתכנסת שואפת לאותו $L$`,
            when: 'כשקל להראות התכנסות של תתי-סדרות או לפסול גבולות חלקיים אחרים.'
          },
          {
            name: String.raw`שוויון $\limsup = \liminf \in \mathbb{R}$`,
            formula: String.raw`$\liminf a_n = \limsup a_n \in \mathbb{R}$`,
            when: String.raw`כשיש אי-שוויונות שמכריחים $\limsup a_n \le \liminf a_n$.`
          },
          {
            name: 'הלמה של קנטור (ניסוח הסדרות)',
            formula: String.raw`$a_n \le b_n$, $(a_n)$ עולה ו-$(b_n)$ יורדת`,
            when: 'כשיש זוג סדרות מצומדות.'
          }
        ],
        pitfall: String.raw`אסור להניח שהסדרה מתכנסת לגבול $L$ ולהציב בנוסחת נסיגה כדי להוכיח שהיא מתכנסת!`
      },
      {
        id: 'm2-2',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        goalTitle: String.raw`להוכיח ש-$\lim_{n\to\infty} a_n = 0$ (בלי לעבוד עם $\varepsilon$ ו-$N$)`,
        goalHint: 'נסה לשלוף את כל 6 הכלים הישירים להוכחת שאיפה לאפס.',
        tools: [
          {
            name: 'כלל הסנדוויץ׳',
            formula: String.raw`$0 \le \lvert a_n \rvert \le c_n \to 0$`,
            when: 'הכלי הכי גמיש — במיוחד לסכומים וביטויים מסובכים.'
          },
          {
            name: 'שקילות הערך המוחלט באפס',
            formula: String.raw`$\lvert a_n \rvert \to 0 \iff a_n \to 0$`,
            when: String.raw`כשיש סימנים מתחלפים או אחרי הוצאת שורש מ-$a_n^2 \to 0$.`
          },
          {
            name: 'אפס כפול חסומה',
            formula: String.raw`$b_n \to 0$ ו-$c_n$ חסומה $\implies b_n c_n \to 0$`,
            when: String.raw`כשמופיעים $\sin(n)$, $\cos(n)$ או $(-1)^n$ כפול ביטוי ששואף ל-0.`
          },
          {
            name: String.raw`מבחן השורש או מבחן המנה ($q < 1$)`,
            formula: String.raw`$\sqrt[n]{a_n} \to q < 1$ ($a_n \ge 0$) או $\frac{a_{n+1}}{a_n} \to q < 1$ ($a_n > 0$)`,
            when: String.raw`כשיש חזקות $n$-יות, עצרת $n!$, או $n^n$.`
          },
          {
            name: 'הופכי של גבול אינסופי',
            formula: String.raw`$b_n \to \pm\infty \implies \frac{1}{b_n} \to 0$`,
            when: 'כשקל להראות שהמכנה שואף לאינסוף (למשל ע"י פיצה).'
          },
          {
            name: String.raw`סדרה הנדסית ($\lvert q \rvert < 1$)`,
            formula: String.raw`$\lvert q \rvert < 1 \implies aq^n \to 0$`,
            when: 'בסיס לחסימות ולהשוואות מהירות.'
          }
        ],
        pitfall: String.raw`ב-$a_n^2 \to 0 \implies a_n \to 0$, אל תכתוב רק "חשבון גבולות" — נמק דרך $\lvert a_n \rvert \to 0 \iff a_n \to 0$ (או ישירות עם $\varepsilon' = \varepsilon^2$).`
      },
      {
        id: 'm2-3',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        goalTitle: 'להוכיח שגבול של סדרה אינו קיים (במובן הרחב)',
        goalHint: 'נסה לשלוף את כל 5 הכלים להפרכת קיום גבול.',
        tools: [
          {
            name: 'שתי תתי-סדרות לגבולות שונים',
            formula: String.raw`$a_{n_k} \to L_1 \neq L_2 \leftarrow a_{m_k}$ (במובן הרחב)`,
            when: String.raw`הכלי המרכזי בסדרות עם $\sin(\frac{n\pi}{2})$, $(-1)^n$, או פיצול לזוגי/אי-זוגי.`
          },
          {
            name: 'שלילת תנאי קושי (להתבדרות מגבול סופי)',
            formula: String.raw`$\exists \varepsilon > 0\; \forall N\; \exists m,n > N:\; \lvert a_m - a_n \rvert \ge \varepsilon$`,
            when: String.raw`קלאסי לסדרה ההרמונית ($s_{2n}-s_n \ge \frac{1}{2}$) או סדרות מקפצות.`
          },
          {
            name: String.raw`לא חסומה + אינה שואפת ל-$\pm\infty$`,
            formula: String.raw`למשל תת-סדרה ל-$\infty$ ותת-סדרה חסומה או ל-$-\infty$`,
            when: String.raw`מראה שאין התכנסות סופית (כי לא חסומה) ואין שאיפה ל-$\pm\infty$.`
          },
          {
            name: 'רדוקציה באריתמטיקה לסדרה מתבדרת מוכרת',
            formula: String.raw`מניחים בשלילה ש-$a_n$ מתכנסת ומבודדים את $(-1)^n$`,
            when: 'קצר במיוחד כשאסור או לא נוח להשתמש בתתי-סדרות.'
          },
          {
            name: String.raw`$\liminf a_n < \limsup a_n$`,
            formula: 'אי-שוויון חזק בין הגבול התחתון לעליון',
            when: 'הוכחה מיידית לאי-קיום גבול במובן הרחב.'
          }
        ],
        pitfall: String.raw`להוכיח שסדרה "לא חסומה" פוסל רק גבול סופי — לא גבול במובן הרחב! חובה לשלול גם $\pm\infty$.`
      },
      {
        id: 'm2-4',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        goalTitle: String.raw`להוכיח ש-$\lim_{n\to\infty} a_n = \infty$ (או $-\infty$)`,
        goalHint: 'נסה לשלוף את כל 5 הכלים לשאיפה לאינסוף.',
        tools: [
          {
            name: 'כלל הפיצה',
            formula: String.raw`$a_n \ge b_n \to \infty$ (או $a_n \le b_n \to -\infty$)`,
            when: String.raw`הכי נקי: חוסמים מלמטה בסדרה פשוטה כמו $c \cdot n$.`
          },
          {
            name: 'מונוטונית ולא חסומה',
            formula: String.raw`עולה ולא חסומה מלעיל $\implies \infty$ (יורדת ולא חסומה מלרע $\implies -\infty$)`,
            when: String.raw`קלאסי בסדרות רקורסיביות אחרי שמפריכים בשלילה גבול סופי $L$.`
          },
          {
            name: String.raw`מבחן השורש או המנה ($q > 1$)`,
            formula: String.raw`$q > 1$ (כולל $q = \infty$) עם $a_n \ge 0$ / $a_n > 0$`,
            when: String.raw`מכריע מיד מרוצים בין $n!$, $a^n$, $n^k$.`
          },
          {
            name: 'הופכי של סדרה השואפת ל-0 בעלת סימן קבוע',
            formula: String.raw`$b_n \to 0$ ו-$b_n > 0$ בזנב $\implies \frac{1}{b_n} \to \infty$`,
            when: String.raw`כשיש ביטוי חיובי במכנה ששואף ל-0 (כמו $\frac{\lvert \sin n \rvert}{n} \to 0$).`
          },
          {
            name: 'אריתמטיקה של אינסוף וחזקות במובן הרחב',
            formula: String.raw`למשל $\infty + L = \infty$, $a > 1$ בחזקת $\infty$`,
            when: String.raw`לבדוק שאין צורת אי-ודאות ($\infty - \infty$, $0 \cdot \infty$, $1^\infty$).`
          }
        ],
        pitfall: String.raw`בהופכי של $0$, שכחת הצדקת הסימן ($b_n > 0$ החל ממקום מסוים) מורידה נקודות בחלק הפתוח!`
      },
      {
        id: 'm2-5',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        goalTitle: String.raw`להוכיח שמתקיים חסם על זנב הסדרה (כמו $a_n > 0$ או $a_n < K$ החל ממקום מסוים)`,
        goalHint: 'נסה לשלוף את כל 4 הכלים שמעבירים מידע מהגבול אל זנב הסדרה.',
        tools: [
          {
            name: String.raw`תכונות סדר של גבולות ($L \neq 0$)`,
            formula: String.raw`$a_n \to L > 0 \implies \exists N\; \forall n > N:\; a_n > 0$`,
            when: 'הדרך המהירה להצדיק חלוקה או הוצאת שורש/חזקה.'
          },
          {
            name: String.raw`תכונות סדר עם קבוע $K$`,
            formula: String.raw`$a_n \to L < K \implies \exists N\; \forall n > N:\; a_n < K$`,
            when: 'מעבר מאי-שוויון חזק על הגבול לאי-שוויון על זנב הסדרה.'
          },
          {
            name: String.raw`הגדרת הגבול עם $\varepsilon_0$ נוח ("סיבוב חימום")`,
            formula: String.raw`למשל $a_n \to 2$ עם $\varepsilon_0 = 1 \implies 1 < a_n < 3$ בזנב`,
            when: 'חובה בהוכחות "לפי הגדרת הגבול" כשצריך לחסום מכנה או גורם עזר.'
          },
          {
            name: String.raw`מעבר מגבול $a < b$ לזנב`,
            formula: String.raw`$a_n \to a,\; b_n \to b,\; a < b \implies a_n < b_n$ בזנב`,
            when: 'השוואה בין שתי סדרות מתכנסות.'
          }
        ],
        pitfall: String.raw`אם $L = K$ (למשל $a_n \to 0$), אי אפשר להסיק שום אי-שוויון על זנב הסדרה רק מהגבול!`
      },
      {
        id: 'm2-6',
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        goalTitle: String.raw`לחשב גבול עם חזקה מהצורה $a_n^{b_n}$ (במיוחד צורת $1^\infty$)`,
        goalHint: 'נסה לשלוף את כל 4 הכלים לטיפול בחזקות.',
        tools: [
          {
            name: String.raw`הכללת המספר $e$`,
            formula: String.raw`$\lim \left(1 + \frac{1}{c_n}\right)^{c_n} = e$ כש-$c_n \to \pm\infty$`,
            when: String.raw`לצורת $1^\infty$: משכתבים $a_n = 1 + \frac{1}{c_n}$, מוודאים $c_n \to \pm\infty$, ומעלים בחזקת $\frac{b_n}{c_n}$.`
          },
          {
            name: 'אריתמטיקת חזקות (סופי או מורחב)',
            formula: String.raw`$a > 0$ או מקרי $\pm\infty$ שאין בהם אי-ודאות`,
            when: String.raw`כשהגבול אינו $1^\infty$, $0^0$ או $\infty^0$ — חוסך המון עבודה!`
          },
          {
            name: String.raw`כלל הסנדוויץ׳ + $\sqrt[n]{n} \to 1$ ו-$\sqrt[n]{a} \to 1$`,
            formula: String.raw`לצורת $\infty^0$ כמו $\sqrt[n]{6n^2-5n+8}$ או $\sqrt[n]{3^n+4^n}$`,
            when: 'מוציאים את הגורם הדומיננטי החוצה מהשורש ה-$n$-י.'
          },
          {
            name: 'מבחן השורש',
            formula: String.raw`כשיש חזקה $n$-ית (או $n^2$) ורוצים לבדוק שאיפה ל-0 או $\infty$`,
            when: 'השורש ה-$n$-י מבטל את המעריך $n$.'
          }
        ],
        pitfall: String.raw`לעולם אל תסיק ש-$1^\infty = 1$! ובשימוש בהכללת $e$, חובה לנמק במפורש שהביטוי במכנה שואף ל-$\pm\infty$.`
      },
      {
        id: 'm2-7',
        topic: 'גבול סופי, סדר ואריתמטיקה',
        goalTitle: String.raw`לחשב או לבחון גבול של סכום עם $n$ מחוברים (שכל מחובר תלוי ב-$n$)`,
        goalHint: 'נסה לשלוף את כל 4 הכלים לסכומים שמספר מחובריהם שואף לאינסוף.',
        tools: [
          {
            name: 'כלל הסנדוויץ׳ (מחובר קטן ביותר וגדול ביותר)',
            formula: String.raw`$n \cdot \min_k c_{n,k} \le \sum_{k=1}^n c_{n,k} \le n \cdot \max_k c_{n,k}$`,
            when: String.raw`הכלי מספר 1 בשאלה הפתוחה של בוחן 104012! (כמו $\sum \frac{3n+\cos(kn)}{2n^2+k}$).`
          },
          {
            name: 'מונוטוניות + חסימות (לסכומים חלקיים חיוביים)',
            formula: String.raw`$S_{n+1} - S_n = a_{n+1} \ge 0$ + חסימה ע"י טור הנדסי/טלסקופי`,
            when: String.raw`כששואלים רק אם הסכום מתכנס (כמו $\sum \frac{1}{k!}$).`
          },
          {
            name: 'תנאי קושי לסכומים חלקיים',
            formula: String.raw`הערכת $\lvert S_m - S_n \rvert = \bigl\lvert \sum_{k=n+1}^m a_k \bigr\rvert$`,
            when: String.raw`מעולה להפרכת התכנסות ($S_{2n}-S_n$) או לסכומים עם סימנים מתחלפים.`
          },
          {
            name: 'זיהוי סכום טלסקופי או הנדסי',
            formula: String.raw`פירוק לשברים חלקיים $\frac{1}{k(k+1)} = \frac{1}{k} - \frac{1}{k+1}$`,
            when: 'הופך את הסכום לנוסחה סגורה ואז אריתמטיקה רגילה.'
          }
        ],
        pitfall: String.raw`<strong>אסור בתכלית האיסור</strong> להפעיל אריתמטיקה של גבולות (סכום גבולות = גבול הסכום) על סכום שמספר מחובריו שואף ל-$\infty$!`
      },
      {
        id: 'm2-8',
        topic: 'מונוטוניות וקנטור',
        goalTitle: String.raw`לחקור התכנסות/התבדרות של סדרה המוגדרת בנסיגה $a_{n+1} = f(a_n)$`,
        goalHint: 'נסה לשלוף את 4 השלבים והכלים הקבועים לסדרות רקורסיביות.',
        tools: [
          {
            name: 'מציאת "הערכים המועמדים לגבול" (ניחוש חסם בטיוטה)',
            formula: String.raw`פתרון המשוואה $L = f(L)$ בטיוטה`,
            when: String.raw`נותן את המספרים שסביבם מחלקים את $a_1$ ואת החסם להוכיח באינדוקציה.`
          },
          {
            name: 'מונוטוניות + חסימות באינדוקציה (בסיס, הנחה, צעד)',
            formula: String.raw`הוכחת $a_{n+1} - a_n$ בעל סימן קבוע + חסימה`,
            when: String.raw`הדרך החוקית להוכיח שהגבול $L$ קיים, ורק אז להשאיף $n \to \infty$ בנסיגה.`
          },
          {
            name: 'הוכחת התבדרות בשלילה + תכונת סדר',
            formula: String.raw`מניחים בשלילה $a_n \to L \in \mathbb{R}$, מקבלים מועמדים ל-$L$, וסותרים דרך $L \ge a_1$ (או $L \ge a_2$)`,
            when: String.raw`הכלי הקלאסי להוכיח שבתחום פרמטרים מסוים הסדרה מתבדרת ל-$\infty$!`
          },
          {
            name: 'הערת תנאי ("אם... אז...")',
            formula: String.raw`"אם $a_n \to L \in \mathbb{R}$, אז $L = f(L)$"`,
            when: 'ניסוח חוקי לוגית שמאפשר לרשום את המשוואה מראש בלי להניח התכנסות.'
          }
        ],
        pitfall: String.raw`תמיד בדוק את האיבר השני $a_2$! לפעמים $a_1$ נמצא בתחום אחד (כמו $b < 1$), אבל $a_2$ כבר "קופץ" מעל החסם ומייצר סתירה זהה.`
      },
      {
        id: 'm2-9',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        goalTitle: String.raw`למצוא ולהוכיח במדויק $\sup A$ או $\inf A$ של קבוצה (והאם מתקבל)`,
        goalHint: 'נסה לשלוף את כל 4 הכלים להוכחות סופרימום ואינפימום.',
        tools: [
          {
            name: 'מציאת מקסימום / מינימום',
            formula: String.raw`$M \in A$ ו-$M$ חסם מלעיל $\implies \sup A = \max A = M$`,
            when: 'הכי קצר! תמיד לבדוק קודם אם הערך החשוד נמצא בקבוצה.'
          },
          {
            name: String.raw`אפיון $\varepsilon$ של $\sup$ ו-$\inf$`,
            formula: String.raw`(א) חסם מלעיל/מלרע; (ב) $\forall \varepsilon > 0\; \exists a \in A$ במרחק $< \varepsilon$`,
            when: 'הדרך הנקייה ביותר כשהסופרימום/אינפימום לא מתקבל (חוסך שלילה).'
          },
          {
            name: String.raw`תכונת ארכימדס וצפיפות $\mathbb{Q}$`,
            formula: String.raw`לבחירת $n \in \mathbb{N}$ כך ש-$\frac{1}{n} < \varepsilon$ או נקודה בתוך קטע`,
            when: String.raw`המנוע מאחורי שלב ב׳ של אפיון $\varepsilon$.`
          },
          {
            name: 'אי-שוויון חזק להוכחת אי-קבלה',
            formula: String.raw`$a < M$ לכל $a \in A \implies M \notin A$`,
            when: String.raw`סוגר בשורה אחת שהסופרימום אינו מתקבל (כנ״ל $a > m$ לאינפימום).`
          }
        ],
        pitfall: String.raw`בכמת "קיים" של אפיון $\varepsilon$ עבור קבוצה בשני משתנים ($m, n$), מותר ואף כדאי לבחור קשר נוח כמו $m = n$ כדי להקל על החישוב!`
      },
      {
        id: 'm2-10',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        goalTitle: String.raw`למצוא את כל הגבולות החלקיים או לחשב $\limsup$ ו-$\liminf$`,
        goalHint: 'נסה לשלוף את כל 4 הכלים לאיתור גבולות חלקיים וגבול עליון/תחתון.',
        tools: [
          {
            name: 'משפט הפירוק למספר סופי של תתי-סדרות',
            formula: String.raw`פירוק ל-$m$ תתי-סדרות מתכנסות (זוגי/אי-זוגי, מודולו $k$)`,
            when: 'מבטיח שאין אף גבול חלקי שפספסנו!'
          },
          {
            name: String.raw`הגדרת $\limsup / \liminf$ כמקסימום ומינימום של $\mathcal{L}$`,
            formula: String.raw`מציאת $\mathcal{L}$ ואז לקיחת הגדול והקטן ביותר`,
            when: 'שיטת 2 השלבים הסטנדרטית מהרצאה 7.'
          },
          {
            name: 'בולצאנו-ויירשטראס + תת-סדרה ללא חסומה',
            formula: String.raw`חסומה $\implies \mathcal{L} \neq \emptyset$; לא חסומה מלעיל $\implies \limsup = \infty$`,
            when: String.raw`קובע מיד קצוות $\pm\infty$ בסדרות לא חסומות.`
          },
          {
            name: 'אפיון הסביבות לגבול חלקי',
            formula: String.raw`אינסוף $n$-ים בכל סביבת $\varepsilon$ של $L$`,
            when: String.raw`שימושי כשממלאים קטע שלם (כמו סדרת כל הרציונלים ב-$(0,1)$).`
          }
        ],
        pitfall: String.raw`מציאת 2 תתי-סדרות עם גבולות $L_1, L_2$ מוכיחה שהם גבולות חלקיים, אך <strong>לא</strong> מוכיחה שאין אחרים — לשם כך חובה פירוק שמכסה את כל הסדרה!`
      },
      {
        id: 'm2-11',
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        goalTitle: 'לחסום ביטוי אלגברי מסובך (חזקות, מכפלות, סכומים) כהכנה לסנדוויץ׳ או מונוטוניות',
        goalHint: 'נסה לשלוף את כל 5 אי-השוויונות וטריקי החסימה של הקורס.',
        tools: [
          {
            name: 'אי-שוויון ברנולי',
            formula: String.raw`$(1+x)^n \ge 1+nx$ לכל $x > -1$`,
            when: String.raw`מוריד מעריך $n$ החוצה — מעולה לחסם תחתון בביטויים כמו $(1 - \frac{1}{n^2+1})^n$.`
          },
          {
            name: 'אי-שוויון הממוצעים (AM-GM)',
            formula: String.raw`$\frac{x_1+\dots+x_n}{n} \ge \sqrt[n]{x_1 \cdots x_n}$ ($x_i \ge 0$)`,
            when: 'מחבר בין סכום למכפלה/שורש — שימושי גם להוכחת מונוטוניות.'
          },
          {
            name: String.raw`החסם של סדרת $e$`,
            formula: String.raw`$2 \le \left(1+\frac{1}{n}\right)^n \le 3$ לכל $n \in \mathbb{N}$`,
            when: String.raw`טריק מחץ להחלפת $\left(1+\frac{1}{k}\right)^k$ ב-$2$ במכנה (ליצירת טור הנדסי).`
          },
          {
            name: 'נוסחת הבינום של ניוטון',
            formula: String.raw`$(1+\varepsilon)^n \ge 1 + n\varepsilon + \frac{n(n-1)}{2}\varepsilon^2$ ($\varepsilon > 0$)`,
            when: String.raw`מעולה להוכחת $\sqrt[n]{n} \to 1$ ולהשוואת מעריכי מול פולינומי.`
          },
          {
            name: 'אי-שוויון המשולש וההפוך',
            formula: String.raw`$\lvert x \pm y \rvert \le \lvert x \rvert + \lvert y \rvert$ ו-$\lvert x - y \rvert \ge \lvert x \rvert - \lvert y \rvert$`,
            when: 'להגדיל מונה ולהקטין מכנה בשברים עם ערך מוחלט.'
          }
        ],
        pitfall: String.raw`לפני לקיחת הופכי בשני אגפי אי-שוויון ($A \le B \implies \frac{1}{B} \le \frac{1}{A}$), חובה לציין ש-$A > 0$ (או ששניהם מאותו סימן)!`
      },
      {
        id: 'm2-12',
        topic: 'limsup/liminf ותנאי קושי',
        goalTitle: 'להסיק תכונות של סדרה אחת מתוך קשר אלגברי/גבולי עם סדרה שנייה',
        goalHint: 'נסה לשלוף את כל 4 הכלים לקישור בין שתי סדרות.',
        tools: [
          {
            name: 'בידוד ואריתמטיקה',
            formula: String.raw`$b_n = (a_n+b_n) - a_n$ או $a_n = \frac{(a_n+b_n)+(a_n-b_n)}{2}$`,
            when: String.raw`כשידוע ש-$a_n$ מתכנסת ו-$a_n \pm b_n$ מתכנסת.`
          },
          {
            name: 'תת-סדרה משותפת כשאחת מתכנסת',
            formula: String.raw`אם $a_n \to L_1$ ול-$b_n$ יש תת-סדרה $b_{n_k} \to L_2$, אז $a_{n_k} + b_{n_k} \to L_1 + L_2$`,
            when: String.raw`אם $a_n$ לא מתכנסת, אי אפשר לסנכרן אינדקסים של תתי-סדרות שונות!`
          },
          {
            name: String.raw`תכונות חיבור/מינוס של $\limsup$ ו-$\liminf$`,
            formula: String.raw`$\limsup(a_n+b_n) \le \limsup a_n + \limsup b_n$ (לסדרות חסומות)`,
            when: 'לשאלות אמריקאיות על סדרות חסומות שלא ידוע אם מתכנסות.'
          },
          {
            name: String.raw`מעבר דרך $\limsup \lvert a_n - b_n \rvert = 0$`,
            formula: String.raw`$0 \le \liminf \lvert a_n-b_n \rvert \le \limsup \lvert a_n-b_n \rvert = 0 \implies a_n - b_n \to 0$`,
            when: String.raw`מראה ש-$a_n$ מתכנסת $\iff b_n$ מתכנסת (ואז לאותו גבול).`
          }
        ],
        pitfall: String.raw`אם ל-$a_n$ יש תת-סדרה ל-1 ול-$b_n$ תת-סדרה ל-2, <strong>אין</strong> בהכרח ל-$a_n+b_n$ תת-סדרה ל-3 (האינדקסים לא חייבים להתלכד!).`
      }
    ];

    const MODE3_CARDS = [
      {
        id: 'm3-1',
        num: 1,
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: 'המחליפה סימן — התנודה הקלאסית',
        claims: [
          String.raw`התכנסות של $\lvert a_n \rvert$ גוררת התכנסות של $a_n$.`,
          String.raw`התכנסות של $a_n^2 \to 1$ או $a_n^4 \to 1$ גוררת התכנסות של $a_n$.`,
          String.raw`אם $\lvert a_n - b_n \rvert = 1$ לכל $n$ ו-$a_n$ מתכנסת, אז גם $b_n$ מתכנסת.`,
          String.raw`אם $\limsup a_n < \limsup b_n$, אז $a_n < b_n$ החל ממקום מסוים.`
        ],
        formulas: [String.raw`$a_n = (-1)^n$`],
        kills: [
          String.raw`התכנסות של $\lvert a_n \rvert$ לא גוררת התכנסות של $a_n$.`,
          String.raw`התכנסות של $a_n^2 \to 1$ או $a_n^4 \to 1$ לא גוררת התכנסות של $a_n$.`,
          String.raw`$\lvert a_n - b_n \rvert = 1$ ו-$a_n$ מתכנסת לא גורר התכנסות של $b_n$ (עם $a_n = 0,\; b_n = (-1)^n$).`,
          String.raw`$\limsup a_n < \limsup b_n$ לא גורר $a_n < b_n$ החל ממקום מסוים (עם $a_n = 0,\; b_n = (-1)^n$).`
        ]
      },
      {
        id: 'm3-2',
        num: 2,
        topic: 'limsup/liminf ותנאי קושי',
        title: 'הפרש פאזה — זוגי מול אי-זוגי משלים',
        claims: [
          String.raw`לכל שתי סדרות חיוביות וחסומות, $\limsup(a_n b_n) = (\limsup a_n)(\limsup b_n)$.`,
          String.raw`אם $a_n > 0$ ו-$a_n a_{n+1} \to 1$, אז $a_n \to 1$.`,
          String.raw`אם $\frac{a_n}{1 + a_n^2}$ מתכנסת, אז $a_n$ מתכנסת.`,
          String.raw`אם ל-$a_n$ יש ת״ס המתכנסת ל-$1$ ול-$b_n$ ת״ס המתכנסת ל-$2$, אז ל-$a_n + b_n$ יש ת״ס המתכנסת ל-$3$.`
        ],
        formulas: [
          String.raw`$a_{2k} = 2,\quad a_{2k-1} = \frac{1}{2}$`,
          String.raw`$a_n = (-1)^n,\quad b_n = (-1)^{n+1} + 1$`
        ],
        kills: [
          String.raw`$\limsup(a_n b_n)$ אינו חייב להיות שווה ל-$(\limsup a_n)(\limsup b_n)$.`,
          String.raw`$a_n a_{n+1} \to 1$ עם $a_n > 0$ לא גורר $a_n \to 1$.`,
          String.raw`התכנסות של $\frac{a_n}{1 + a_n^2}$ לא גוררת התכנסות של $a_n$.`,
          String.raw`התכנסות של $a_n^{b_n}$ לא גוררת התכנסות של $a_n$ או $b_n$ (עם $b_n = (-1)^n$).`,
          String.raw`ת״ס של $a_n$ ל-$1$ ות״ס של $b_n$ ל-$2$ לא מבטיחות ת״ס של $a_n + b_n$ ל-$3$.`
        ]
      },
      {
        id: 'm3-3',
        num: 3,
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: String.raw`מלכודת $1^\infty$ — השאפה בחלקים`,
        claims: [
          String.raw`אם $a_n \to 1$, אז $a_n^n \to 1$.`,
          String.raw`אם $a_n \to L > 0$, אז $\left(\frac{a_n}{L}\right)^n \to 1$.`,
          String.raw`אם $a_n^4 \to 1$, אז $a_n^{4n} \to 1$.`,
          String.raw`אם $a_n > 0$ ו-$\frac{a_{n+1}}{a_n} < 1$ לכל $n$, אז $a_n \to 0$.`
        ],
        formulas: [
          String.raw`$a_n = 1 + \frac{1}{n}$`,
          String.raw`$a_n = \sqrt[4]{1 + \frac{1}{n}}$`
        ],
        kills: [
          String.raw`$a_n \to 1$ לא גורר $a_n^n \to 1$ (מתקבל $e$).`,
          String.raw`$a_n \to L > 0$ לא גורר $\left(\frac{a_n}{L}\right)^n \to 1$.`,
          String.raw`$a_n^4 \to 1$ לא גורר $a_n^{4n} \to 1$.`,
          String.raw`סדרה חיובית עם $\frac{a_{n+1}}{a_n} < 1$ לכל $n$ לא חייבת לשאוף ל-$0$ (כאן $a_n \to 1$).`
        ]
      },
      {
        id: 'm3-4',
        num: 4,
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: String.raw`דעיכה פולינומית מול שורש $n$-י`,
        claims: [
          String.raw`אם $a_n > 0$ ו-$a_n \to 0$, אז $\sqrt[n]{a_n} \to 0$.`,
          String.raw`אם $a_n > 0$ יורדת ל-$0$, אז בהכרח $\limsup \sqrt[n]{a_n} < 1$.`
        ],
        formulas: [String.raw`$a_n = \frac{1}{n}$`],
        kills: [
          String.raw`$a_n \to 0$ לא גורר $\sqrt[n]{a_n} \to 0$, כי $\lim_{n\to\infty} \sqrt[n]{\frac{1}{n}} = 1$.`,
          String.raw`מזכירה ששורש $n$-י ״מושך״ כל דעיכה פולינומית ל-$1$.`
        ]
      },
      {
        id: 'm3-5',
        num: 5,
        topic: 'גבול סופי, סדר ואריתמטיקה',
        title: String.raw`ביטול אינסופי ($\infty - \infty$)`,
        claims: [
          String.raw`אם $a_n + b_n$ מתכנסת, אז $a_n$ ו-$b_n$ מתכנסות.`,
          String.raw`סכום של שתי סדרות מונוטוניות חייב להתכנס (לפחות במובן הרחב).`,
          String.raw`אם $\frac{a_n}{1 + \lvert a_n \rvert} \to 1$, אז $a_n$ מתכנסת לגבול סופי.`
        ],
        formulas: [
          String.raw`$a_n = n,\quad b_n = -n$`,
          String.raw`$a_n = 2n + (-1)^n,\quad b_n = -2n$`
        ],
        kills: [
          String.raw`התכנסות של $a_n + b_n$ לא גוררת התכנסות של $a_n$ או $b_n$.`,
          String.raw`סכום של שתי סדרות מונוטוניות לא חייב להתכנס אפילו במובן הרחב (יוצא $(-1)^n$).`,
          String.raw`התכנסות של $\frac{a_n}{1 + \lvert a_n \rvert} \to 1$ לא גוררת התכנסות של $a_n$ (עם $a_n = n$).`
        ]
      },
      {
        id: 'm3-6',
        num: 6,
        topic: 'יסודות, אי-שוויונות ו-sup/inf',
        title: String.raw`קטע פתוח מול נקודת קצה ($\sup / \inf$)`,
        claims: [
          String.raw`אם $a < b$ לכל $a \in A$ ו-$b \in B$, אז $\sup A < \sup B$.`,
          String.raw`אם לכל $a \in A$ קיים $q < 1$ כך ש-$a < q$, אז $\sup A < 1$.`
        ],
        formulas: [String.raw`$A = (0, 1),\quad B = \{1\}$`],
        kills: [
          String.raw`$a < b$ לכל $a \in A, b \in B$ לא גורר $\sup A < \sup B$ (יוצא שוויון $1 = 1$).`,
          String.raw`לכל $a \in A$ קיים $q < 1$ כך ש-$a < q$ לא גורר $\sup A < 1$ (כי $q$ תלוי ב-$a$ ואינו אחיד).`
        ]
      },
      {
        id: 'm3-7',
        num: 7,
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        title: 'חורים בכיסוי האינדקסים',
        claims: [
          String.raw`אם $a_{2k} \to L$ וגם $a_{3k} \to L$, אז $a_n \to L$.`,
          String.raw`מספיק ששתי תתי-סדרות אינסופיות שונות ישאפו לאותו גבול $L$ כדי ש-$a_n \to L$.`
        ],
        formulas: [String.raw`$a_n = 0$ אם $2 \mid n$ או $3 \mid n$, ו-$a_n = 1$ אחרת`],
        kills: [
          String.raw`$a_{2k} \to L$ ו-$a_{3k} \to L$ לא גורר $a_n \to L$ (כי $a_{6k+1} = 1$).`,
          String.raw`איחוד האינדקסים של תתי-הסדרות חייב לכסות את כל $\mathbb{N}$ (למעט מספר סופי).`
        ]
      },
      {
        id: 'm3-8',
        num: 8,
        topic: 'אינסוף, חזקות, מבחנים ו-e',
        title: String.raw`קבועה בחזקת $n$`,
        claims: [
          String.raw`אם $a_n^n \to \infty$, אז $a_n \to \infty$.`,
          String.raw`אם $a_n > 0$ ו-$a_n^n \to 0$, אז $a_n$ מתכנסת.`
        ],
        formulas: [
          String.raw`$a_n = 2$`,
          String.raw`$a_{2k} = \frac{1}{2},\quad a_{2k-1} = \frac{1}{3}$`
        ],
        kills: [
          String.raw`$a_n^n \to \infty$ לא גורר $a_n \to \infty$ (עבור $a_n = 2$ מתקיים $2^n \to \infty$ אך $a_n \to 2$).`,
          String.raw`$a_n^n \to 0$ לא גורר ש-$a_n$ מתכנסת (עבור $\frac{1}{2}, \frac{1}{3}$ לסירוגין).`
        ]
      }
    ];

  window.CalcData.modA = {
    TOPICS, MODE1_CARDS, MODE2_CARDS, MODE3_CARDS
  };
})();
