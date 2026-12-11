// Auto-extracted data module for modC (from module_c.html)
(function () {
  'use strict';
  window.CalcData = window.CalcData || {};

    const COUNTEREXAMPLE_BANK = [
      {
        num: 1,
        title: 'המחליפה סימן — התנודה הקלאסית',
        formulas: [String.raw`$a_n = (-1)^n$`],
        kills: [
          String.raw`התכנסות של $\lvert a_n \rvert$ לא גוררת התכנסות של $a_n$.`,
          String.raw`התכנסות של $a_n^2 \to 1$ או $a_n^4 \to 1$ לא גוררת התכנסות של $a_n$.`,
          String.raw`$\lvert a_n - b_n \rvert = 1$ ו-$a_n$ מתכנסת לא גורר התכנסות של $b_n$ (עם $a_n = 0,\; b_n = (-1)^n$).`,
          String.raw`$\limsup a_n < \limsup b_n$ לא גורר $a_n < b_n$ החל ממקום מסוים (עם $a_n = 0,\; b_n = (-1)^n$).`
        ]
      },
      {
        num: 2,
        title: 'הפרש פאזה — זוגי מול אי-זוגי משלים',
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
        num: 3,
        title: String.raw`מלכודת $1^\infty$ — השאפה בחלקים`,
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
        num: 4,
        title: String.raw`דעיכה פולינומית מול שורש $n$-י`,
        formulas: [String.raw`$a_n = \frac{1}{n}$`],
        kills: [
          String.raw`$a_n \to 0$ לא גורר $\sqrt[n]{a_n} \to 0$, כי $\lim_{n\to\infty} \sqrt[n]{\frac{1}{n}} = 1$.`,
          String.raw`מזכירה ששורש $n$-י ״מושך״ כל דעיכה פולינומית ל-$1$.`
        ]
      },
      {
        num: 5,
        title: String.raw`ביטול אינסופי ($\infty - \infty$)`,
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
        num: 6,
        title: String.raw`קטע פתוח מול נקודת קצה ($\sup / \inf$)`,
        formulas: [String.raw`$A = (0, 1),\quad B = \{1\}$`],
        kills: [
          String.raw`$a < b$ לכל $a \in A, b \in B$ לא גורר $\sup A < \sup B$ (יוצא שוויון $1 = 1$).`,
          String.raw`לכל $a \in A$ קיים $q < 1$ כך ש-$a < q$ לא גורר $\sup A < 1$ (כי $q$ תלוי ב-$a$ ואינו אחיד).`
        ]
      },
      {
        num: 7,
        title: 'חורים בכיסוי האינדקסים',
        formulas: [String.raw`$a_n = 0$ אם $2 \mid n$ או $3 \mid n$, ו-$a_n = 1$ אחרת`],
        kills: [
          String.raw`$a_{2k} \to L$ ו-$a_{3k} \to L$ לא גורר $a_n \to L$ (כי $a_{6k+1} = 1$).`,
          String.raw`איחוד האינדקסים של תתי-הסדרות חייב לכסות את כל $\mathbb{N}$ (למעט מספר סופי).`
        ]
      },
      {
        num: 8,
        title: String.raw`קבועה בחזקת $n$`,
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

    // =========================================================================
    // 3. MODE 1 DATA — 24 TRUE / TRAP CLAIMS
    // =========================================================================
    const TF_CARDS = [
      {
        id: 'tf_01',
        shortTitle: String.raw`$\lvert a_n - b_n \rvert = 1$ ו-$a_n$ מתכנסת`,
        exam: 'טכניון אביב 2023',
        examRef: 'שאלה 4א',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: false,
        statement: String.raw`יהיו $a_n, b_n$ שתי סדרות כך ש-$\lvert a_n - b_n \rvert = 1$ לכל $n \in \mathbb{N}$. אם $a_n$ מתכנסת, אז גם $b_n$ מתכנסת.`,
        hint: String.raw`שימו לב לערך המוחלט: האם $b_n$ חייבת להיות תמיד מעל $a_n$, או שהיא יכולה לקפוץ בין $+1$ ל-$-1$?`,
        explanation: String.raw`ניקח $a_n = 0$ (מתכנסת ל-$0$) ו-$b_n = (-1)^n$. אז לכל $n$ מתקיים $\lvert a_n - b_n \rvert = \lvert -(-1)^n \rvert = 1$, אך $b_n$ אינה מתכנסת.`,
        trap: String.raw`בלבול בין הפרש קבוע ($a_n - b_n = 1$, שאכן גורר התכנסות של $b_n$) לבין מרחק קבוע ($\lvert a_n - b_n \rvert = 1$, שמאפשר החלפת סימן).`
      },
      {
        id: 'tf_02',
        shortTitle: String.raw`הגדרת גבול עם ״לכל $N$״ במקום ״קיים $N$״`,
        exam: 'טכניון אביב 2023',
        examRef: 'שאלה 4ג',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: true,
        statement: String.raw`תהי $a_n$ סדרה. $a_n$ היא סדרה קבועה אם ורק אם קיים $L \in \mathbb{R}$ כך שלכל $\varepsilon > 0$, לכל $N \ge 0$ ולכל $n > N$ טבעי מתקיים $\lvert a_n - L \rvert < \varepsilon$.`,
        hint: String.raw`הציבו $N = 0$: אז האי-שוויון מתקיים לכל $n \in \mathbb{N}$ ולכל $\varepsilon > 0$! מה זה אומר על $\lvert a_n - L \rvert$?`,
        explanation: String.raw`<strong>($\Rightarrow$)</strong> אם $a_n = L$ לכל $n$, אז $\lvert a_n - L \rvert = 0 < \varepsilon$ לכל $\varepsilon > 0$ וכל $n > N \ge 0$.<br><strong>($\Leftarrow$)</strong> בבחירת $N = 0$, לכל $n \in \mathbb{N}$ ולכל $\varepsilon > 0$ מתקיים $0 \le \lvert a_n - L \rvert < \varepsilon$.<br>לכן $\lvert a_n - L \rvert = 0$, כלומר $a_n = L$ לכל $n$ (הסדרה קבועה).`,
        trap: String.raw`החלפת הכמת ״קיים $N$״ ב-״לכל $N$״ מבטלת את האפשרות להתעלם ממספר סופי של איברים ראשונים ומאלצת את כל האיברים להיות שווים ל-$L$.`
      },
      {
        id: 'tf_03',
        shortTitle: String.raw`הגדרת גבול לא-סימטרית $L - 1 < a_n < L + \varepsilon$`,
        exam: 'טכניון אביב 2023',
        examRef: 'שאלה 4ד',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: false,
        statement: String.raw`תהי $a_n$ סדרה. מתקיים $\lim_{n\to\infty} a_n = L$ אם ורק אם לכל $\varepsilon > 0$ קיים $N$ כך שלכל $n > N$ מתקיים $L - 1 < a_n < L + \varepsilon$.`,
        hint: String.raw`הגבול העליון של האיברים מתהדק ל-$L$, אבל מה מונע מהסדרה לקפוץ למטה עד $L - \frac{1}{2}$?`,
        explanation: String.raw`ניקח $L = 1$ ואת הסדרה $a_{2k} = 1$ ו-$a_{2k-1} = \frac{1}{2}$. לכל $\varepsilon > 0$ ולכל $n \ge 1$ מתקיים $0 = L - 1 < a_n < 1 + \varepsilon$, אך לסדרה שני גבולות חלקיים ($1$ ו-$\frac{1}{2}$) ולכן אינה מתכנסת.`,
        trap: String.raw`בהגדרת הגבול הסביבה $(L - \varepsilon, L + \varepsilon)$ חייבת להתכווץ משני הצדדים; קבוע כמו $L - 1$ משאיר ״מרווח נשימה״ לתנודות.`
      },
      {
        id: 'tf_04',
        shortTitle: String.raw`סדרה עם $\lvert a_n \rvert \ge 2026$ ו-$\bigl\lvert \frac{a_{n+1}}{a_n} \bigr\rvert \to \frac{2026}{2027}$`,
        exam: 'גיליון 4',
        examRef: 'שאלה 1ה',
        hwSubmission: true,
        topic: 'e, חזקות ומבחני מנה/שורש',
        isTrue: false,
        statement: String.raw`קיימת סדרה $a_n$ המקיימת $\lvert a_n \rvert \ge 2026$ לכל $n \in \mathbb{N}$ וגם $\lim_{n\to\infty} \Bigl\lvert \frac{a_{n+1}}{a_n} \Bigr\rvert = \frac{2026}{2027}$.`,
        hint: String.raw`מה קובע מבחן המנה עבור $\lvert a_n \rvert$ כאשר גבול המנה הוא $\frac{2026}{2027} < 1$?`,
        explanation: String.raw`אילו הייתה סדרה כזאת, אז מהתנאי $\lvert a_n \rvert > 0$ וממבחן המנה עם $q = \frac{2026}{2027} < 1$ היה נובע $\lvert a_n \rvert \to 0$. לכן החל ממקום מסוים $\lvert a_n \rvert < 1$, בסתירה לנתון $\lvert a_n \rvert \ge 2026$ לכל $n$.`,
        trap: String.raw`מבחן המנה עובד על הערכים המוחלטים $\lvert a_n \rvert > 0$ — אי אפשר להישאר חסומים מלמטה הרחק מ-$0$ כשגבול המנה קטן מ-$1$.`
      },
      {
        id: 'tf_05',
        shortTitle: String.raw`$a_n$ עם 2 גבולות חלקיים ו-$b_n$ עם 2 $\implies a_n+b_n$ מתבדרת`,
        exam: 'גיליון 5',
        examRef: 'שאלה 3ד',
        hwSubmission: true,
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        isTrue: false,
        statement: String.raw`יהיו $L_1, L_2, L_3, L_4$ מספרים שונים זה מזה. אם $L_1, L_2$ הם הגבולות החלקיים היחידים של $a_n$, ו-$L_3, L_4$ הם הגבולות החלקיים היחידים של $b_n$ (שתיהן חסומות), אז הסדרה $a_n + b_n$ אינה מתכנסת.`,
        hint: String.raw`האם אי אפשר לסדר את הגבולות החלקיים כך ש-$L_1 + L_3 = L_2 + L_4$ באותם אינדקסים?`,
        explanation: String.raw`ניקח $a_{2k} = 0,\; a_{2k-1} = 1$ (גבולות חלקיים $0, 1$) ו-$b_{2k} = 3,\; b_{2k-1} = 2$ (גבולות חלקיים $2, 3$). ארבעת המספרים $0, 1, 2, 3$ שונים זה מזה, אך לכל $n$ מתקיים $a_n + b_n = 3$, שמתכנסת ל-$3$.`,
        trap: String.raw`האינדקסים לא מחכים זה לזה: גם כשהגבולות החלקיים שונים, סכומים מתאימים בזוגי ובאי-זוגי יכולים להשתוות ($0+3 = 1+2$).`
      },
      {
        id: 'tf_06',
        shortTitle: String.raw`$a_n+b_n \to 2$ ו-$a_n^2+b_n^2 \to 2 \implies a_n, b_n \to 1$`,
        exam: 'גיליון 3',
        examRef: 'שאלה 2ו',
        hwSubmission: true,
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: true,
        statement: String.raw`אם $\lim_{n\to\infty}(a_n + b_n) = 2$ וגם $\lim_{n\to\infty}(a_n^2 + b_n^2) = 2$, אז $\lim_{n\to\infty} a_n = 1$ ו-$\lim_{n\to\infty} b_n = 1$.`,
        hint: String.raw`נסו לבטא את $(a_n - b_n)^2$ בעזרת $a_n^2 + b_n^2$ ו-$(a_n + b_n)^2$ (או את $(a_n - 1)^2 + (b_n - 1)^2$).`,
        explanation: String.raw`לפי כפל מקוצר: $(a_n - b_n)^2 = 2(a_n^2 + b_n^2) - (a_n + b_n)^2 \to 2\cdot 2 - 2^2 = 0$.<br>מכאן $\lvert a_n - b_n \rvert = \sqrt{(a_n - b_n)^2} \to 0$, ולכן $a_n - b_n \to 0$.<br>מאריתמטיקה: $a_n = \frac{(a_n+b_n)+(a_n-b_n)}{2} \to 1$, ובדומה $b_n \to 1$.`,
        trap: String.raw`אל תנסו לחלץ $a_n$ ממעלה שנייה בלי לדעת קיום גבול — השתמשו בזהות אלגברית שנותנת $0$, ושורש של סדרה אי-שלילית השואפת ל-$0$ שואף ל-$0$.`
      },
      {
        id: 'tf_07',
        shortTitle: String.raw`$a_n < b_n$ בזוגיים ו-$b_n < a_n$ באי-זוגיים`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 1ד',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        isTrue: true,
        statement: String.raw`אם $a_n \to L$ ו-$b_n \to K$, לכל אינדקס זוגי מתקיים $a_n < b_n$ ולכל אינדקס אי-זוגי מתקיים $b_n < a_n$, אז $L = K$.`,
        hint: String.raw`הפעילו את תכונת הסדר של גבולות בנפרד על תת-הסדרה הזוגית ועל תת-הסדרה האי-זוגית.`,
        explanation: String.raw`כיוון ש-$a_n \to L$ ו-$b_n \to K$, גם תתי-הסדרות שואפות לאותם גבולות.<br>מתת-הסדרה הזוגית $a_{2k} < b_{2k}$ נובע (מתכונת הסדר) $L \le K$.<br>מתת-הסדרה האי-זוגית $b_{2k-1} < a_{2k-1}$ נובע $K \le L$.<br>לכן $L = K$.`,
        trap: String.raw`אין צורך שהאי-שוויון יתקיים לכל $n$ כדי להסיק $L \le K$ — מספיקה תת-סדרה אינסופית אחת!`
      },
      {
        id: 'tf_08',
        shortTitle: String.raw`$2a_n + b_n$ ו-$4a_n + 2b_n$ מתכנסות`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 1ג',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: false,
        statement: String.raw`אם הסדרות $2a_n + b_n$ ו-$4a_n + 2b_n$ מתכנסות, אז גם $a_n$ ו-$b_n$ מתכנסות.`,
        hint: String.raw`בדקו אם שתי הקומבינציות באמת נותנות מידע חדש זו על זו.`,
        explanation: String.raw`ניקח $a_n = n$ ו-$b_n = -2n$. אז $2a_n + b_n = 0$ ו-$4a_n + 2b_n = 0$ (שתיהן קבועות ומתכנסות), אך $a_n$ ו-$b_n$ מתבדרות.`,
        trap: String.raw`הסדרה השנייה היא בדיוק כפולה פי $2$ של הראשונה ($4a_n + 2b_n = 2(2a_n + b_n)$), ולכן אי אפשר לפתור מערכת משוואות ולחלץ את $a_n, b_n$.`
      },
      {
        id: 'tf_09',
        shortTitle: String.raw`$\frac{a_{n+1}}{a_n} < 1$ לכל $n \implies a_n \to 0$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 2א',
        topic: 'e, חזקות ומבחני מנה/שורש',
        isTrue: false,
        statement: String.raw`אם $a_n$ סדרה חיובית ולכל $n$ מתקיים $\frac{a_{n+1}}{a_n} < 1$, אז $\lim_{n\to\infty} a_n = 0$.`,
        hint: String.raw`התנאי $\frac{a_{n+1}}{a_n} < 1$ בסדרה חיובית אומר בסך הכול ש-$a_n$ יורדת ממש. האם כל סדרה חיובית יורדת שואפת ל-$0$?`,
        explanation: String.raw`ניקח $a_n = 1 + \frac{1}{n}$. היא חיובית ויורדת ממש, ולכן $\frac{a_{n+1}}{a_n} < 1$ לכל $n$, אך $\lim_{n\to\infty} a_n = 1 \neq 0$.`,
        trap: String.raw`במבחן המנה נדרש ש-$\lim_{n\to\infty} \frac{a_{n+1}}{a_n} = q < 1$ (מרחק חיובי מ-$1$ בגבול), ולא רק שכל מנה בנפרד קטנה מ-$1$ (כאן המנה שואפת ל-$1$).`
      },
      {
        id: 'tf_10',
        shortTitle: String.raw`$\sqrt[n]{a_n} \to L \implies \frac{a_{n+1}}{a_n} \to L$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 2ג',
        topic: 'e, חזקות ומבחני מנה/שורש',
        isTrue: false,
        statement: String.raw`אם $a_n$ סדרה חיובית המקיימת $\lim_{n\to\infty} \sqrt[n]{a_n} = L$, אז בהכרח $\lim_{n\to\infty} \frac{a_{n+1}}{a_n} = L$.`,
        hint: String.raw`חשבו על כיוון הגרירה של משפט המנה-שורש: נסו סדרה חיובית שמתחלפת בין שני קבועים.`,
        explanation: String.raw`ניקח $a_{2k} = 2$ ו-$a_{2k-1} = 1$. אז $1 \le \sqrt[n]{a_n} \le \sqrt[n]{2} \to 1$, ולכן $\lim_{n\to\infty} \sqrt[n]{a_n} = 1$. אך המנה $\frac{a_{n+1}}{a_n}$ מתחלפת בין $2$ ל-$\frac{1}{2}$ ואין לה גבול.`,
        trap: String.raw`היפוך כיוון הגרירה! המשפט הנכון הוא $\lim \frac{a_{n+1}}{a_n} = L \implies \lim \sqrt[n]{a_n} = L$, והכיוון ההפוך שגוי.`
      },
      {
        id: 'tf_11',
        shortTitle: String.raw`$a_n$ מתכנסת לגבול סופי $\implies \left(\frac{a_n}{n}\right)^n \to 0$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 3ב',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: true,
        statement: String.raw`אם $a_n$ מתכנסת לגבול סופי, אז $\lim_{n\to\infty} \left(\frac{a_n}{n}\right)^n = 0$.`,
        hint: String.raw`סדרה מתכנסת היא חסומה! חסמו את $\lvert a_n \rvert \le M$ והשוו ל-$\left(\frac{1}{2}\right)^n$ עבור $n$ גדול.`,
        explanation: String.raw`כיוון ש-$a_n$ מתכנסת, היא חסומה: קיים $M > 0$ כך ש-$\lvert a_n \rvert \le M$ לכל $n$.<br>לכל $n \ge 2M$ מתקיים $0 \le \left\lvert \frac{a_n}{n} \right\rvert^n \le \left(\frac{M}{2M}\right)^n = \left(\frac{1}{2}\right)^n \to 0$.<br>לפי סנדוויץ׳ וגבול ערך מוחלט, $\lim_{n\to\infty} \left(\frac{a_n}{n}\right)^n = 0$.`,
        trap: String.raw`בניגוד ל-$1^\infty$, כאן הבסיס שואף ל-$0$ (צורה $0^\infty$ שהיא כן מוגדרת ושואפת ל-$0$), ולכן אין כאן מלכודת.`
      },
      {
        id: 'tf_12',
        shortTitle: String.raw`$a_n \ge 0$ ו-$a_n a_{n+1} \to 1 \implies a_n \to 1$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 3ד',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: false,
        statement: String.raw`אם $a_n \ge 0$ לכל $n$ ומתקיים $\lim_{n\to\infty} a_n a_{n+1} = 1$, אז $\lim_{n\to\infty} a_n = 1$.`,
        hint: String.raw`נסו זוג מספרים חיוביים שמכפלתם $1$ אבל אף אחד מהם אינו $1$.`,
        explanation: String.raw`ניקח $a_{2k} = 2$ ו-$a_{2k-1} = \frac{1}{2}$. אז $a_n \ge 0$ ו-$a_n a_{n+1} = 2 \cdot \frac{1}{2} = 1$ לכל $n$, אך $a_n$ אינה מתכנסת.`,
        trap: String.raw`מותר להפעיל חשבון גבולות ($L \cdot L = 1$) רק אם כבר יודעים שהגבול $L = \lim a_n$ קיים!`
      },
      {
        id: 'tf_13',
        shortTitle: String.raw`$a_n$ חסומה ו-$\sin(a_n)$ מתכנסת $\implies a_n$ מתכנסת`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 5א',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: false,
        statement: String.raw`אם הסדרה $a_n$ חסומה וגם $\sin(a_n)$ סדרה מתכנסת, אז $a_n$ מתכנסת.`,
        hint: String.raw`האם הפונקציה $\sin$ היא חד-חד-ערכית על קבוצה חסומה?`,
        explanation: String.raw`ניקח $a_{2k} = 0$ ו-$a_{2k-1} = \pi$. הסדרה $a_n$ חסומה, ו-$\sin(a_n) = 0$ לכל $n$ (מתכנסת ל-$0$), אך $a_n$ אינה מתכנסת.`,
        trap: String.raw`$\sin$ אינה חד-חד-ערכית, ולכן שתי נקודות שונות יכולות להתמפות לאותו ערך ולהסתיר תנודה של $a_n$.`
      },
      {
        id: 'tf_14',
        shortTitle: String.raw`$a_n \to \infty \implies a_n^{1/a_n} \to 1$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 5ג',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: true,
        statement: String.raw`אם $a_n > 0$ לכל $n$ ומתקיים $\lim_{n\to\infty} a_n = \infty$, אז $\lim_{n\to\infty} a_n^{\frac{1}{a_n}} = 1$.`,
        hint: String.raw`חסמו את $a_n$ בין שני שלמים עוקבים $k_n \le a_n < k_n + 1$ והשתמשו ב-$\sqrt[k]{k} \to 1$.`,
        explanation: String.raw`לכל $n$ מספיק גדול $a_n \ge 1$. נסמן $k_n = \lfloor a_n \rfloor \in \mathbb{N}$, ואז $k_n \to \infty$ ו-$k_n \le a_n < k_n + 1$.<br>מכאן $1 \le a_n^{1/a_n} \le (k_n + 1)^{1/k_n} = \left((k_n+1)^{\frac{1}{k_n+1}}\right)^{\frac{k_n+1}{k_n}} \to 1^1 = 1$.<br>לפי כלל הסנדוויץ׳, הגבול הוא $1$.`,
        trap: String.raw`זה הכללה נכונה של הגבול המיוחד $\sqrt[n]{n} \to 1$ לכל סדרה השואפת ל-$\infty$ (גם לא שלמה).`
      },
      {
        id: 'tf_15',
        shortTitle: String.raw`אם $a_{2k}$ ו-$a_{3k}$ מתכנסות אז גבולותיהן שווים`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 20ד',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        isTrue: true,
        statement: String.raw`אם $a_n$ סדרה כך שתתי-הסדרות $a_{2k}$ ו-$a_{3k}$ מתכנסות, אז הן מתכנסות לאותו גבול.`,
        hint: String.raw`חפשו תת-סדרה משותפת שנמצאת גם בתוך $a_{2k}$ וגם בתוך $a_{3k}$.`,
        explanation: String.raw`תת-הסדרה $a_{6k}$ היא תת-סדרה של $a_{2k}$ וגם תת-סדרה של $a_{3k}$. כיוון שכל תת-סדרה של סדרה מתכנסת שואפת לאותו גבול, מתקיים $\lim_{k\to\infty} a_{2k} = \lim_{k\to\infty} a_{6k} = \lim_{k\to\infty} a_{3k}$.`,
        trap: String.raw`זהירות: זה מוכיח ש-$a_{2k}$ ו-$a_{3k}$ שואפות לאותו גבול, אבל זה לא מוכיח ש-$a_n$ כולה מתכנסת!`
      },
      {
        id: 'tf_16',
        shortTitle: String.raw`$a_{2k} \to L$ ו-$a_{3k} \to L \implies a_n \to L$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 20ג',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        isTrue: false,
        statement: String.raw`אם תתי-הסדרות $a_{2k}$ ו-$a_{3k}$ מתכנסות לאותו גבול $L$, אז $\lim_{n\to\infty} a_n = L$.`,
        hint: String.raw`האם כל מספר טבעי מתחלק ב-$2$ או ב-$3$?`,
        explanation: String.raw`נגדיר $a_n = 0$ אם $n$ מתחלק ב-$2$ או ב-$3$, ו-$a_n = 1$ אחרת. אז $a_{2k} = 0 \to 0$ ו-$a_{3k} = 0 \to 0$, אך תת-הסדרה $a_{6k+1} = 1 \to 1 \neq 0$, ולכן $a_n$ אינה מתכנסת.`,
        trap: String.raw`כדי להסיק התכנסות של $a_n$ מתתי-סדרות (כמו $a_{2k}$ ו-$a_{2k-1}$), איחוד האינדקסים חייב לכסות את כל $\mathbb{N}$ (פרט למספר סופי של איברים).`
      },
      {
        id: 'tf_17',
        shortTitle: String.raw`$\limsup(a_n b_n) = (\limsup a_n)(\limsup b_n)$`,
        exam: 'טכניון חורף 2026',
        examRef: 'שאלה 5א',
        topic: 'limsup/liminf ותנאי קושי',
        isTrue: false,
        statement: String.raw`יהיו $a_n, b_n$ סדרות חיוביות וחסומות. אז $\limsup (a_n \cdot b_n) = (\limsup a_n) \cdot (\limsup b_n)$.`,
        hint: String.raw`מה קורה אם השיאים של $a_n$ מופיעים באינדקסים זוגיים והשיאים של $b_n$ באינדקסים אי-זוגיים?`,
        explanation: String.raw`ניקח $a_{2k} = 2, a_{2k-1} = 1$ ו-$b_{2k} = 1, b_{2k-1} = 2$. אז $\limsup a_n = 2$ ו-$\limsup b_n = 2$, שמכפלתם $4$. אבל לכל $n$ מתקיים $a_n b_n = 2$, ולכן $\limsup (a_n b_n) = 2 \neq 4$.`,
        trap: String.raw`לסדרות אי-שליליות וחסומות מתקיים רק אי-שוויון: $\limsup (a_n b_n) \le (\limsup a_n)(\limsup b_n)$, ולא בהכרח שוויון.`
      },
      {
        id: 'tf_18',
        shortTitle: String.raw`$\limsup a_n < \limsup b_n \implies a_n < b_n$ החל ממקום מסוים`,
        exam: 'טכניון חורף 2026',
        examRef: 'שאלה 5ג',
        topic: 'limsup/liminf ותנאי קושי',
        isTrue: false,
        statement: String.raw`יהיו $a_n, b_n$ סדרות חסומות. אם $\limsup a_n < \limsup b_n$, אז קיים $N$ כך שלכל $n > N$ מתקיים $a_n < b_n$.`,
        hint: String.raw`$\limsup b_n$ מספר רק על השיאים של $b_n$ — האם $b_n$ יכולה גם לצלול מתחת ל-$a_n$ אינסוף פעמים?`,
        explanation: String.raw`ניקח $a_n = 0$ לכל $n$ ו-$b_n = (-1)^n$. אז $\limsup a_n = 0 < 1 = \limsup b_n$, אך לכל $n$ אי-זוגי מתקיים $b_n = -1 < 0 = a_n$.`,
        trap: String.raw`כדי לקבל $a_n < b_n$ החל ממקום מסוים צריך $\limsup a_n < \liminf b_n$ (השיאים של $a_n$ מתחת לשפלים של $b_n$).`
      },
      {
        id: 'tf_19',
        shortTitle: String.raw`$\limsup \lvert a_n - b_n \rvert = 0 \implies$ התכנסות שקולה`,
        exam: 'טכניון חורף 2026',
        examRef: 'שאלה 5ב',
        topic: 'limsup/liminf ותנאי קושי',
        isTrue: true,
        statement: String.raw`יהיו $a_n, b_n$ סדרות חסומות. אם $\limsup \lvert a_n - b_n \rvert = 0$, אז $a_n$ מתכנסת אם ורק אם $b_n$ מתכנסת.`,
        hint: String.raw`מה קורה לסדרה אי-שלילית שה-$\limsup$ שלה הוא $0$?`,
        explanation: String.raw`כיוון ש-$\lvert a_n - b_n \rvert \ge 0$, מתקיים $0 \le \liminf \lvert a_n - b_n \rvert \le \limsup \lvert a_n - b_n \rvert = 0$, ולכן $\lim_{n\to\infty} (a_n - b_n) = 0$.<br>אם $a_n \to L$, אז $b_n = a_n - (a_n - b_n) \to L - 0 = L$, ובסימטריה להפך.`,
        trap: String.raw`זכרו כלל זהב: אם $c_n \ge 0$ ו-$\limsup c_n = 0$, אז בהכרח $\lim_{n\to\infty} c_n = 0$!`
      },
      {
        id: 'tf_20',
        shortTitle: String.raw`$\limsup \frac{1}{a_n} = \frac{1}{\liminf a_n}$ לסדרה $1 < a_n < 2$`,
        exam: 'טכניון סימולציה 2023',
        examRef: 'שאלה 3ג',
        topic: 'limsup/liminf ותנאי קושי',
        isTrue: true,
        statement: String.raw`תהי $a_n$ סדרה המקיימת $1 < a_n < 2$ לכל $n$. אז מתקיים $\limsup_{n\to\infty} \frac{1}{a_n} = \frac{1}{\liminf_{n\to\infty} a_n}$.`,
        hint: String.raw`כשהופכים מספר חיובי ($\frac{1}{t}$), מה קורה לגדול ביותר ולקטן ביותר?`,
        explanation: String.raw`כיוון ש-$a_n \in (1, 2)$, הסדרה חסומה ומרחקה מ-$0$ חיובי.<br>לכל תת-סדרה מתכנסת $a_{n_k} \to L \in [1, 2]$ מתקיים $\frac{1}{a_{n_k}} \to \frac{1}{L}$, והפעולה $L \mapsto \frac{1}{L}$ הופכת סדר.<br>לכן הגבול החלקי המקסימלי של $\frac{1}{a_n}$ מתקבל מהגבול החלקי המינימלי של $a_n$, כלומר $\frac{1}{\liminf a_n}$.`,
        trap: String.raw`המסיח הנפוץ במבחן כותב $\frac{1}{\limsup a_n}$ — אבל חלוקה הופכת מקסימום למינימום (בדומה ל-$\limsup(-a_n) = -\liminf a_n$).`
      },
      {
        id: 'tf_21',
        shortTitle: String.raw`$a < b$ לכל $a \in A, b \in B \implies \sup A < \sup B$`,
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 6ב',
        topic: 'חסמים ו-sup/inf',
        isTrue: false,
        statement: String.raw`יהיו $A, B \subseteq \mathbb{R}$ קבוצות לא ריקות וחסומות מלמעלה. אם לכל $a \in A$ ולכל $b \in B$ מתקיים $a < b$, אז $\sup A < \sup B$.`,
        hint: String.raw`נסו קבוצה $A$ שאין לה מקסימום, וקבוצה $B$ שמכילה את הסופרמום של $A$.`,
        explanation: String.raw`ניקח $A = (0, 1)$ ו-$B = \{1\}$. לכל $a \in A$ ולכל $b \in B$ מתקיים $a < 1 = b$, אך $\sup A = 1 = \sup B$ (לא אי-שוויון חזק).`,
        trap: String.raw`במעבר לסופרמום או לגבול, אי-שוויון חזק ($<$) תמיד יכול להפוך לשוויון ($\le$).`
      },
      {
        id: 'tf_22',
        shortTitle: String.raw`לכל $a \in A$ קיים $q < 1$ עם $a < q \implies \sup A < 1$`,
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 6ד',
        topic: 'חסמים ו-sup/inf',
        isTrue: false,
        statement: String.raw`תהי $A \subseteq \mathbb{R}$ קבוצה לא ריקה וחסומה מלמעלה. אם לכל $a \in A$ קיים $q < 1$ כך ש-$a < q$, אז $\sup A < 1$.`,
        hint: String.raw`שימו לב לסדר הכמתים: האם $q$ קבוע לכל הקבוצה, או שמותר לבחור $q$ אחר לכל $a$?`,
        explanation: String.raw`ניקח $A = (0, 1)$. לכל $a \in A$ ניתן לבחור $q = \frac{a + 1}{2} < 1$ ואכן $a < q$, אך $\sup A = 1$.`,
        trap: String.raw`סדר הכמתים קריטי: ״לכל $a$ קיים $q < 1$״ שקול בסך הכול ל-$a < 1$ לכל $a \in A$. רק ״קיים $q < 1$ כך שלכל $a \in A$ מתקיים $a \le q$״ גורר $\sup A \le q < 1$.`
      },
      {
        id: 'tf_23',
        shortTitle: String.raw`$\frac{a_n}{1 + a_n^2}$ מתכנסת $\implies a_n$ מתכנסת`,
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 4ג',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: false,
        statement: String.raw`אם הסדרה $\frac{a_n}{1 + a_n^2}$ מתכנסת, אז בהכרח $a_n$ מתכנסת.`,
        hint: String.raw`הציבו $x$ ו-$\frac{1}{x}$ בביטוי $\frac{x}{1+x^2}$ — מה תקבלו?`,
        explanation: String.raw`שימו לב שלכל $x \neq 0$, הביטוי $\frac{x}{1+x^2}$ מקבל אותו ערך ב-$x$ וב-$\frac{1}{x}$. לכן ניקח $a_{2k} = 2$ ו-$a_{2k-1} = \frac{1}{2}$: מתקיים $\frac{a_n}{1+a_n^2} = \frac{2}{5}$ לכל $n$ (מתכנסת), אך $a_n$ אינה מתכנסת.`,
        trap: String.raw`כשהביטוי אינו חד-חד-ערכי (כאן סימטרי תחת $x \mapsto \frac{1}{x}$), אפשר להחליף בין שני ערכים שונים בלי שהביטוי ישתנה.`
      },
      {
        id: 'tf_24',
        shortTitle: String.raw`$b_n = a_n^2 - 2a_n$ מתכנסת $\implies a_n$ חסומה`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 22א',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: true,
        statement: String.raw`יהיו $a_n, b_n$ סדרות המקיימות $b_n = a_n^2 - 2a_n$. אם $b_n$ מתכנסת, אז $a_n$ חסומה.`,
        hint: String.raw`השלימו לריבוע: $a_n^2 - 2a_n = (a_n - 1)^2 - 1$.`,
        explanation: String.raw`כיוון ש-$b_n$ מתכנסת, היא חסומה: קיים $M > 0$ כך ש-$\lvert b_n \rvert \le M$ לכל $n$.<br>מהשלמה לריבוע: $(a_n - 1)^2 = b_n + 1 \le M + 1$, ולכן $\lvert a_n - 1 \rvert \le \sqrt{M + 1}$.<br>מכאן $a_n$ חסומה.`,
        trap: String.raw`שימו לב: $a_n$ חייבת להיות <strong>חסומה</strong>, אך אינה חייבת להתכנס! (למשל $a_n = 1 + 2(-1)^n$ נותנת $b_n = 3$ קבועה).`
      },
      {
        id: 'tf_25',
        shortTitle: String.raw`$\frac{a_n}{b_n} \to 2 \implies \lvert a_n - 2b_n \rvert \to 0$`,
        exam: 'גיליון 3',
        examRef: 'שאלה 2ג',
        hwSubmission: true,
        topic: 'גבולות, הגדרה ואריתמטיקה',
        isTrue: false,
        statement: String.raw`אם $b_n \neq 0$ לכל $n \in \mathbb{N}$ וגם $\lim_{n\to\infty} \frac{a_n}{b_n} = 2$, אז לכל $\varepsilon > 0$ קיים $N \in \mathbb{N}$ כך שלכל $n > N$ מתקיים $\lvert a_n - 2b_n \rvert < \varepsilon$.`,
        hint: String.raw`המסקנה שקולה ל-$\lvert a_n - 2b_n \rvert \to 0$. מה קורה אם $b_n$ אינה חסומה (כמו $b_n = n$)?`,
        explanation: String.raw`ניקח $b_n = n$ ו-$a_n = 2n + 1$. מתקיים $b_n \neq 0$ ו-$\frac{a_n}{b_n} = 2 + \frac{1}{n} \to 2$, אך $\lvert a_n - 2b_n \rvert = 1$ לכל $n$, ולכן עבור $\varepsilon = \frac{1}{2}$ אין $N$ מתאים.`,
        trap: String.raw`מיחס ששואף ל-$2$ מסיקים $\lvert \frac{a_n}{b_n} - 2 \rvert \to 0$, כלומר $\frac{\lvert a_n - 2b_n \rvert}{\lvert b_n \rvert} \to 0$ — מכפלה ב-$b_n \to \infty$ יוצרת אי-ודאות $0 \cdot \infty$!`
      },
      {
        id: 'tf_26',
        shortTitle: String.raw`$\limsup(b_n - a_n) \le 0 \implies b_n \le a_n$ החל ממקום מסוים`,
        exam: 'גיליון 5',
        examRef: 'שאלה 3ה',
        hwSubmission: true,
        topic: 'limsup/liminf ותנאי קושי',
        isTrue: false,
        statement: String.raw`יהיו $a_n, b_n$ סדרות חסומות. אם $\limsup_{n\to\infty}(b_n - a_n) \le 0$, אז קיים $N \in \mathbb{N}$ כך שלכל $n > N$ מתקיים $b_n \le a_n$.`,
        hint: String.raw`מה קורה כש-$\limsup(b_n - a_n) = 0$ אך $b_n - a_n$ שואפת ל-$0$ מלמעלה?`,
        explanation: String.raw`ניקח $a_n = 0$ ו-$b_n = \frac{1}{n}$. אז $\limsup_{n\to\infty}(b_n - a_n) = 0 \le 0$, אך לכל $n \in \mathbb{N}$ מתקיים $b_n = \frac{1}{n} > 0 = a_n$.`,
        trap: String.raw`מעבר לגבול (או ל-$\limsup$) אינו שומר על אי-שוויון חלש בכיוון ההפוך: $\limsup(b_n - a_n) \le 0$ מאפשר ש-$b_n - a_n$ תהיה חיובית קטנה השואפת ל-$0$ (כדי להכריח $b_n \le a_n$ החל ממקום מסוים צריך $< 0$ חזק).`
      },
      {
        id: 'tf_27',
        shortTitle: String.raw`$\sup A = \inf B \implies A \cap B$ מכילה איבר יחיד`,
        exam: 'גיליון 2',
        examRef: 'שאלה 8ג',
        topic: 'חסמים ו-sup/inf',
        isTrue: false,
        statement: String.raw`יהיו $A, B \subseteq \mathbb{R}$ קבוצות לא ריקות וחסומות. אם $\sup A = \inf B$, אז $A \cap B$ מכילה בדיוק איבר אחד.`,
        hint: String.raw`מה קורה כשנקודת הגבול המשותפת אינה שייכת לא ל-$A$ ולא ל-$B$?`,
        explanation: String.raw`ניקח $A = (0, 1)$ ו-$B = (1, 2)$. שתיהן לא ריקות וחסומות, ומתקיים $\sup A = 1 = \inf B$, אך $A \cap B = \emptyset$ (אין אף איבר משותף).`,
        trap: String.raw`שוויון $\sup A = \inf B$ רק מבטיח שהקבוצות "נוגעות" בנקודה אחת; החיתוך שלהן מכיל את הנקודה הזו רק אם היא שייכת לשתיהן.`
      },
      {
        id: 'tf_28',
        shortTitle: String.raw`$A$ אינסופית ללא מינימום $\implies$ אינה חסומה`,
        exam: 'גיליון 2',
        examRef: 'שאלה 8ב',
        topic: 'חסמים ו-sup/inf',
        isTrue: false,
        statement: String.raw`אם $A \subseteq \mathbb{R}$ קבוצה אינסופית ואין לה איבר מינימלי, אז $A$ אינה חסומה.`,
        hint: String.raw`חשבו על הקבוצה הפשוטה ביותר בין $0$ ל-$1$ שמתקרבת ל-$0$ מבלי להגיע אליו.`,
        explanation: String.raw`ניקח $A = (0, 1)$. זו קבוצה אינסופית וחסומה (לכל $x \in A$, $0 < x < 1$), ואין לה איבר מינימלי כי לכל $x \in (0, 1)$ מתקיים $\frac{x}{2} \in (0, 1)$ ו-$\frac{x}{2} < x$.`,
        trap: String.raw`קבוצה סופית ולא ריקה תמיד יש לה מקסימום ומינימום, אבל קבוצה אינסופית יכולה להיות חסומה ועדיין בלי מינימום (כשהאינפימום אינו בקבוצה).`
      }
    ];

    // =========================================================================
    // 4. MODE 2 DATA — 14 PAST-EXAM MULTIPLE-CHOICE QUESTIONS
    // =========================================================================
    const MCQ_CARDS = [
      {
        id: 'mcq_01',
        shortTitle: String.raw`מציאת פרמטר $a$ בגבול $e$`,
        exam: 'טכניון חורף 2026',
        examRef: 'שאלה 2',
        points: '12 נק׳',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        prompt: String.raw`אם נתון כי:`,
        mathBlock: String.raw`$$\lim_{n\to\infty} \frac{2^{2n+1}(2n - a)^{2n}}{(4n + 3)^{2n}} = 2e^2$$`,
        promptAfter: String.raw`אז:`,
        options: [
          { letter: 'א', text: String.raw`$a = -\frac{3}{2}$` },
          { letter: 'ב', text: String.raw`$a = -\frac{5}{2}$` },
          { letter: 'ג', text: String.raw`$a = -\frac{1}{2}$` },
          { letter: 'ד', text: String.raw`$a = -\frac{7}{2}$` }
        ],
        correctIndex: 3,
        hint: String.raw`הוציאו גורם $2$ מהחזקה $2^{2n+1} = 2 \cdot 2^{2n}$ והכניסו את $2^{2n}$ לתוך הסוגריים $(2n-a)^{2n}$ כדי לקבל $(4n-2a)^{2n}$.`,
        solution: String.raw`נכתוב $2^{2n+1} = 2 \cdot 2^{2n}$ ונאחד חזקות:
$$\frac{2^{2n+1}(2n-a)^{2n}}{(4n+3)^{2n}} = 2\left(\frac{4n - 2a}{4n + 3}\right)^{2n} = 2\left(1 + \frac{-2a - 3}{4n + 3}\right)^{2n}$$
כיוון ש-$\frac{2n(-2a-3)}{4n+3} \to \frac{-2a-3}{2}$, הגבול הוא $2e^{\frac{-2a-3}{2}}$.<br>נשווה ל-$2e^2$:
$$\frac{-2a - 3}{2} = 2 \implies -2a - 3 = 4 \implies a = -\frac{7}{2}.$$`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`נותן מעריך $\frac{3-3}{2} = 0$, כלומר גבול $2$.` },
          { letter: 'ב', ok: false, text: String.raw`נותן מעריך $\frac{5-3}{2} = 1$, כלומר גבול $2e$.` },
          { letter: 'ג', ok: false, text: String.raw`נותן מעריך $\frac{1-3}{2} = -1$, כלומר גבול $2e^{-1}$.` },
          { letter: 'ד', ok: true, text: String.raw`נכון! נותן מעריך $\frac{7-3}{2} = 2$, כלומר גבול $2e^2$.` }
        ]
      },
      {
        id: 'mcq_02',
        shortTitle: String.raw`תכונות $\limsup$ ו-$\liminf$ של סדרות חסומות`,
        exam: 'טכניון חורף 2026',
        examRef: 'שאלה 5',
        points: '12 נק׳',
        topic: 'limsup/liminf ותנאי קושי',
        prompt: String.raw`יהיו $\{a_n\}_{n=1}^\infty, \{b_n\}_{n=1}^\infty$ סדרות חסומות. סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`אם $a_n, b_n$ סדרות חיוביות אז $\limsup (a_n \cdot b_n) = (\limsup a_n) \cdot (\limsup b_n)$.` },
          { letter: 'ב', text: String.raw`אם $\limsup (a_n + b_n) = \limsup a_n + \limsup b_n$ וגם $\liminf (a_n + b_n) = \liminf a_n + \liminf b_n$, אז $a_n, b_n$ סדרות מתכנסות.` },
          { letter: 'ג', text: String.raw`אם $\limsup a_n < \limsup b_n$ אז קיים $N$ כך שאם $n > N$ אז $a_n < b_n$.` },
          { letter: 'ד', text: String.raw`אם $\limsup \lvert a_n - b_n \rvert = 0$ אז: $a_n$ מתכנסת אם ורק אם $b_n$ מתכנסת.` }
        ],
        correctIndex: 3,
        hint: String.raw`בדקו מה קורה ל-$\lvert a_n - b_n \rvert \ge 0$ כאשר ה-$\limsup$ שלה הוא $0$, ונסו להפיל את (ב) עם $a_n = b_n = (-1)^n$.`,
        solution: String.raw`כיוון ש-$\lvert a_n - b_n \rvert \ge 0$, מתקיים:<br>$0 \le \liminf \lvert a_n - b_n \rvert \le \limsup \lvert a_n - b_n \rvert = 0$, ולכן $\lim_{n\to\infty} (a_n - b_n) = 0$.<br>אם $a_n \to L$, אז $b_n = a_n - (a_n - b_n) \to L$.<br>באופן סימטרי, אם $b_n$ מתכנסת אז גם $a_n$ מתכנסת.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`לא נכון: $a_n = 1,2,1,2,\dots$ ו-$b_n = 2,1,2,1,\dots$ נותנות $\limsup(a_n b_n) = 2 \neq 4$.` },
          { letter: 'ב', ok: false, text: String.raw`לא נכון: $a_n = b_n = (-1)^n$ מקיימות $2 = 1+1$ וגם $-2 = -1-1$, אך אינן מתכנסות.` },
          { letter: 'ג', ok: false, text: String.raw`לא נכון: $a_n = 0$ ו-$b_n = (-1)^n$ מקיימות $0 < 1$, אך $b_{2k-1} = -1 < 0 = a_{2k-1}$.` },
          { letter: 'ד', ok: true, text: String.raw`נכון! $\limsup \lvert a_n - b_n \rvert = 0 \iff a_n - b_n \to 0$.` }
        ]
      },
      {
        id: 'mcq_03',
        shortTitle: String.raw`מציאת פרמטר $a$ בהפרש שורשים`,
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 2',
        points: '10 נק׳',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        prompt: String.raw`אם נתון כי:`,
        mathBlock: String.raw`$$\lim_{n\to\infty} \left(\sqrt{n^2 + a \cdot n + 2} - \sqrt{n^2 + n + 1}\right) = \frac{1}{2}$$`,
        promptAfter: String.raw`אז:`,
        options: [
          { letter: 'א', text: String.raw`$a = 2$` },
          { letter: 'ב', text: String.raw`$a = 3$` },
          { letter: 'ג', text: String.raw`$a = 4$` },
          { letter: 'ד', text: String.raw`$a = 1$` }
        ],
        correctIndex: 0,
        hint: String.raw`הכפילו בצמוד וחלקו מונה ומכנה ב-$n$. מהו המקדם של $n$ במונה ובמכנה?`,
        solution: String.raw`נכפיל בצמוד:
$$\frac{(n^2 + an + 2) - (n^2 + n + 1)}{\sqrt{n^2 + an + 2} + \sqrt{n^2 + n + 1}} = \frac{(a - 1)n + 1}{\sqrt{n^2 + an + 2} + \sqrt{n^2 + n + 1}}$$
נחלק מונה ומכנה ב-$n$ ונקבל שהגבול הוא $\frac{a - 1}{1 + 1} = \frac{a - 1}{2}$.<br>מהשוואה ל-$\frac{1}{2}$ נקבל $a - 1 = 1$, כלומר $a = 2$.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון! $\frac{2 - 1}{2} = \frac{1}{2}$.` },
          { letter: 'ב', ok: false, text: String.raw`נותן $\frac{3-1}{2} = 1$.` },
          { letter: 'ג', ok: false, text: String.raw`נותן $\frac{4-1}{2} = \frac{3}{2}$.` },
          { letter: 'ד', ok: false, text: String.raw`נותן $\frac{1-1}{2} = 0$.` }
        ]
      },
      {
        id: 'mcq_04',
        shortTitle: String.raw`חישוב בזק של גבול $e$ עם חזקות $2n$`,
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 3',
        points: '10 נק׳',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        prompt: String.raw`הגבול הבא הוא:`,
        mathBlock: String.raw`$$\lim_{n\to\infty} \frac{2^{2n+1}(2n - 1)^{2n}}{(4n + 3)^{2n}}$$`,
        options: [
          { letter: 'א', text: String.raw`$2e^{-4}$` },
          { letter: 'ב', text: String.raw`אינו קיים` },
          { letter: 'ג', text: String.raw`$2\sqrt{e^{-5}}$` },
          { letter: 'ד', text: String.raw`$\infty$` },
          { letter: 'ה', text: String.raw`$2e^{-10}$` }
        ],
        correctIndex: 2,
        hint: String.raw`אחרי איחוד החזקות, מה מתקבל כשמחסירים $1$ מהבסיס החדש?`,
        solution: String.raw`נוציא גורם $2$ ונאחד את החזקות כדי לקבל בסיס מהצורה $1+\frac1{c_n}$.
$$
\frac{2^{2n+1}(2n-1)^{2n}}{(4n+3)^{2n}}
=2\left(\frac{4n-2}{4n+3}\right)^{2n}
=2\left(1-\frac5{4n+3}\right)^{2n}.
$$
נבחר $c_n=-\frac{4n+3}{5}\to-\infty$. לפי הכללת $e$, מתקיים $\left(1+\frac1{c_n}\right)^{c_n}\to e$.<br>נכתוב את החזקה כ-$\left[\left(1+\frac1{c_n}\right)^{c_n}\right]^{2n/c_n}$. המעריך החיצוני $2n/c_n=-\frac{10n}{4n+3}$ שואף ל-$-\frac52$. לפי אריתמטיקת חזקות, הגבול הוא $2e^{-5/2}=2\sqrt{e^{-5}}$, תשובה ג׳.`,
        breakdown: [
          { letter: 'ה', ok: false, text: String.raw`המעריך החיצוני הוא $-\frac{10n}{4n+3}$. בחלוקה ב-$n$ מתקבל במכנה $4+\frac3n$, ולכן המעריך שואף ל-$-\frac52$.` }
        ]
      },
      {
        id: 'mcq_05',
        shortTitle: String.raw`קיום $\lim a_n^4$ יחד עם $\limsup a_n \le 0$`,
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 4',
        points: '10 נק׳',
        topic: 'limsup/liminf ותנאי קושי',
        prompt: String.raw`תהי $\{a_n\}_{n=1}^\infty$ סדרה. סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`אם $\lim_{n\to\infty} a_n^4$ קיים וגם $\limsup a_n \le 0$, אז $\lim_{n\to\infty} a_n$ קיים.` },
          { letter: 'ב', text: String.raw`אם $a_n > 1$ לכל אינדקס $n$ וגם $a_n^{b_n}$ מתכנסת, אז לפחות אחת מהסדרות $a_n, b_n$ מתכנסת.` },
          { letter: 'ג', text: String.raw`אם $\frac{a_n}{1 + a_n^2}$ מתכנסת אז $a_n$ מתכנסת.` },
          { letter: 'ד', text: String.raw`אם $\lim_{n\to\infty} a_n = 0$ וגם $a_n > 0$ לכל אינדקס $n$, אז $a_n$ סדרה יורדת.` }
        ],
        correctIndex: 0,
        hint: String.raw`אם $a_n^4 \to L \ge 0$, אילו ערכים בכלל יכולים להיות גבולות חלקיים של $a_n$?`,
        solution: String.raw`נסמן $\lim a_n^4 = L \ge 0$.<br>אז $\lvert a_n \rvert = \sqrt[4]{a_n^4} \to \sqrt[4]{L}$, ולכן $a_n$ חסומה והגבולות החלקיים האפשריים היחידים שלה הם $+\sqrt[4]{L}$ ו-$-\sqrt[4]{L}$.<br>אם $L = 0$, אז $a_n \to 0$.<br>אם $L > 0$, כיוון ש-$\limsup a_n \le 0$, הערך החיובי $+\sqrt[4]{L}$ נפסל.<br>לכן הגבול החלקי היחיד הוא $-\sqrt[4]{L}$, כלומר $a_n \to -\sqrt[4]{L}$.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון! נותר רק גבול חלקי יחיד (אי-חיובי) לסדרה חסומה.` },
          { letter: 'ב', ok: false, text: String.raw`דוגמה נגדית: $a_{2k}=2, a_{2k-1}=4$ ו-$b_{2k}=2, b_{2k-1}=1$ נותנות $a_n^{b_n} = 4$.` },
          { letter: 'ג', ok: false, text: String.raw`דוגמה נגדית: $a_{2k}=2, a_{2k-1}=\frac{1}{2}$ נותנות $\frac{a_n}{1+a_n^2} = \frac{2}{5}$.` },
          { letter: 'ד', ok: false, text: String.raw`דוגמה נגדית: $a_{2k} = \frac{1}{k}$ ו-$a_{2k-1} = \frac{1}{k^2}$ (חיובית ושואפת ל-$0$ אך לא מונוטונית).` }
        ]
      },
      {
        id: 'mcq_06',
        shortTitle: String.raw`אינדקסים $n_k \to \infty$ (לא בהכרח עולים ממש)`,
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 5',
        points: '10 נק׳',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        prompt: String.raw`יהיו $\{a_n\}_{n=1}^\infty, \{b_n\}_{n=1}^\infty$ סדרות. סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`אם $\lim_{n\to\infty} a_n^n = 0$ אז $a_n$ סדרה מתכנסת.` },
          { letter: 'ב', text: String.raw`אם $\lim_{n\to\infty} a_n = L$ אז לכל סדרה של אינדקסים $\{n_k\}_{k=1}^\infty$ השואפת לאינסוף מתקיים $\lim_{k\to\infty} a_{n_k} = L$.` },
          { letter: 'ג', text: String.raw`אם $a_n < b_n$ לכל $n \ge 1$ וגם $b_n$ סדרה עולה ממש וגם $a_n, b_n$ מתכנסות, אז $\lim_{n\to\infty} a_n < \lim_{n\to\infty} b_n$.` },
          { letter: 'ד', text: String.raw`אם $a_n > 0$ לכל $n \ge 1$ וגם $\sqrt[n]{a_n^2} < 1$ לכל $n \ge 1$, אז $\lim_{n\to\infty} a_n = 0$.` }
        ],
        correctIndex: 1,
        hint: String.raw`בדקו לפי הגדרת הגבול את (ב): אם $n_k \to \infty$, האם $n_k > N$ לכל $k$ מספיק גדול?`,
        solution: String.raw`יהי $\varepsilon > 0$.<br>כיוון ש-$a_n \to L$, קיים $N$ כך שלכל $n > N$ מתקיים $\lvert a_n - L \rvert < \varepsilon$.<br>כיוון ש-$n_k \to \infty$, קיים $K$ כך שלכל $k > K$ מתקיים $n_k > N$.<br>לכן לכל $k > K$ מתקיים $\lvert a_{n_k} - L \rvert < \varepsilon$ (אין צורך ש-$n_k$ תהיה עולה ממש!).`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`דוגמה נגדית: $a_{2k} = \frac{1}{2}, a_{2k-1} = \frac{1}{3}$. אז $0 \le a_n^n \le (\frac{1}{2})^n \to 0$ אך $a_n$ לא מתכנסת.` },
          { letter: 'ב', ok: true, text: String.raw`נכון! נובע ישירות מהגדרת הגבול ומהגדרת $n_k \to \infty$.` },
          { letter: 'ג', ok: false, text: String.raw`דוגמה נגדית: $a_n = 1 - \frac{2}{n}$ ו-$b_n = 1 - \frac{1}{n}$. שתיהן עולות ממש, $a_n < b_n$, וגבולן המשותף $1$.` },
          { letter: 'ד', ok: false, text: String.raw`עבור $a_n=\frac12$ מתקיים $a_n>0$ וגם $\sqrt[n]{a_n^2}=\sqrt[n]{\frac14}<1$ לכל $n$. הסדרה קבועה וגבולה $\frac12$.` }
        ]
      },
      {
        id: 'mcq_07',
        shortTitle: String.raw`אי-שוויונות בין $\sup A$ ו-$\sup B$`,
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 6',
        points: '10 נק׳',
        topic: 'חסמים ו-sup/inf',
        prompt: String.raw`יהיו $A, B$ קבוצות לא ריקות וחסומות מלמעלה. סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`אם לכל $a \in A$ קיים $b \in B$ עבורו $a < b$, אז $\sup A \le \sup B$.` },
          { letter: 'ב', text: String.raw`אם לכל $a \in A$ ולכל $b \in B$ מתקיים $a < b$, אז $\sup A < \sup B$.` },
          { letter: 'ג', text: String.raw`אם קיים $a \in A$ עבורו $b < a$ לכל $b \in B$, אז $\sup B < \sup A$.` },
          { letter: 'ד', text: String.raw`אם לכל $a \in A$ קיים $q < 1$ עבורו $a < q$, אז $\sup A < 1$.` }
        ],
        correctIndex: 0,
        hint: String.raw`השוו בין $a < b \le \sup B$ לבין הגדרת הסופרמום כחסם העליון הקטן ביותר.`,
        solution: String.raw`לכל $a \in A$ קיים $b \in B$ כך ש-$a < b \le \sup B$.<br>לכן $\sup B$ הוא חסם מלעיל של הקבוצה $A$.<br>כיוון ש-$\sup A$ הוא החסם מלעיל הקטן ביותר של $A$, נובע $\sup A \le \sup B$.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון! $\sup B$ חוסם את $A$ מלמעלה ולכן $\sup A \le \sup B$.` },
          { letter: 'ב', ok: false, text: String.raw`דוגמה נגדית: $A = (0, 1), B = \{1\}$ (יוצא $\sup A = \sup B = 1$).` },
          { letter: 'ג', ok: false, text: String.raw`דוגמה נגדית: $A = \{1\}, B = (0, 1)$ (שוב $\sup B = \sup A = 1$).` },
          { letter: 'ד', ok: false, text: String.raw`דוגמה נגדית: $A = (0, 1)$ עם $q = \frac{a+1}{2} < 1$, אך $\sup A = 1$.` }
        ]
      },
      {
        id: 'mcq_08',
        shortTitle: String.raw`סדרה רקורסיבית $a_{n+1} = \frac{a_n^2}{3} + \frac{2}{3}$`,
        exam: 'טכניון חורף 2023',
        examRef: 'שאלה 1',
        points: '10 נק׳',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        prompt: String.raw`נתונה הסדרה $a_1 = 3,\; a_{n+1} = \frac{a_n^2}{3} + \frac{2}{3}$. סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`לכל אינדקס $N$ קיים $n > N$ עבורו $a_n < a_N$.` },
          { letter: 'ב', text: String.raw`הסדרה מתכנסת לגבול $L = 1$.` },
          { letter: 'ג', text: String.raw`הסדרה מתכנסת במובן הרחב.` },
          { letter: 'ד', text: String.raw`הסדרה מתכנסת לגבול $L = 2$.` }
        ],
        correctIndex: 2,
        hint: String.raw`חשבו את $a_2$ והשוו ל-$a_1 = 3$. מהם הערכים המועמדים לגבול סופי?`,
        solution: String.raw`מתקיים $a_2 = \frac{9+2}{3} = \frac{11}{3} > 3 = a_1$.<br>באינדוקציה הסדרה עולה ממש, כי $a_{n+1} \ge a_n \ge 3 > 0 \implies a_{n+2} = \frac{a_{n+1}^2+2}{3} \ge \frac{a_n^2+2}{3} = a_{n+1}$.<br>כל סדרה מונוטונית מתכנסת במובן הרחב!<br>הערכים המועמדים לגבול סופי הם פתרונות $L = \frac{L^2+2}{3}$, כלומר $L = 1, 2$ — שניהם קטנים מ-$a_1 = 3$ ולכן נפסלים.<br>מכאן $\lim_{n\to\infty} a_n = \infty$, כלומר הסדרה מתכנסת במובן הרחב.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`לא נכון: הסדרה עולה ממש, ולכן $a_n > a_N$ לכל $n > N$.` },
          { letter: 'ב', ok: false, text: String.raw`נפסל: $a_n \ge 3$ לכל $n$, ולכן $L \ge 3$.` },
          { letter: 'ג', ok: true, text: String.raw`נכון! הסדרה מונוטונית עולה ושואפת ל-$\infty$, כלומר מתכנסת במובן הרחב.` },
          { letter: 'ד', ok: false, text: String.raw`נפסל: $2 < 3 = a_1$.` }
        ]
      },
      {
        id: 'mcq_09',
        shortTitle: String.raw`קיום $\lim a_n^2$ יחד עם $\liminf a_n \ge 0$`,
        exam: 'טכניון חורף 2023',
        examRef: 'שאלה 4',
        points: '10 נק׳',
        topic: 'limsup/liminf ותנאי קושי',
        prompt: String.raw`סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`אם $\lim_{n\to\infty} a_n^2$ קיים וגם $\liminf a_n \ge 0$, אז $\lim_{n\to\infty} a_n$ קיים.` },
          { letter: 'ב', text: String.raw`אם $\lim_{n\to\infty} \frac{a_n}{1 + \lvert a_n \rvert}$ קיים, אז $\lim_{n\to\infty} a_n$ קיים.` },
          { letter: 'ג', text: String.raw`אם $a_n, b_n$ חסומות וגם $a_n^{b_n}$ מתכנסת, אז גם $a_n, b_n$ מתכנסות.` },
          { letter: 'ד', text: String.raw`אם $a_n^n \to \infty$ אז $a_n \to \infty$.` }
        ],
        correctIndex: 0,
        hint: String.raw`אם $0 \le \liminf a_n < \limsup a_n$, העלו בריבוע את שני הצדדים וראו מה קורה ל-$a_n^2$.`,
        solution: String.raw`כיוון ש-$a_n^2 \to L \ge 0$, הסדרה $\lvert a_n \rvert = \sqrt{a_n^2} \to \sqrt{L}$ ולכן $a_n$ חסומה.<br>נניח בשלילה כי $a_n$ לא מתכנסת; אז $0 \le \liminf a_n < \limsup a_n$.<br>מהעלאה בריבוע נקבל $(\liminf a_n)^2 < (\limsup a_n)^2$ — כלומר ל-$a_n^2$ יש שני גבולות חלקיים שונים, בסתירה להתכנסות $a_n^2$.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון! על $[0, \infty)$ הפונקציה $t \mapsto t^2$ עולה ממש, ולכן אי אפשר ששני גבולות חלקיים אי-שליליים יקבלו אותו ריבוע.` },
          { letter: 'ב', ok: false, text: String.raw`דוגמה נגדית: $a_n = n$. אז $\frac{n}{1+n} \to 1$, אך $a_n \to \infty$ (אין גבול סופי).` },
          { letter: 'ג', ok: false, text: String.raw`דוגמה נגדית: $a_{2k}=2, a_{2k-1}=\frac{1}{2}$ ו-$b_{2k}=1, b_{2k-1}=-1$ נותנות $a_n^{b_n} = 2$.` },
          { letter: 'ד', ok: false, text: String.raw`דוגמה נגדית: $a_n = 2$ (קבועה). אז $2^n \to \infty$, אך $a_n \to 2 \neq \infty$.` }
        ]
      },
      {
        id: 'mcq_10',
        shortTitle: String.raw`סדרה רקורסיבית $a_{n+1} = 3 - \frac{2}{a_n}$`,
        exam: 'טכניון סימולציה 2023',
        examRef: 'שאלה 1',
        points: '10 נק׳',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        prompt: String.raw`נתונה הסדרה $a_1 = \frac{3}{2},\; a_{n+1} = 3 - \frac{2}{a_n}$ לכל $n \ge 1$. בחרו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`הגבול $\lim_{n\to\infty} a_n$ קיים וגדול מ-$\frac{3}{2}$.` },
          { letter: 'ב', text: String.raw`הגבול $\lim_{n\to\infty} a_n$ קיים וקטן או שווה ל-$\frac{3}{2}$.` },
          { letter: 'ג', text: String.raw`הגבול $\lim_{n\to\infty} a_n$ אינו קיים אך קיים במובן הרחב.` },
          { letter: 'ד', text: String.raw`הגבול $\lim_{n\to\infty} a_n$ אינו קיים במובן הרחב.` }
        ],
        correctIndex: 0,
        hint: String.raw`חשבו את $a_2$ ואת הערכים המועמדים לגבול מ-$L = 3 - \frac{2}{L}$, וראו לאן הסדרה נעה.`,
        solution: String.raw`נמצא מועמדים לגבול: $L = 3 - \frac{2}{L} \implies L^2 - 3L + 2 = 0 \implies L = 1, 2$.<br>נחשב $a_2 = 3 - \frac{4}{3} = \frac{5}{3} > \frac{3}{2} = a_1$.<br>באינדוקציה $1 < a_n < 2$ לכל $n$ (אם $1 < a_n < 2$ אז $1 < \frac{2}{a_n} < 2 \implies 1 < 3 - \frac{2}{a_n} < 2$).<br>בנוסף $a_{n+1} - a_n = \frac{(2 - a_n)(a_n - 1)}{a_n} > 0$, ולכן הסדרה עולה ממש וחסומה מלעיל ע״י $2$.<br>מכאן היא מתכנסת ל-$L = 2 > \frac{3}{2}$.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון! הסדרה עולה מ-$\frac{3}{2}$ ומתכנסת ל-$2 > \frac{3}{2}$.` },
          { letter: 'ב', ok: false, text: String.raw`לא נכון: הסדרה עולה ממש החל מ-$\frac{3}{2}$.` },
          { letter: 'ג', ok: false, text: String.raw`הגבול סופי ($2$), לא אינסופי.` },
          { letter: 'ד', ok: false, text: String.raw`הגבול קיים וסופי.` }
        ]
      },
      {
        id: 'mcq_11',
        shortTitle: String.raw`נתון $a_n^4 \to 1$ ובולצאנו-ויירשטראס`,
        exam: 'טכניון אביב 2023',
        examRef: 'שאלה 3',
        points: '8 נק׳',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        prompt: String.raw`תהי $a_n$ סדרה המקיימת $\lim_{n\to\infty} a_n^4 = 1$. בחרו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`$\lim_{n\to\infty} a_n = 1$ או $\lim_{n\to\infty} a_n = -1$.` },
          { letter: 'ב', text: String.raw`$\lim_{n\to\infty} a_n^{4n} = 1$.` },
          { letter: 'ג', text: String.raw`תהי $b_n$ סדרה חסומה. לסדרה $a_n(b_n^4 - 1)$ יש תת-סדרה מתכנסת (לגבול סופי).` },
          { letter: 'ד', text: String.raw`תהי $b_n$ סדרה כך ש-$\lim_{n\to\infty} b_n(a_n^4 - 1) = 0$, אז ל-$b_n$ יש תת-סדרה מתכנסת (לגבול סופי).` }
        ],
        correctIndex: 2,
        hint: String.raw`מה נובע מ-$a_n^4 \to 1$ לגבי חסימות של $a_n$? ואיזה משפט מבטיח תת-סדרה מתכנסת לכל סדרה חסומה?`,
        solution: String.raw`כיוון ש-$a_n^4 \to 1$, הסדרה $a_n^4$ חסומה ולכן גם $a_n$ חסומה.<br>נתון ש-$b_n$ חסומה, ולכן גם $b_n^4 - 1$ חסומה.<br>מכפלת שתי סדרות חסומות היא סדרה חסומה, ולכן לפי משפט בולצאנו-ויירשטראס לסדרה $a_n(b_n^4 - 1)$ יש תת-סדרה מתכנסת לגבול סופי.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`דוגמה נגדית: $a_n = (-1)^n$ מקיימת $a_n^4 = 1 \to 1$, אך אין לה גבול.` },
          { letter: 'ב', ok: false, text: String.raw`דוגמה נגדית: $a_n = \sqrt[4]{1 + \frac{1}{n}}$ מקיימת $a_n^4 \to 1$, אך $a_n^{4n} = (1+\frac{1}{n})^n \to e \neq 1$.` },
          { letter: 'ג', ok: true, text: String.raw`נכון! $a_n(b_n^4 - 1)$ חסומה ולכן קיימת ת״ס מתכנסת לפי בולצאנו-ויירשטראס.` },
          { letter: 'ד', ok: false, text: String.raw`דוגמה נגדית: $a_n = 1$ ו-$b_n = n$. אז $b_n(a_n^4 - 1) = 0 \to 0$, אך ל-$b_n = n$ אין ת״ס מתכנסת לגבול סופי.` }
        ]
      },
      {
        id: 'mcq_12',
        shortTitle: String.raw`תתי-סדרות מתכנסות של $a_n$, $b_n$ ושל סכומן`,
        exam: 'ת״א חורף 2026',
        examRef: 'שאלה 1',
        points: '10 נק׳',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        prompt: String.raw`נתון כי ל-$a_n$ יש תת-סדרה שמתכנסת ל-$1$ וכי ל-$b_n$ יש תת-סדרה שמתכנסת ל-$2$. אז:`,
        options: [
          { letter: 'א', text: String.raw`לסדרה $a_n + b_n$ יש תת-סדרה שמתכנסת ל-$3$.` },
          { letter: 'ב', text: String.raw`אם לסדרה $a_n + b_n$ אין תת-סדרה שמתכנסת ל-$3$, אז $a_n$ אינה מתכנסת.` },
          { letter: 'ג', text: String.raw`אם $a_n \le 1$ לכל $n$ אז $\lim_{n\to\infty} a_n = 1$.` },
          { letter: 'ד', text: String.raw`לא ייתכן כי $\lim_{n\to\infty} (a_n + b_n) = \infty$.` }
        ],
        correctIndex: 1,
        hint: String.raw`בדקו את (ב) בשלילה: אם $a_n$ כן הייתה מתכנסת, למה היא הייתה חייבת להתכנס? ומה היה קורה על האינדקסים של תת-הסדרה של $b_n$?`,
        solution: String.raw`נניח בשלילה כי $a_n$ מתכנסת.<br>כיוון שיש לה תת-סדרה שמתכנסת ל-$1$, בהכרח $\lim_{n\to\infty} a_n = 1$.<br>כעת ניקח את תת-הסדרה $b_{n_k} \to 2$. כיוון ש-$a_n \to 1$, גם על אותם אינדקסים מתקיים $a_{n_k} \to 1$.<br>לכן $a_{n_k} + b_{n_k} \to 1 + 2 = 3$, בסתירה לנתון! מכאן ש-$a_n$ אינה מתכנסת.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`דוגמה נגדית: $a_n = (-1)^n$ ו-$b_n = (-1)^{n+1} + 1$. אז $a_n + b_n = 1$ לכל $n$ (אין ת״ס ל-$3$).` },
          { letter: 'ב', ok: true, text: String.raw`נכון! אם $a_n$ הייתה מתכנסת (בהכרח ל-$1$), היינו מקבלים $a_{n_k} + b_{n_k} \to 3$.` },
          { letter: 'ג', ok: false, text: String.raw`קח $a_n=(-1)^n$ ו-$b_n=2$. הנתונים מתקיימים כי $a_{2k}=1$ ו-$b_n=2$. אף שכל $a_n\le1$, שני הגבולות החלקיים $1$ ו-$-1$ שונים.` },
          { letter: 'ד', ok: false, text: String.raw`קח $a_{2k}=1$, $b_{2k}=2k-1$, $a_{2k-1}=2k-3$ ו-$b_{2k-1}=2$. כך $a_{2k}=1$ ו-$b_{2k-1}=2$, ובכל אינדקס $a_n+b_n=n\to+\infty$.` }
        ]
      },
      {
        id: 'mcq_13',
        shortTitle: String.raw`פעולות על שתי סדרות מונוטוניות`,
        exam: 'ת״א חורף 2026',
        examRef: 'שאלה 2',
        points: '10 נק׳',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        prompt: String.raw`נתון כי $a_n, b_n$ סדרות מונוטוניות. אז בהכרח:`,
        options: [
          { letter: 'א', text: String.raw`$a_n + b_n$ מתכנסת במובן הרחב.` },
          { letter: 'ב', text: String.raw`$a_n b_n$ מתכנסת במובן הרחב.` },
          { letter: 'ג', text: String.raw`אם $b_n > 0$ לכל $n \in \mathbb{N}$ אז $\frac{a_n}{b_n}$ מתכנסת במובן הרחב.` },
          { letter: 'ד', text: String.raw`$\lvert a_n \rvert + \lvert b_n \rvert$ מתכנסת במובן הרחב.` }
        ],
        correctIndex: 3,
        hint: String.raw`כל סדרה מונוטונית מתכנסת במובן הרחב — באיזה מהסעיפים אי אפשר להגיע לצורה לא מוגדרת ($\infty - \infty$ או $0 \cdot \infty$)?`,
        solution: String.raw`כל סדרה מונוטונית מתכנסת במובן הרחב (לגבול סופי או ל-$\pm\infty$).<br>לכן $\lvert a_n \rvert$ ו-$\lvert b_n \rvert$ מתכנסות במובן הרחב לגבולות אי-שליליים ב-$[0, \infty]$.<br>בחיבור של שני גבולות אי-שליליים אין צורה לא מוגדרת: אם שניהם סופיים הסכום סופי, ואם לפחות אחד מהם $\infty$ אז $\lvert a_n \rvert + \lvert b_n \rvert \to \infty$.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`דוגמה נגדית ($\infty - \infty$): $a_n = 2n + (-1)^n$ (עולה) ו-$b_n = -2n$ (יורדת), ואז $a_n + b_n = (-1)^n$.` },
          { letter: 'ב', ok: false, text: String.raw`קח $a_n=\frac1n$ ו-$b_n=2^{k+1}$ לכל $2^k\le n<2^{k+1}$. הראשונה יורדת והשנייה עולה. המכפלה שווה ל-$2$ ב-$n=2^k$ ושואפת ל-$1$ לאורך $n=2^{k+1}-1$.` },
          { letter: 'ג', ok: false, text: String.raw`קח את $a_n=\frac1n$ ואת ההופכית של $b_n$ מהדוגמה בסעיף ב׳. ההופכית חיובית ויורדת. המנה שווה למכפלה שחושבה בסעיף ב׳ ויש לה שני גבולות חלקיים שונים.` },
          { letter: 'ד', ok: true, text: String.raw`נכון! סכום של שתי סדרות אי-שליליות שמתכנסות במובן הרחב תמיד מתכנס במובן הרחב.` }
        ]
      },
      {
        id: 'mcq_14',
        shortTitle: String.raw`מציאת פרמטר $c$ בגבול $\left(\frac{n+c}{n-c}\right)^n = 4$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 12',
        points: 'חישוב בזק',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        prompt: String.raw`לאיזה ערך של $c$ מתקיים הגבול הבא?`,
        mathBlock: String.raw`$$\lim_{n\to\infty} \left(\frac{n + c}{n - c}\right)^n = 4$$`,
        options: [
          { letter: 'א', text: String.raw`$4$` },
          { letter: 'ב', text: String.raw`$\ln 2$` },
          { letter: 'ג', text: String.raw`$\ln 4$` },
          { letter: 'ד', text: String.raw`$1$` },
          { letter: 'ה', text: String.raw`$\ln \frac{1}{2}$` }
        ],
        correctIndex: 1,
        hint: String.raw`כתבו $\frac{n+c}{n-c} = 1 + \frac{2c}{n-c}$. מהו הגבול כפונקציה של $c$?`,
        solution: String.raw`נכתוב:
$$\left(\frac{n+c}{n-c}\right)^n = \left(1 + \frac{2c}{n - c}\right)^n = \left[\left(1 + \frac{1}{\frac{n-c}{2c}}\right)^{\frac{n-c}{2c}}\right]^{\frac{2cn}{n-c}} \to e^{2c}$$
(גם עבור $c = 0$ מקבלים $1 = e^0$).<br>נשווה $e^{2c} = 4 \implies 2c = \ln 4 = 2\ln 2 \implies c = \ln 2$.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`נותן $e^8 \neq 4$.` },
          { letter: 'ב', ok: true, text: String.raw`נכון! $e^{2\ln 2} = e^{\ln 4} = 4$.` },
          { letter: 'ג', ok: false, text: String.raw`מלכודת שכיחה: שכחה מהגורם $2$ במעריך ($e^{2\ln 4} = 16$).` },
          { letter: 'ד', ok: false, text: String.raw`נותן $e^2 \neq 4$.` },
          { letter: 'ה', ok: false, text: String.raw`נותן $e^{-2\ln 2} = \frac{1}{4}$.` }
        ]
      },
      {
        id: 'mcq_15',
        shortTitle: String.raw`קיום $\lim \frac{a_{n+1}}{a_n}$ לסדרה חיובית`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 4',
        points: 'חישוב בזק',
        topic: 'e, חזקות ומבחני מנה/שורש',
        prompt: String.raw`אם $a_n$ סדרה חיובית כך ש-$\lim_{n\to\infty} \frac{a_{n+1}}{a_n}$ קיים (גבול סופי), אז:`,
        options: [
          { letter: 'א', text: String.raw`הסדרה $n a_n$ אינה חסומה.` },
          { letter: 'ב', text: String.raw`הסדרה $(a_{n+1} - a_n)$ חסומה.` },
          { letter: 'ג', text: String.raw`הסדרה $\sqrt[n]{a_n}$ מתכנסת.` },
          { letter: 'ד', text: String.raw`הסדרה $\frac{a_n}{n}$ מתכנסת.` },
          { letter: 'ה', text: String.raw`$\lim_{n\to\infty} \frac{a_n}{2^n} = 0$.` }
        ],
        correctIndex: 2,
        hint: String.raw`מהו המשפט המקשר בין גבול המנה $\frac{a_{n+1}}{a_n}$ לגבול השורש $\sqrt[n]{a_n}$?`,
        solution: String.raw`אם $a_n > 0$ וקיים $\lim_{n\to\infty} \frac{a_{n+1}}{a_n} = L \in \mathbb{R}$, אז בהכרח קיים גם $\lim_{n\to\infty} \sqrt[n]{a_n} = L$, ולכן הסדרה $\sqrt[n]{a_n}$ מתכנסת.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`דוגמה נגדית: $a_n = 2^{-n}$ (אז $n \cdot 2^{-n} \to 0$ חסומה).` },
          { letter: 'ב', ok: false, text: String.raw`דוגמה נגדית: $a_n = 2^n$ (אז $a_{n+1} - a_n = 2^n \to \infty$ אינה חסומה).` },
          { letter: 'ג', ok: true, text: String.raw`נכון! קיום גבול המנה גורר קיום ושוויון של גבול השורש ה-$n$-י.` },
          { letter: 'ד', ok: false, text: String.raw`דוגמה נגדית: $a_n = 2^n$ (אז $\frac{2^n}{n} \to \infty$).` },
          { letter: 'ה', ok: false, text: String.raw`דוגמה נגדית: $a_n = 3^n$ (אז $\frac{3^n}{2^n} \to \infty \neq 0$).` }
        ]
      },
      {
        id: 'mcq_16',
        shortTitle: String.raw`השוואת שלושה גבולות $A, B, C$ (סנדוויץ׳ ושורש $n$-י)`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 6',
        points: 'חישוב בזק',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        prompt: String.raw`נתונים שלושת הגבולות הבאים. סמנו את הקשר הנכון ביניהם:`,
        mathBlock: String.raw`$$A = \lim_{n\to\infty} \sum_{i=1}^n \frac{1}{\sqrt{n^2 + i}},\quad B = \lim_{n\to\infty} \sqrt[2n+1]{n^2 + n},\quad C = \lim_{n\to\infty} \frac{1}{\sqrt[n]{n!}}$$`,
        options: [
          { letter: 'א', text: String.raw`$A = B = C$` },
          { letter: 'ב', text: String.raw`$A = B > C$` },
          { letter: 'ג', text: String.raw`$A > B = C$` },
          { letter: 'ד', text: String.raw`$B > A = C$` },
          { letter: 'ה', text: String.raw`$A > B > C$` }
        ],
        correctIndex: 1,
        hint: String.raw`חשבו כל גבול בנפרד: ב-$A$ השתמשו בסנדוויץ׳ על $n$ מחוברים, ב-$B$ חסמו בין $1$ ל-$\sqrt[2n]{2n^2}$, וב-$C$ היזכרו ב-$\sqrt[n]{n!}$.`,
        solution: String.raw`<strong>עבור $A$:</strong> $\frac{n}{\sqrt{n^2+n}} \le \sum_{i=1}^n \frac{1}{\sqrt{n^2+i}} \le \frac{n}{\sqrt{n^2+1}}$, ושני הקצוות שואפים ל-$1$, לכן $A = 1$.<br><strong>עבור $B$:</strong> $1 \le (n^2+n)^{\frac{1}{2n+1}} \le (2n^2)^{\frac{1}{2n}} = \sqrt[2n]{2} \cdot \sqrt[n]{n} \to 1$, לכן $B = 1$.<br><strong>עבור $C$:</strong> כיוון ש-$\sqrt[n]{n!} \to \infty$, מתקיים $C = 0$.<br>לכן $A = B > C$.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`$C = 0 \neq 1$.` },
          { letter: 'ב', ok: true, text: String.raw`נכון! $A = 1,\; B = 1,\; C = 0$.` },
          { letter: 'ג', ok: false, text: String.raw`$A = B = 1$ (שניהם שווים ל-$1$).` },
          { letter: 'ד', ok: false, text: String.raw`$A = B = 1 > 0 = C$.` },
          { letter: 'ה', ok: false, text: String.raw`$A$ ו-$B$ שווים ל-$1$.` }
        ]
      },
      {
        id: 'mcq_17',
        shortTitle: String.raw`גבול $e$ עם הפרש שורשים $(1 + \sqrt{n^2+3} - n)^n$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 10',
        points: 'חישוב בזק',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        prompt: String.raw`הגבול הבא הוא:`,
        mathBlock: String.raw`$$\lim_{n\to\infty} \left(1 + \sqrt{n^2 + 3} - n\right)^n$$`,
        options: [
          { letter: 'א', text: String.raw`$1$` },
          { letter: 'ב', text: String.raw`$e^{\frac{3}{2}}$` },
          { letter: 'ג', text: String.raw`$e^3$` },
          { letter: 'ד', text: String.raw`$\infty$` },
          { letter: 'ה', text: String.raw`$e^{\sqrt{3}}$` }
        ],
        correctIndex: 1,
        hint: String.raw`הכפילו את $\sqrt{n^2+3}-n$ בצמוד כדי לראות באיזה קצב הוא שואף ל-$0$, ואז הפעילו את הכללת $e$.`,
        solution: String.raw`נסמן $c_n = \sqrt{n^2+3} - n = \frac{3}{\sqrt{n^2+3} + n} > 0$.<br>מתקיים $c_n \to 0$, ולכן $\frac{1}{c_n} \to \infty$.<br>נכתוב את הביטוי כ-$\left[\left(1 + c_n\right)^{\frac{1}{c_n}}\right]^{n c_n}$.<br>הבסיס שואף ל-$e$, והמעריך מקיים $n c_n = \frac{3n}{\sqrt{n^2+3}+n} = \frac{3}{\sqrt{1+\frac{3}{n^2}}+1} \to \frac{3}{2}$.<br>לכן הגבול הוא $e^{3/2}$.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`זו צורת $1^\infty$ — אסור להשאיף את הבסיס ל-$1$ בנפרד.` },
          { letter: 'ב', ok: true, text: String.raw`נכון! $n(\sqrt{n^2+3}-n) \to \frac{3}{2}$ ולכן מתקבל $e^{3/2}$.` },
          { letter: 'ג', ok: false, text: String.raw`שכחה מהגורם $2$ במכנה $\sqrt{n^2+3}+n \sim 2n$ אחרי הכפל בצמוד.` },
          { letter: 'ד', ok: false, text: String.raw`הגבול סופי.` },
          { letter: 'ה', ok: false, text: String.raw`הפרש השורשים אינו $\frac{\sqrt{3}}{n}$.` }
        ]
      },
      {
        id: 'mcq_18',
        shortTitle: String.raw`שורש $n$-י של סכום עם $\left(1+\frac{1}{n}\right)^{n^2}$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 11',
        points: 'חישוב בזק',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        prompt: String.raw`הגבול הבא הוא:`,
        mathBlock: String.raw`$$\lim_{n\to\infty} \sqrt[n]{\left(1 + \frac{1}{n}\right)^{n^2} + 2}$$`,
        options: [
          { letter: 'א', text: String.raw`$1$` },
          { letter: 'ב', text: String.raw`$2$` },
          { letter: 'ג', text: String.raw`$e + 1$` },
          { letter: 'ד', text: String.raw`$\infty$` },
          { letter: 'ה', text: String.raw`$e$` }
        ],
        correctIndex: 4,
        hint: String.raw`חסמו בעזרת כלל הסנדוויץ׳ בין $\sqrt[n]{(1+\frac{1}{n})^{n^2}}$ לבין $\sqrt[n]{2 \cdot (1+\frac{1}{n})^{n^2}}$.`,
        solution: String.raw`לכל $n \in \mathbb{N}$ מתקיים $\left(1+\frac{1}{n}\right)^{n^2} \ge 2^n \ge 2$, ולכן: $$\left(1+\frac{1}{n}\right)^n = \sqrt[n]{\left(1+\frac{1}{n}\right)^{n^2}} \le \sqrt[n]{\left(1+\frac{1}{n}\right)^{n^2} + 2} \le \sqrt[n]{2\left(1+\frac{1}{n}\right)^{n^2}} = \sqrt[n]{2}\left(1+\frac{1}{n}\right)^n$$ שני הקצוות שואפים ל-$e$ (כי $\sqrt[n]{2} \to 1$), ולכן לפי כלל הסנדוויץ׳ הגבול הוא $e$.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`מהחסם התחתון בפתרון, השורש ה-$n$-י גדול או שווה ל-$\left(1+\frac1n\right)^n$, ששואפת ל-$e>1$.` },
          { letter: 'ב', ok: false, text: String.raw`מתקבל אילו החלפת $1+\frac{1}{n}$ בחסם גס מדי.` },
          { letter: 'ג', ok: false, text: String.raw`אסור לפרק שורש לסכום ($\sqrt[n]{A+B} \neq \sqrt[n]{A} + \sqrt[n]{B}$).` },
          { letter: 'ד', ok: false, text: String.raw`החזקה $n^2$ חלקי שורש $n$-י משאירה מעריך $n$.` },
          { letter: 'ה', ok: true, text: String.raw`נכון! בסנדוויץ׳ שני הקצוות שואפים ל-$e$.` }
        ]
      },
      {
        id: 'mcq_19',
        shortTitle: String.raw`סדרה הנתונה בכלל נסיגה עם שני איברים קודמים`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 13',
        points: 'חישוב בזק',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        prompt: String.raw`נתונה הסדרה $a_1 = a_2 = 1,\; a_{n+1} = 2 - a_n^2 - a_{n-1}^2$ לכל $n > 1$. סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`הגבול של הסדרה הוא $\frac{-\sqrt{17}-1}{4}$.` },
          { letter: 'ב', text: String.raw`הסדרה מונוטונית.` },
          { letter: 'ג', text: String.raw`לסדרה אין גבול.` },
          { letter: 'ד', text: String.raw`הגבול של הסדרה הוא $2$.` },
          { letter: 'ה', text: String.raw`הגבול של הסדרה הוא $\frac{\sqrt{17}-1}{4}$.` }
        ],
        correctIndex: 2,
        hint: String.raw`אל תרוצו לפתור משוואת $L$! חשבו קודם את $a_3, a_4, a_5, a_6$.`,
        solution: String.raw`נחשב את האיברים הראשונים: $a_1 = 1,\; a_2 = 1$.<br>$a_3 = 2 - 1^2 - 1^2 = 0$,<br>$a_4 = 2 - 0^2 - 1^2 = 1$,<br>$a_5 = 2 - 1^2 - 0^2 = 1$,<br>$a_6 = 2 - 1^2 - 1^2 = 0$.<br>כלומר הסדרה מחזורית $(1, 1, 0, 1, 1, 0, \dots)$ (קל באינדוקציה), ולכן יש לה שני גבולות חלקיים ($0$ ו-$1$) ואין לה גבול.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`מלכודת קלאסית: פתרון המשוואה $L = 2 - 2L^2$ בלי לבדוק קיום גבול!` },
          { letter: 'ב', ok: false, text: String.raw`הסדרה עולה ויורדת לסירוגין ($1, 1, 0, 1, 1, 0, \dots$).` },
          { letter: 'ג', ok: true, text: String.raw`נכון! הסדרה מחזורית עם הערכים $1, 1, 0$ ולכן מתבדרת.` },
          { letter: 'ד', ok: false, text: String.raw`הסדרה לא מתכנסת כלל.` },
          { letter: 'ה', ok: false, text: String.raw`מלכודת קלאסית: הפתרון החיובי של $2L^2 + L - 2 = 0$ כשבפועל הסדרה לא מתכנסת.` }
        ]
      },
      {
        id: 'mcq_20',
        shortTitle: String.raw`חזקה בצורה $\left(\frac{n^2+2n+\sin n}{n^2+3n}\right)^{\frac{n}{n^2+1}}$ (הטעיית $1^\infty$!)`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 15',
        points: 'חישוב בזק',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        prompt: String.raw`הגבול הבא הוא:`,
        mathBlock: String.raw`$$\lim_{n\to\infty} \left(\frac{n^2 + 2n + \sin n}{n^2 + 3n}\right)^{\frac{n}{n^2 + 1}}$$`,
        options: [
          { letter: 'א', text: String.raw`$1$` },
          { letter: 'ב', text: String.raw`$e^3$` },
          { letter: 'ג', text: String.raw`$\frac{1}{e^3}$` },
          { letter: 'ד', text: String.raw`$\infty$` },
          { letter: 'ה', text: String.raw`$e$` }
        ],
        correctIndex: 0,
        hint: String.raw`לאן שואף הבסיס ולאן שואף המעריך? האם זו בכלל צורת אי-ודאות $1^\infty$?`,
        solution: String.raw`הבסיס שואף ל-$1 > 0$ (לאחר חילוק ב-$n^2$ והשימוש ב-$\frac{\sin n}{n^2} \to 0$).<br>המעריך $\frac{n}{n^2+1} = \frac{1/n}{1 + 1/n^2}$ שואף ל-$0$!<br>כיוון ש-$1^0$ אינה צורת אי-ודאות, לפי אריתמטיקה של חזקות הגבול הוא פשוט $1^0 = 1$.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון! הבסיס $\to 1 > 0$ והמעריך $\to 0$, לכן הגבול הוא $1^0 = 1$.` },
          { letter: 'ב', ok: false, text: String.raw`מלכודת: הפעלת תבנית $e$ כאילו המעריך שאף ל-$\infty$, כשבפועל המעריך שאף ל-$0$.` },
          { letter: 'ג', ok: false, text: String.raw`כנ״ל — המעריך $\frac{n}{n^2+1} \to 0$, לא ל-$\infty$.` },
          { letter: 'ד', ok: false, text: String.raw`הגבול הוא $1$.` },
          { letter: 'ה', ok: false, text: String.raw`אין כאן $1^\infty$.` }
        ]
      },
      {
        id: 'mcq_21',
        shortTitle: String.raw`סדרה רקורסיבית לינארית $a_1 = c,\; a_{n+1} = \frac{a_n}{2} + 2$`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 16',
        points: 'חישוב בזק',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        prompt: String.raw`נתונה הסדרה $a_1 = c,\; a_{n+1} = \frac{a_n}{2} + 2$ לכל $n \ge 1$ ($c \in \mathbb{R}$). סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`הגבול של הסדרה הוא $4$.` },
          { letter: 'ב', text: String.raw`הסדרה מונוטונית עולה.` },
          { letter: 'ג', text: String.raw`לסדרה אין גבול.` },
          { letter: 'ד', text: String.raw`הגבול של הסדרה קיים ותלוי ב-$c$.` }
        ],
        correctIndex: 0,
        hint: String.raw`חשבו את $a_{n+1} - 4$ במונחי $a_n - 4$! האם המרחק מ-$4$ קטן פי $2$ בכל צעד לכל $c$?`,
        solution: String.raw`לכל $n \ge 1$ מתקיים $a_{n+1} - 4 = \frac{a_n}{2} - 2 = \frac{1}{2}(a_n - 4)$.<br>באינדוקציה $\lvert a_n - 4 \rvert = \frac{\lvert c - 4 \rvert}{2^{n-1}} \to 0$ לכל $c \in \mathbb{R}$.<br>לכן $\lim_{n\to\infty} a_n = 4$ ללא תלות ב-$c$.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון! לכל $c \in \mathbb{R}$ הסדרה מתכנסת ל-$4$.` },
          { letter: 'ב', ok: false, text: String.raw`תלוי ב-$c$: אם $c > 4$ הסדרה יורדת ממש, ואם $c = 4$ היא קבועה.` },
          { letter: 'ג', ok: false, text: String.raw`הסדרה תמיד מתכנסת ל-$4$.` },
          { letter: 'ד', ok: false, text: String.raw`אמנם המונוטוניות תלויה ב-$c$, אך הגבול תמיד $4$ ללא תלות ב-$c$.` }
        ]
      },
      {
        id: 'mcq_22',
        shortTitle: String.raw`הבחנה בין $\sup$ ל-$\limsup$ בסדרה מפוצלת`,
        exam: 'דוגמאות אמריקאיות',
        examRef: 'תרגיל 21',
        points: 'חישוב בזק',
        topic: 'limsup/liminf ותנאי קושי',
        prompt: String.raw`תהי $a_n$ הסדרה הבאה. סמנו את הטענה הנכונה:`,
        mathBlock: String.raw`$$a_n = \begin{cases} \frac{k^2 + k}{k^2 + 1} + (-1)^{k+1}e^{-k}, & n = 2k \\ (-1)^{k+1}\frac{k^2 + k}{k^2 + 1} + e^{-k}, & n = 2k - 1 \end{cases}$$`,
        options: [
          { letter: 'א', text: String.raw`הסדרה מתכנסת.` },
          { letter: 'ב', text: String.raw`לסדרה יש בדיוק שלושה גבולות חלקיים שונים זה מזה.` },
          { letter: 'ג', text: String.raw`לסדרה יש אינסוף גבולות חלקיים שונים זה מזה.` },
          { letter: 'ד', text: String.raw`$\sup \{a_n\} = 1$.` },
          { letter: 'ה', text: String.raw`$\limsup \{a_n\} = 1$.` }
        ],
        correctIndex: 4,
        hint: String.raw`מצאו את קבוצת הגבולות החלקיים $\mathcal{L}$, והשוו את $\limsup a_n$ מול האיבר הראשון $a_2$ כדי לבדוק את $\sup \{a_n\}$.`,
        solution: String.raw`<strong>עבור $n = 2k$:</strong> $\frac{k^2+k}{k^2+1} \to 1$ ו-$(-1)^{k+1}e^{-k} \to 0$, לכן $a_{2k} \to 1$.<br><strong>עבור $n = 2k-1$:</strong> $e^{-k} \to 0$, ובגלל $(-1)^{k+1}$ תת-הסדרה מתפצלת לגבולות חלקיים $1$ (כאשר $k$ אי-זוגי) ו-$-1$ (כאשר $k$ זוגי).<br>לכן $\mathcal{L} = \{-1, 1\}$ ומכאן $\limsup a_n = 1$.<br>לעומת זאת $\sup\{a_n\} > 1$ כי כבר $a_2 = 1 + e^{-1} > 1$.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`יש שני גבולות חלקיים שונים ($1$ ו-$-1$) ולכן הסדרה מתבדרת.` },
          { letter: 'ב', ok: false, text: String.raw`יש בדיוק שני גבולות חלקיים: $\mathcal{L} = \{-1, 1\}$.` },
          { letter: 'ג', ok: false, text: String.raw`קבוצת הגבולות החלקיים סופית ($\{-1, 1\}$).` },
          { letter: 'ד', ok: false, text: String.raw`מלכודת קלאסית: $a_2 = 1 + e^{-1} > 1$, ולכן $\sup\{a_n\} > 1$.` },
          { letter: 'ה', ok: true, text: String.raw`נכון! הגבול החלקי הגדול ביותר הוא $\limsup a_n = 1$.` }
        ]
      },
      {
        id: 'mcq_23',
        shortTitle: String.raw`$\sup, \inf$ וקבלתם בקבוצה $\{(-1)^n + \frac{1}{n}\}$`,
        exam: 'תרגול משלים',
        examRef: '',
        points: '12 נק׳',
        topic: 'חסמים ו-sup/inf',
        prompt: String.raw`תהי הקבוצה $B = \left\{(-1)^n + \frac{1}{n} \;\middle|\; n \in \mathbb{N}\right\}$. סמנו את הטענה הנכונה:`,
        options: [
          { letter: 'א', text: String.raw`$\sup B = \frac{3}{2}$ מתקבל, ו-$\inf B = -1$ אינו מתקבל.` },
          { letter: 'ב', text: String.raw`$\sup B = 2$ ו-$\inf B = -1$, ושניהם אינם מתקבלים.` },
          { letter: 'ג', text: String.raw`$\sup B = \frac{3}{2}$ ו-$\inf B = 0$, ושניהם מתקבלים.` },
          { letter: 'ד', text: String.raw`$\sup B = 1$ אינו מתקבל, ו-$\inf B = -1$ מתקבל.` }
        ],
        correctIndex: 0,
        hint: String.raw`הפרידו בין איברים עם $n$ זוגי ($n \ge 2$) לבין איברים עם $n$ אי-זוגי ($n \ge 1$).`,
        solution: String.raw`<strong>עבור $n$ זוגי ($n \ge 2$):</strong> $(-1)^n + \frac{1}{n} = 1 + \frac{1}{n} \le 1 + \frac{1}{2} = \frac{3}{2}$, והערך $\frac{3}{2}$ מתקבל עבור $n = 2$.<br><strong>עבור $n$ אי-זוגי ($n \ge 1$):</strong> $(-1)^n + \frac{1}{n} = -1 + \frac{1}{n} \le 0$ וגם גדול ממש מ-$-1$.<br>בנוסף, לכל $\varepsilon > 0$ ניתן לבחור $n$ אי-זוגי המקיים $\frac{1}{n} < \varepsilon$, ולכן $\inf B = -1$ ואינו מתקבל.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון! $\max B = \sup B = \frac{3}{2}$ (ב-$n=2$), ו-$\inf B = -1 \notin B$.` },
          { letter: 'ב', ok: false, text: String.raw`הערך $1 + \frac{1}{n}$ לזוגיים מתחיל ב-$n=2$ ($\frac{3}{2}$), לא ב-$n=1$.` },
          { letter: 'ג', ok: false, text: String.raw`עבור $n=3$ האיבר הוא $-\frac{2}{3} < 0$, ולכן $0$ אינו חסם מלרע.` },
          { letter: 'ד', ok: false, text: String.raw`כבר עבור $n=2$ האיבר הוא $\frac{3}{2} > 1$, ו-$-1$ אינו שייך ל-$B$.` }
        ]
      },
      {
        id: 'mcq_24',
        shortTitle: String.raw`מבחן המנה עם סימן מתחלף מול תנאי קושי`,
        exam: 'תרגול משלים',
        examRef: '',
        points: '12 נק׳',
        topic: 'e, חזקות ומבחני מנה/שורש',
        prompt: String.raw`תהי $(a_n)$ סדרה ממשית. סמנו את הטענה הנכונה תמיד:`,
        options: [
          { letter: 'א', text: String.raw`אם $\lim_{n\to\infty}(a_{n+1} - a_n) = 0$, אז $(a_n)$ מקיימת את תנאי קושי.` },
          { letter: 'ב', text: String.raw`אם $a_n \neq 0$ לכל $n$ ו-$\lim_{n\to\infty} \frac{a_{n+1}}{a_n} = -\frac{1}{2}$, אז $\lim_{n\to\infty} a_n = 0$.` },
          { letter: 'ג', text: String.raw`אם $a_n > 0$ לכל $n$ ו-$\lim_{n\to\infty} \frac{a_{n+1}}{a_n} = 1$, אז $(a_n)$ מתכנסת לגבול סופי.` },
          { letter: 'ד', text: String.raw`אם $(a_n)$ חסומה, אז היא מקיימת את תנאי קושי.` }
        ],
        correctIndex: 1,
        hint: String.raw`על איזו סדרה חיובית אפשר להפעיל את מבחן המנה כאשר האיברים עשויים להחליף סימן?`,
        solution: String.raw`נפעיל את מבחן המנה על הסדרה $\lvert a_n\rvert$. לפי הנתון $a_n\ne0$, ולכן איבריה חיוביים.<br>מתקיים $\frac{\lvert a_{n+1}\rvert}{\lvert a_n\rvert}=\left\lvert\frac{a_{n+1}}{a_n}\right\rvert\to\frac12<1$. לפי מבחן המנה, $\lvert a_n\rvert\to0$, ולכן גם $a_n\to0$. תשובה ב׳ נכונה.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`עבור $a_n=\sqrt n$ מתקיים $a_{n+1}-a_n=\frac1{\sqrt{n+1}+\sqrt n}\to0$. הסדרה שואפת ל-$+\infty$, ולכן לפי משפט קושי אינה מקיימת את תנאי קושי.` },
          { letter: 'ג', ok: false, text: String.raw`דוגמה נגדית: $a_n = n$ (המנה $\frac{n+1}{n} \to 1$ אך $a_n \to \infty$).` },
          { letter: 'ד', ok: false, text: String.raw`דוגמה נגדית: $a_n = (-1)^n$ חסומה אך אינה מתכנסת ולכן אינה מקיימת את תנאי קושי.` }
        ]
      },
      {
        id: 'pe-tau25f-mcq-1',
        shortTitle: String.raw`גבול מהצורה $1^\infty$ כאשר $a_n\to2$`,
        exam: 'ת״א נוסח נוסף חורף 2026',
        examRef: 'שאלה 1',
        points: '10 נק׳',
        topic: 'e, חזקות ומבחני מנה/שורש',
        prompt: 'נתון שסדרה חיובית, כל איבריה שונים מ־2, והיא מתכנסת ל־2. מהו הגבול הבא?',
        mathBlock: String.raw`$$\lim_{n\to\infty}\left(1+\frac{4-a_n^2}{a_n}\right)^{\frac{1}{a_n-2}}$$`,
        options: [
          { letter: 'א', text: String.raw`$0$` },
          { letter: 'ב', text: String.raw`$+\infty$` },
          { letter: 'ג', text: String.raw`$1$` },
          { letter: 'ד', text: String.raw`$e^{-2}$` },
          { letter: 'ה', text: 'לא ניתן לקבוע מהנתונים' }
        ],
        correctIndex: 3,
        hint: String.raw`סמנו $x_n=\frac{4-a_n^2}{a_n}$. בדקו את הגבול של $x_n$ ושל $\frac{x_n}{a_n-2}$.`,
        solution: String.raw`נסמן $x_n=\frac{4-a_n^2}{a_n}$. מהנתונים $x_n\to0$, ו-$x_n\ne0$. כמו כן, $\frac{x_n}{a_n-2}=\frac{(2-a_n)(2+a_n)}{a_n(a_n-2)}=-\frac{2+a_n}{a_n}\to-2$. לכן, החל ממקום מסוים שבו הבסיס חיובי, ניתן לכתוב את הביטוי כ-$\left((1+x_n)^{1/x_n}\right)^{x_n/(a_n-2)}$, ולקבל $e^{-2}$.`,
        breakdown: [
          { letter: 'א', ok: false, text: String.raw`הגבול הוא $e^{-2}$, שאינו $0$.` },
          { letter: 'ב', ok: false, text: String.raw`החזקה שקולה לגבול סופי $e^{-2}$, ולכן אינה שואפת ל-$+\infty$.` },
          { letter: 'ג', ok: false, text: String.raw`הביטוי אינו שואף ל-$1$: מעריך הגבול של צורת $1^\infty$ הוא $-2$.` },
          { letter: 'ד', ok: true, text: String.raw`נכון. הגבול הוא $e^{-2}$.` },
          { letter: 'ה', ok: false, text: String.raw`הנתונים קובעים את הגבול, והוא $e^{-2}$.` }
        ]
      },
      {
        id: 'pe-tau25f-mcq-2',
        shortTitle: 'התכנסות מתתי-סדרות מונוטוניות',
        exam: 'ת״א נוסח נוסף חורף 2026',
        examRef: 'שאלה 2',
        points: '10 נק׳',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        prompt: String.raw`תהי $(a_n)$ סדרה חסומה. איזו מהטענות נכונה?`,
        options: [
          { letter: 'א', text: String.raw`אם $(a_{2k})$ ו-$(a_{2k-1})$ מונוטוניות, וגם $a_{5k}\to8$, אז $(a_n)$ מתכנסת.` },
          { letter: 'ב', text: String.raw`אם $(a_n)$ מתכנסת, אז $((-1)^n a_n)$ אינה מתכנסת.` },
          { letter: 'ג', text: String.raw`אם $a_n\le a_{n+2}$ לכל $n\ge1$, אז $(a_n)$ מתכנסת.` },
          { letter: 'ד', text: String.raw`אם $0\le a_n\lt 1$ לכל $n\in\mathbb N$, אז $a_n^n\to0$.` }
        ],
        correctIndex: 0,
        hint: String.raw`אילו איברים של $(a_{5k})$ שייכים לתת-הסדרה הזוגית, ואילו שייכים לאי-זוגית?`,
        solution: String.raw`מאחר ש-$a_{5k}\to8$, גם תת-הסדרה $(a_{10k})$ מתכנסת ל-$8$. היא תת-סדרה של $(a_{2k})$, ו$(a_{2k})$ חסומה ומונוטונית ולכן מתכנסת. לפי משפט הגבול של תת-סדרה, $a_{2k}\to8$. בדומה, $(a_{10k+5})$ היא תת-סדרה של $(a_{5k})$ ושל $(a_{2k-1})$, וגם $(a_{2k-1})$ חסומה ומונוטונית, ולכן גבולה $8$. מכאן ששתי תתי-הסדרות הזוגית והאי-זוגית מתכנסות לאותו גבול, ולכן $a_n\to8$.`,
        breakdown: [
          { letter: 'א', ok: true, text: String.raw`נכון. שתי תתי-הסדרות המונוטוניות מתכנסות, והנתון על $a_{5k}$ מראה שלשתיהן אותו גבול $8$.` },
          { letter: 'ב', ok: false, text: String.raw`נגדית, $a_n=0$ מתכנסת וגם $(-1)^n a_n=0$ מתכנסת.` },
          { letter: 'ג', ok: false, text: String.raw`נגדית, $a_n=(-1)^n$ מקיימת $a_n=a_{n+2}$ אך אינה מתכנסת.` },
          { letter: 'ד', ok: false, text: String.raw`נגדית, $a_n=1-\frac1n$ מקיימת $0\le a_n\lt 1$ ו-$a_n^n\to e^{-1}$, אך $a_n\to1$.` }
        ]
      }
    ];

    // =========================================================================
    // 5. DERIVED LISTS & STATE
    // =========================================================================
    const ALL_TOPICS = window.CalcTopics ? window.CalcTopics.orderTopics([...TF_CARDS, ...MCQ_CARDS].map(c => c.topic)) : Array.from(new Set([...TF_CARDS, ...MCQ_CARDS].map(c => c.topic)));
    const ALL_EXAMS = Array.from(new Set([...TF_CARDS, ...MCQ_CARDS].map(c => c.exam)));


  window.CalcData.modC = {
    COUNTEREXAMPLE_BANK, TF_CARDS, MCQ_CARDS, ALL_TOPICS, ALL_EXAMS
  };
})();
