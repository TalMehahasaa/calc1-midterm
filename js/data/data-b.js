// Auto-extracted data module for modB (from module_b.html)
(function () {
  'use strict';
  window.CalcData = window.CalcData || {};

    const EXAMS = [
      'טכניון חורף 2026',
      'טכניון אביב 2025',
      'טכניון חורף 2023',
      'טכניון סימולציה 2023',
      'טכניון אביב 2023',
      'ת״א חורף 2026',
      'ת״א נוסח נוסף חורף 2026',
      'ת״א חורף 2023',
      'ת״א מכנית וחומרים חורף 2022',
      'ת״א תעו״נ חורף 2021',
      'גיליון 2',
      'גיליון 3',
      'גיליון 4',
      'גיליון 5',
      'סיכום הרצאה 7',
      'תרגול משלים'
    ];

    const TOPICS = window.CalcTopics ? window.CalcTopics.CANONICAL_TOPICS.slice() : [
      'חסמים ו-sup/inf',
      'גבולות, הגדרה ואריתמטיקה',
      'e, חזקות ומבחני מנה/שורש',
      'מונוטוניות, רקורסיה וקנטור',
      'תתי-סדרות ובולצאנו-ויירשטראס',
      'limsup/liminf ותנאי קושי'
    ];

    const MODE1_CARDS = [
      // --- טכניון חורף 2026 ---
      {
        id: 'pe-t26w-1b',
        exam: 'טכניון חורף 2026',
        examRef: 'שאלה 1ב (16 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'כלל הסנדוויץ׳ (לסכום של n מחוברים)',
        shortTitle: String.raw`סכום $n$ שברים עם $\sin(k^k)$ במכנה $3n^{3/2}-k$`,
        question: 'הוכיחו כי הגבול קיים במובן הרחב וחשבו אותו, או הראו שאינו קיים במובן הרחב:',
        eq: String.raw`\lim_{n\to\infty} \left(\frac{\sqrt{n} + \sin(1^1)}{3n^{3/2} - 1} + \frac{\sqrt{n} + \sin(2^2)}{3n^{3/2} - 2} + \dots + \frac{\sqrt{n} + \sin(n^n)}{3n^{3/2} - n}\right)`,
        hint1: String.raw`מספר המחוברים הוא $n$ (אי אפשר אריתמטיקה!). בנוסף $\sin(t)$ תמיד חסום בין $-1$ ל-$1$.`,
        hint2: String.raw`החלף כל מונה ב-$\sqrt{n}+1$ מלמעלה ו-$\sqrt{n}-1$ מלמטה, וכל מכנה בקטן ביותר ($3n^{3/2}-n$) מלמעלה ובגדול ביותר ($3n^{3/2}$) מלמטה, ואז כלל הסנדוויץ׳.`,
        finalAnswer: String.raw`$\frac{1}{3}$`,
        steps: [
          { label: String.raw`חסם עליון (לכל $n \ge 1$, $\sin(t) \le 1$ ומכנה $\ge 3n^{3/2}-n > 0$)`, eq: String.raw`a_n \le n \cdot \frac{\sqrt{n} + 1}{3n^{3/2} - n} = \frac{1 + \frac{1}{\sqrt{n}}}{3 - \frac{1}{\sqrt{n}}} \to \frac{1}{3}` },
          { label: String.raw`חסם תחתון ($\sin(t) \ge -1$ ומכנה $\le 3n^{3/2}$)`, eq: String.raw`a_n \ge n \cdot \frac{\sqrt{n} - 1}{3n^{3/2}} = \frac{1 - \frac{1}{\sqrt{n}}}{3} \to \frac{1}{3}` },
          { label: 'מסקנה לפי כלל הסנדוויץ׳', eq: String.raw`\lim_{n\to\infty} a_n = \frac{1}{3}` }
        ],
        graderNote: String.raw`ציין במפורש שהמכנים חיוביים ($3n^{3/2} - n > 0$ לכל $n \ge 1$) ושיש בדיוק $n$ מחוברים.`
      },

      // --- טכניון אביב 2025 ---
      {
        id: 'pe-t25s-1a',
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 1א (20 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה (צמוד / חימום)'],
        relatedTheorem: 'הגדרת גבול סופי + כפל בצמוד',
        shortTitle: String.raw`הוכחה לפי הגדרה: $\sqrt{1 - \frac{1}{n}} \to 1$`,
        question: 'רשמו את הגדרת הגבול והוכיחו לפי ההגדרה:',
        eq: String.raw`\lim_{n\to\infty} \sqrt{1 - \frac{1}{n}} = 1`,
        hint1: String.raw`כדי להוריד את השורש מ-$\bigl\lvert \sqrt{1-\frac{1}{n}} - 1 \bigr\rvert$, השתמש בכפל וחילוק בצמוד.`,
        hint2: String.raw`אחרי הכפל בצמוד מקבלים $\frac{1}{n} \cdot \frac{1}{\sqrt{1-\frac{1}{n}} + 1}$. חסום את המכנה מלמטה ע״י $1$ (כי השורש $\ge 0$).`,
        finalAnswer: String.raw`$N = \left\lfloor \frac{1}{\varepsilon} \right\rfloor + 1$`,
        steps: [
          { label: 'ציטוט ההגדרה', eq: String.raw`\forall \varepsilon > 0\; \exists N \in \mathbb{N}\; \forall n > N:\; \Bigl\lvert \sqrt{1 - \frac{1}{n}} - 1 \Bigr\rvert < \varepsilon` },
          { label: 'כפל וחילוק בצמוד', eq: String.raw`\Bigl\lvert \sqrt{1 - \frac{1}{n}} - 1 \Bigr\rvert = \frac{\frac{1}{n}}{\sqrt{1 - \frac{1}{n}} + 1}` },
          { label: String.raw`חסימת מכנה ($\sqrt{1-\frac{1}{n}} + 1 \ge 1$) ובחירת $N > \frac{1}{\varepsilon}$`, eq: String.raw`\frac{1}{n\left(\sqrt{1-\frac{1}{n}} + 1\right)} \le \frac{1}{n} < \frac{1}{N} < \varepsilon` }
        ],
        graderNote: String.raw`חובה לפתוח ב-"יהי $\varepsilon > 0$ כלשהו" ולצטט את הגדרת הגבול במדויק עם סדר הכמתים.`
      },
      {
        id: 'pe-t25s-1b',
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 1ב (15 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'כלל הסנדוויץ׳ (לסכום של n מחוברים)',
        shortTitle: String.raw`סכום $n$ שברים עם $\cos(kn)$ במכנה $2n^2+k$`,
        question: 'הוכיחו כי הגבול קיים במובן הרחב וחשבו אותו, או הראו שאינו קיים:',
        eq: String.raw`\lim_{n\to\infty} \left(\frac{3n + \cos(1\cdot n)}{2n^2 + 1} + \frac{3n + \cos(2\cdot n)}{2n^2 + 2} + \dots + \frac{3n + \cos(n\cdot n)}{2n^2 + n}\right)`,
        hint1: String.raw`סכום של $n$ מחוברים עם $\cos(kn) \in [-1, 1]$ — בדיוק תבנית כלל הסנדוויץ׳.`,
        hint2: String.raw`חסום כל מחובר בין $\frac{3n-1}{2n^2+n}$ לבין $\frac{3n+1}{2n^2+1}$ וכפול ב-$n$.`,
        finalAnswer: String.raw`$\frac{3}{2}$`,
        steps: [
          { label: String.raw`לכל $1 \le k \le n$ מתקיים $-1 \le \cos(kn) \le 1$ ו-$0 < 2n^2+1 \le 2n^2+k \le 2n^2+n$`, eq: String.raw`n \cdot \frac{3n-1}{2n^2+n} \le \sum_{k=1}^n \frac{3n+\cos(kn)}{2n^2+k} \le n \cdot \frac{3n+1}{2n^2+1}` },
          { label: 'גבולות שני הקצוות', eq: String.raw`\frac{3 - \frac{1}{n}}{2 + \frac{1}{n}} \to \frac{3}{2} \quad,\quad \frac{3 + \frac{1}{n}}{2 + \frac{1}{n^2}} \to \frac{3}{2}` },
          { label: 'לפי כלל הסנדוויץ׳', eq: String.raw`\lim_{n\to\infty} a_n = \frac{3}{2}` }
        ],
        graderNote: 'השאלה הזו הופיעה גם בגיליון 3 שאלה 6 וגם בבוחן אביב 2025 — קלאסיקה שחובה לשלוט בה בעיניים עצומות.'
      },
      {
        id: 'pe-t25s-1c',
        exam: 'טכניון אביב 2025',
        examRef: 'שאלה 1ג (15 נק׳)',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'שלילת גבול בעזרת שתי תתי-סדרות + גבול השורש ה-n-י',
        shortTitle: String.raw`גבול של $(6n^2 - 5n + 8)^{1/n} \cdot \sin(\frac{n\pi}{2})$`,
        question: 'הוכיחו כי הגבול קיים במובן הרחב וחשבו אותו, או הראו שאינו קיים במובן הרחב:',
        eq: String.raw`\lim_{n\to\infty} \left((6n^2 - 5n + 8)^{\frac{1}{n}} \cdot \sin\left(\frac{n\pi}{2}\right)\right)`,
        hint1: String.raw`לאן שואף הגורם הראשון $(6n^2-5n+8)^{1/n}$? ולאן הולך $\sin(\frac{n\pi}{2})$?`,
        hint2: String.raw`הגורם הראשון שואף ל-$1$ (הוצא $n^2$ + $\sqrt[n]{n}\to 1$). לכן הצג שתי תתי-סדרות מפורשות, כמו $n_k = 4k$ ו-$m_k = 4k+1$.`,
        finalAnswer: 'הגבול לא קיים',
        steps: [
          { label: 'גבול הגורם הראשון', eq: String.raw`(6n^2-5n+8)^{\frac{1}{n}} = \left(n^{\frac{1}{n}}\right)^2 \cdot \left(6 - \frac{5}{n} + \frac{8}{n^2}\right)^{\frac{1}{n}} \to 1^2 \cdot 6^0 = 1` },
          { label: String.raw`תת-סדרה ראשונה ($n_k = 4k$)`, eq: String.raw`a_{4k} = \left(6(4k)^2 - 5(4k) + 8\right)^{\frac{1}{4k}} \cdot \sin(2k\pi) = 0 \to 0` },
          { label: String.raw`תת-סדרה שנייה ($m_k = 4k+1$)`, eq: String.raw`a_{4k+1} = \left(6(4k+1)^2 - 5(4k+1) + 8\right)^{\frac{1}{4k+1}} \cdot 1 \to 1 \neq 0` }
        ],
        graderNote: 'אל תכתוב "סדרה מתכנסת כפול לא מתכנסת היא לא מתכנסת" — הטענה הזו שקרית בכללי (אם הראשונה שואפת ל-0)! הדרך הבטוחה היא תמיד שתי תתי-סדרות.'
      },

      // --- טכניון חורף 2023 ---
      {
        id: 'pe-t23w-5b',
        exam: 'טכניון חורף 2023',
        examRef: 'שאלה 5ב (15 נק׳)',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה', 'סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית + סנדוויץ׳ ופיצה',
        shortTitle: String.raw`נתון $a_{n+1} \le b_n \le a_n$ — הוכיחו ש-$(b_n)$ מתכנסת במובן הרחב`,
        question: String.raw`נתונות שתי סדרות $(a_n)_{n=1}^\infty,\; (b_n)_{n=1}^\infty$ שעבורן מתקיים $a_{n+1} \le b_n \le a_n$ לכל $n \ge 1$. הוכיחו כי $(b_n)$ מתכנסת במובן הרחב.`,
        hint1: String.raw`מה אומר אי-השוויון $a_{n+1} \le b_n \le a_n$ על הסדרה $(a_n)$ עצמה?`,
        hint2: String.raw`$(a_n)$ מונוטונית יורדת, לכן יש לה רק שתי אפשרויות: מתכנסת ל-$L \in \mathbb{R}$ (ואז סנדוויץ׳ על $b_n$), או שואפת ל-$-\infty$ (ואז פיצה על $b_n$).`,
        finalAnswer: 'מתכנסת במובן הרחב',
        steps: [
          { label: 'מונוטוניות של $(a_n)$', eq: String.raw`\forall n \ge 1:\; a_{n+1} \le b_n \le a_n \implies a_{n+1} \le a_n` },
          { label: String.raw`מקרה 1: $(a_n)$ מתכנסת ל-$L \in \mathbb{R}$`, eq: String.raw`a_{n+1} \to L \;\land\; a_n \to L \implies b_n \to L` },
          { label: String.raw`מקרה 2: $a_n \to -\infty$ (פיצה)`, eq: String.raw`b_n \le a_n \to -\infty \implies b_n \to -\infty` }
        ],
        graderNote: String.raw`ציין במפורש מדוע $a_{n+1} \to L$ במקרה 1 (תת-סדרה של סדרה מתכנסת) וטפל בשני המקרים של סדרה יורדת.`
      },
      {
        id: 'pe-t23w-6b',
        exam: 'טכניון חורף 2023',
        examRef: 'שאלה 6ב (10 נק׳)',
        topic: 'e, חזקות ומבחני מנה/שורש',
        skills: ['צורת 1^∞ והכללת המספר e'],
        relatedTheorem: 'הכללת הגבול של e',
        shortTitle: String.raw`גבול בצורת $e$: $\frac{9^{2n-1} \cdot n^{4n}}{(3n-1)^{4n}}$`,
        question: 'חשבו את הגבול אם הוא קיים במובן הרחב, או הסבירו מדוע אינו קיים:',
        eq: String.raw`\lim_{n\to\infty} \frac{9^{2n-1} \cdot n^{4n}}{(3n - 1)^{4n}}`,
        hint1: String.raw`שים לב ש-$9^{2n-1} = \frac{1}{9} \cdot 3^{4n}$. אחד את הכל תחת החזקה $4n$!`,
        hint2: String.raw`מקבלים $\frac{1}{9}\left(\frac{3n}{3n-1}\right)^{4n} = \frac{1}{9}\left(1 + \frac{1}{3n-1}\right)^{4n}$ — צורת $1^\infty$ עם הכללת $e$.`,
        finalAnswer: String.raw`$\frac{e^{4/3}}{9}$`,
        steps: [
          { label: 'איחוד חזקות $4n$', eq: String.raw`\frac{9^{2n-1} n^{4n}}{(3n-1)^{4n}} = \frac{1}{9}\left(\frac{3n}{3n-1}\right)^{4n} = \frac{1}{9}\left(1 + \frac{1}{3n-1}\right)^{4n}` },
          { label: String.raw`שכתוב להכללת $e$ ($3n-1 \to \infty$)`, eq: String.raw`\frac{1}{9}\left(\left(1 + \frac{1}{3n-1}\right)^{3n-1}\right)^{\frac{4n}{3n-1}}` },
          { label: 'אריתמטיקת חזקות', eq: String.raw`\frac{4n}{3n-1} \to \frac{4}{3} \implies \frac{e^{4/3}}{9}` }
        ],
        graderNote: String.raw`חובה לנמק ש-$3n-1 \to \infty$ לפני שמפעילים את ההכללה של $e$.`
      },
      {
        id: 'pe-t23w-6c',
        exam: 'טכניון חורף 2023',
        examRef: 'שאלה 6ג (10 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'כלל הסנדוויץ׳ + גבול השורש ה-n-י',
        shortTitle: String.raw`גבול של $\frac{\sqrt[n]{1^n + 2^n + \dots + n^n}}{\sqrt{1 + 2 + \dots + n}}$`,
        question: 'חשבו את הגבול אם הוא קיים במובן הרחב, או הסבירו מדוע אינו קיים:',
        eq: String.raw`\lim_{n\to\infty} \frac{\sqrt[n]{1^n + 2^n + \dots + n^n}}{\sqrt{1 + 2 + \dots + n}}`,
        hint1: String.raw`במכנה יש סכום סדרה חשבונית ידוע; במונה חסום את $1^n + \dots + n^n$ מלמטה ב-$n^n$ ומלמעלה ב-$n \cdot n^n$.`,
        hint2: String.raw`מקבלים סנדוויץ׳ בין $\frac{n}{\sqrt{n(n+1)/2}}$ לבין $\frac{n\sqrt[n]{n}}{\sqrt{n(n+1)/2}}$, ומשתמשים ב-$\sqrt[n]{n} \to 1$.`,
        finalAnswer: String.raw`$\sqrt{2}$`,
        steps: [
          { label: 'חסימת המונה', eq: String.raw`n = \sqrt[n]{n^n} \le \sqrt[n]{1^n + \dots + n^n} \le \sqrt[n]{n \cdot n^n} = n \sqrt[n]{n}` },
          { label: 'פישוט המכנה (סכום חשבוני)', eq: String.raw`\sqrt{1 + 2 + \dots + n} = \sqrt{\frac{n(n+1)}{2}} = n\sqrt{\frac{1 + \frac{1}{n}}{2}}` },
          { label: String.raw`סנדוויץ׳ + $\sqrt[n]{n} \to 1$`, eq: String.raw`\frac{1}{\sqrt{\frac{1+\frac{1}{n}}{2}}} \le a_n \le \frac{\sqrt[n]{n}}{\sqrt{\frac{1+\frac{1}{n}}{2}}} \implies a_n \to \sqrt{2}` }
        ],
        graderNote: String.raw`זכור להשוות גם מול גיליון 3 שאלה 4 — שם המכנה היה בלי שורש ולכן הגבול יצא $0$; כאן המכנה עם שורש ולכן יוצא $\sqrt{2}$!`
      },

      // --- טכניון סימולציה חורף 2023 ---
      {
        id: 'pe-t23sim-5a',
        exam: 'טכניון סימולציה 2023',
        examRef: 'שאלה 5א (15 נק׳)',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'אפיון התכנסות לסדרה חסומה (גבול חלקי יחיד / BW)',
        shortTitle: String.raw`תת-סדרת האיברים $\le \frac{L_1+L_2}{2}$ כשיש בדיוק 2 גבולות חלקיים`,
        question: String.raw`נתונה סדרה חסומה $(a_n)$ שיש לה בדיוק שני גבולות חלקיים $L_1 < L_2$. נגדיר תת-סדרה $(a_{n_k})$ ע״י כל האינדקסים המקיימים $a_{n_k} \le \frac{L_1 + L_2}{2}$ (בסדר עולה). הוכיחו כי $\lim_{k\to\infty} a_{n_k} = L_1$.`,
        hint1: String.raw`הסדרה $(a_{n_k})$ חסומה! איזה אפיון מוכיח שסדרה חסומה מתכנסת ל-$L_1$?`,
        hint2: String.raw`הראה של-$(a_{n_k})$ יש גבול חלקי יחיד והוא $L_1$: כל גבול חלקי $K$ שלה הוא גבול חלקי של $(a_n)$ (לכן $L_1$ או $L_2$), ומתכונות סדר $K \le \frac{L_1+L_2}{2} < L_2$.`,
        finalAnswer: String.raw`$\lim_{k\to\infty} a_{n_k} = L_1$`,
        steps: [
          { label: 'חסימות (תנאי סף ל-BW): מתת-סדרה של חסומה', eq: String.raw`\exists M > 0\; \forall n:\; \lvert a_n \rvert \le M \implies \forall k:\; \lvert a_{n_k} \rvert \le M` },
          { label: 'כל גבול חלקי $K$ של $(a_{n_k})$', eq: String.raw`K \in \{L_1, L_2\} \;\land\; K \le \frac{L_1 + L_2}{2} < L_2 \implies K = L_1` },
          { label: 'אפיון גבול חלקי יחיד לסדרה חסומה', eq: String.raw`\mathcal{L}(a_{n_k}) = \{L_1\} \implies \lim_{k\to\infty} a_{n_k} = L_1` }
        ],
        graderNote: String.raw`שאלת הוכחה תיאורטית מעולה על BW! חובה לציין ש-$(a_{n_k})$ אינסופית (כי $L_1 < \frac{L_1+L_2}{2}$ גבול חלקי) וש-$(a_{n_k})$ חסומה.`
      },
      {
        id: 'pe-t23sim-5b',
        exam: 'טכניון סימולציה 2023',
        examRef: 'שאלה 5ב (15 נק׳)',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['הפרכה ודוגמאות נגדיות', 'תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'קבוצת הגבולות החלקיים של סדרה מחזורית',
        shortTitle: String.raw`בניית סדרה חסומה עם גבולות חלקיים $-1, 1$ כך ש-$a_{n_k} \not\to -1$`,
        question: String.raw`מצאו סדרה חסומה $(a_n)$ שהמספרים $-1$ ו-$1$ הם גבולות חלקיים שלה. נבחר בסדר הופעתם את כל איברי הסדרה שמקיימים $a_n \le 0$. הראו שתת-הסדרה המתקבלת אינה מתכנסת לערך $-1$.`,
        hint1: String.raw`מותר שלסדרה יהיו גבולות חלקיים נוספים מלבד $-1$ ו-$1$.`,
        hint2: String.raw`הוסף גבול חלקי שלישי שנמצא מתחת או שווה ל-$0$ (למשל $0$ עצמו!).`,
        finalAnswer: String.raw`$-1, 0, 1, -1, 0, 1, \dots$`,
        steps: [
          { label: 'הגדרת הסדרה (מחזורית באורך 3)', eq: String.raw`a_{3k-2} = -1 \quad,\quad a_{3k-1} = 0 \quad,\quad a_{3k} = 1` },
          { label: 'בדיקת התנאים', eq: String.raw`\lvert a_n \rvert \le 1 \quad,\quad \mathcal{L} = \{-1, 0, 1\}` },
          { label: String.raw`תת-הסדרה של האיברים $\le 0$`, eq: String.raw`(a_{n_k}) = (-1, 0, -1, 0, \dots) \implies \nexists \lim_{k\to\infty} a_{n_k}` }
        ],
        graderNote: String.raw`ודאו שהסדרה חסומה, ששני הערכים הנתונים הם גבולות חלקיים שלה, ושתת-הסדרה שנבחרה אינה מתכנסת לערך $-1$.`,
      },
      {
        id: 'pe-t23sim-6a',
        exam: 'טכניון סימולציה 2023',
        examRef: 'שאלה 6א (10 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'כלל הסנדוויץ׳ לסכומים (חסימת מכנה בלבד)',
        shortTitle: String.raw`סכום $\sum_{k=1}^n \frac{k}{n^2+k}$ (סנדוויץ׳ + סכום חשבוני)`,
        question: 'חשבו את הגבול אם הוא קיים במובן הרחב, או הסבירו מדוע אינו קיים:',
        eq: String.raw`\lim_{n\to\infty} \sum_{k=1}^n \frac{k}{n^2 + k} = \lim_{n\to\infty} \left(\frac{1}{n^2+1} + \frac{2}{n^2+2} + \dots + \frac{n}{n^2+n}\right)`,
        hint1: String.raw`אם תחליף גם את המונה $k$ ב-$1$ וב-$n$, הקצוות ייצאו שונים ($0$ ו-$1$)! השאר את המונה $k$ כמו שהוא!`,
        hint2: String.raw`החלף רק את המכנה $n^2+k$ במכנה הקטן ($n^2+1$) ובמכנה הגדול ($n^2+n$), והשתמש בנוסחת $1+2+\dots+n = \frac{n(n+1)}{2}$.`,
        finalAnswer: String.raw`$\frac{1}{2}$`,
        steps: [
          { label: 'חסימת המכנה בלבד (המונה $k$ נשאר!)', eq: String.raw`\sum_{k=1}^n \frac{k}{n^2 + n} \le \sum_{k=1}^n \frac{k}{n^2 + k} \le \sum_{k=1}^n \frac{k}{n^2 + 1}` },
          { label: 'סכום סדרה חשבונית במונה', eq: String.raw`\frac{n(n+1)}{2(n^2+n)} \le a_n \le \frac{n(n+1)}{2(n^2+1)}` },
          { label: String.raw`שני הקצוות שואפים ל-$\frac{1}{2}$ ← סנדוויץ׳`, eq: String.raw`\lim_{n\to\infty} a_n = \frac{1}{2}` }
        ],
        graderNote: 'טריק קריטי: אם המונה משתנה מ-$1$ עד $n$, החלפה גסה מדי ב-$1$ ו-$n$ מפילה את הסנדוויץ׳ — חוסמים רק את המכנה!'
      },
      {
        id: 'pe-t23sim-6b',
        exam: 'טכניון סימולציה 2023',
        examRef: 'שאלה 6ב (10 נק׳)',
        topic: 'e, חזקות ומבחני מנה/שורש',
        skills: ['מבחן המנה וכלל הפיצה'],
        relatedTheorem: 'כלל הפיצה + חסימת עצרת',
        shortTitle: String.raw`גבול של $\sqrt[n]{n!}$ (פיצה עם חצי מהגורמים)`,
        question: 'חשבו את הגבול אם הוא קיים במובן הרחב, או הסבירו מדוע אינו קיים:',
        eq: String.raw`\lim_{n\to\infty} \sqrt[n]{n!}`,
        hint1: String.raw`אסור "להשאיף בחלקים" ($\sqrt[n]{1}\cdots\sqrt[n]{n} \to 1$)! איך חוסמים את $n!$ מלמטה?`,
        hint2: String.raw`זרוק את החצי הקטן של הגורמים ב-$n!$ — נשארים לפחות $\frac{n}{2}$ גורמים שכל אחד מהם $\ge \frac{n}{2}$. ואז כלל הפיצה!`,
        finalAnswer: String.raw`$\infty$`,
        steps: [
          { label: 'חסימת $n!$ ע״י החצי הגדול של הגורמים', eq: String.raw`n! = 1 \cdot 2 \cdots n \ge \left(\frac{n}{2}\right)^{\frac{n}{2}}` },
          { label: 'הוצאת שורש $n$-י', eq: String.raw`\sqrt[n]{n!} \ge \left(\left(\frac{n}{2}\right)^{\frac{n}{2}}\right)^{\frac{1}{n}} = \sqrt{\frac{n}{2}}` },
          { label: 'כלל הפיצה', eq: String.raw`\sqrt{\frac{n}{2}} \to \infty \implies \lim_{n\to\infty} \sqrt[n]{n!} = \infty` }
        ],
        graderNote: String.raw`אפשר גם להראות שלכל $M > 0$ מתקיים $\frac{M^n}{n!} \to 0$ (מבחן המנה), לכן החל ממקום מסוים $n! > M^n \implies \sqrt[n]{n!} > M$.`
      },

      // --- טכניון אביב 2023 ---
      {
        id: 'pe-t23s-5a',
        exam: 'טכניון אביב 2023',
        examRef: 'שאלה 5א (15 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה (צמוד / חימום)'],
        relatedTheorem: 'הגדרת גבול סופי + כפל בצמוד',
        shortTitle: String.raw`הוכחה לפי הגדרה: $a_n \to L > 0 \implies \sqrt{a_n} \to \sqrt{L}$`,
        question: String.raw`תהי $(a_n)$ סדרה אי-שלילית ויהי $L > 0$. הוכיחו לפי הגדרת הגבול בלבד: אם $\lim_{n\to\infty} a_n = L$, אז $\lim_{n\to\infty} \sqrt{a_n} = \sqrt{L}$.`,
        hint1: String.raw`הכפל וחלק את $\lvert \sqrt{a_n} - \sqrt{L} \rvert$ בצמוד $\sqrt{a_n} + \sqrt{L}$.`,
        hint2: String.raw`מכיוון ש-$a_n \ge 0$, המכנה מקיים $\sqrt{a_n} + \sqrt{L} \ge \sqrt{L} > 0$, לכן $\lvert \sqrt{a_n} - \sqrt{L} \rvert \le \frac{\lvert a_n - L \rvert}{\sqrt{L}}$.`,
        finalAnswer: String.raw`$\varepsilon_0 = \varepsilon\sqrt{L}$`,
        steps: [
          { label: 'כפל וחילוק בצמוד + חסימת מכנה', eq: String.raw`\lvert \sqrt{a_n} - \sqrt{L} \rvert = \frac{\lvert a_n - L \rvert}{\sqrt{a_n} + \sqrt{L}} \le \frac{\lvert a_n - L \rvert}{\sqrt{L}}` },
          { label: String.raw`הפעלת ההגדרה עבור $\varepsilon_0 = \varepsilon\sqrt{L} > 0$`, eq: String.raw`\exists N \in \mathbb{N}\; \forall n > N:\; \lvert a_n - L \rvert < \varepsilon\sqrt{L}` },
          { label: 'סיכום', eq: String.raw`\forall n > N:\; \lvert \sqrt{a_n} - \sqrt{L} \rvert \le \frac{\lvert a_n - L \rvert}{\sqrt{L}} < \varepsilon` }
        ],
        graderNote: String.raw`הערת בודק בטכניון: ההוכחה מתחילה תמיד ב-"יהי $\varepsilon > 0$" ואסור להגביל את $\varepsilon$; בוחרים $\varepsilon_0$ מתאים לנתון $a_n \to L$.`
      },
      {
        id: 'pe-t23s-6a',
        exam: 'טכניון אביב 2023',
        examRef: 'שאלה 6א (10 נק׳)',
        topic: 'e, חזקות ומבחני מנה/שורש',
        skills: ['מבחן המנה וכלל הפיצה'],
        relatedTheorem: 'מבחן המנה לסדרות חיוביות + שקילות ערך מוחלט באפס',
        shortTitle: String.raw`גבול של $\frac{n!}{(-\pi n)^n}$ (ערך מוחלט + מבחן המנה)`,
        question: 'קבעו האם קיים הגבול במובן הרחב. אם קיים חשבו אותו, ואם לא הוכיחו זאת:',
        eq: String.raw`\lim_{n\to\infty} \frac{n!}{(-\pi n)^n}`,
        hint1: String.raw`הסדרה מחליפה סימן (יש $(-\pi)^n$ במכנה), אז אסור להפעיל מבחן מנה ישירות עליה! על מה כן מפעילים?`,
        hint2: String.raw`הסתכל על $\lvert a_n \rvert = \frac{n!}{\pi^n n^n} > 0$, הפעל מבחן המנה (יוצא $\frac{1}{\pi e} < 1$), ואז השתמש ב-$\lvert a_n \rvert \to 0 \iff a_n \to 0$.`,
        finalAnswer: '$0$',
        steps: [
          { label: 'מעבר לערך מוחלט (חיובי ממש!)', eq: String.raw`\lvert a_n \rvert = \frac{n!}{\pi^n n^n} > 0` },
          { label: String.raw`מבחן המנה על $\lvert a_n \rvert$`, eq: String.raw`\frac{\lvert a_{n+1} \rvert}{\lvert a_n \rvert} = \frac{1}{\pi}\left(\frac{n}{n+1}\right)^n = \frac{1}{\pi \left(1 + \frac{1}{n}\right)^n} \to \frac{1}{\pi e} < 1` },
          { label: 'מסקנה + שקילות ערך מוחלט באפס', eq: String.raw`\lvert a_n \rvert \to 0 \implies \lim_{n\to\infty} a_n = 0` }
        ],
        graderNote: 'טעות נפוצה מהפתרון הרשמי: להפעיל מבחן מנה על $a_n$ בלי ערך מוחלט (הסדרה אינה חיובית!).'
      },
      {
        id: 'pe-t23s-6b',
        exam: 'טכניון אביב 2023',
        examRef: 'שאלה 6ב (10 נק׳)',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['תתי-סדרות ובולצאנו-ויירשטראס', 'צורת 1^∞ והכללת המספר e'],
        relatedTheorem: 'שלילת גבול בעזרת שתי תתי-סדרות + הכללת e',
        shortTitle: String.raw`גבול של $\frac{\cos(\pi n)}{(1 + \frac{2}{n})^n}$ (שתי תתי-סדרות)`,
        question: 'קבעו האם קיים הגבול במובן הרחב. אם קיים חשבו אותו, ואם לא הוכיחו זאת:',
        eq: String.raw`\lim_{n\to\infty} \frac{\cos(\pi n)}{\left(1 + \frac{2}{n}\right)^n}`,
        hint1: String.raw`$\cos(\pi n) = (-1)^n$, והמכנה שואף ל-$e^2 \neq 0$.`,
        hint2: String.raw`פצל לתת-סדרה זוגית ($2k$) ואי-זוגית ($2k+1$) והראה שהן שואפות ל-$\frac{1}{e^2}$ ול-$-\frac{1}{e^2}$.`,
        finalAnswer: 'הגבול לא קיים',
        steps: [
          { label: 'גבול המכנה (הכללת $e$)', eq: String.raw`\left(1 + \frac{2}{n}\right)^n = \left(\left(1 + \frac{1}{n/2}\right)^{n/2}\right)^2 \to e^2` },
          { label: 'תת-סדרה זוגית ואי-זוגית', eq: String.raw`a_{2k} \to \frac{1}{e^2} \quad,\quad a_{2k+1} \to -\frac{1}{e^2}` },
          { label: 'גבולות חלקיים שונים', eq: String.raw`\frac{1}{e^2} \neq -\frac{1}{e^2} \implies \nexists \lim_{n\to\infty} a_n` }
        ],
        graderNote: 'שוב — להפרכת קיום גבול תמיד הצג 2 תתי-סדרות מפורשות ולא "מתכנסת כפול לא מתכנסת".'
      },

      // --- ת״א (יוחאי מעין) חורף 2026 ---
      {
        id: 'pe-tau26w-3a',
        exam: 'ת״א חורף 2026',
        examRef: 'שאלה 3א (20 נק׳)',
        topic: 'e, חזקות ומבחני מנה/שורש',
        skills: ['צורת 1^∞ והכללת המספר e'],
        relatedTheorem: 'הכללת הגבול של e + כלל הפיצה',
        shortTitle: String.raw`צורת $1^\infty$: $\left(1 + \frac{1}{2n^2+3n+1}\right)^{5n^2+7n+11}$`,
        question: 'בדקו האם הגבול הנתון קיים במובן הרחב. אם כן מצאו אותו, אחרת הוכיחו שלא קיים:',
        eq: String.raw`\lim_{n\to\infty} \left(1 + \frac{1}{2n^2 + 3n + 1}\right)^{5n^2 + 7n + 11}`,
        hint1: String.raw`הבסיס שואף ל-$1$ והמעריך ל-$\infty$ — צורת $1^\infty$ הקלאסית להכללת $e$.`,
        hint2: String.raw`כתוב $\left(\left(1+\frac{1}{c_n}\right)^{c_n}\right)^{\frac{5n^2+7n+11}{c_n}}$ עם $c_n = 2n^2+3n+1$, והצדק ש-$c_n \to \infty$ (למשל ע״י פיצה).`,
        finalAnswer: String.raw`$e^{5/2}$`,
        steps: [
          { label: 'שכתוב לצורת הכללת $e$', eq: String.raw`\left(\left(1 + \frac{1}{2n^2+3n+1}\right)^{2n^2+3n+1}\right)^{\frac{5n^2+7n+11}{2n^2+3n+1}}` },
          { label: String.raw`הצדקת $c_n \to \infty$ (פיצה)`, eq: String.raw`2n^2 + 3n + 1 \ge n \to \infty \implies \left(1 + \frac{1}{c_n}\right)^{c_n} \to e` },
          { label: 'גבול המעריך ואריתמטיקת חזקות', eq: String.raw`\frac{5n^2+7n+11}{2n^2+3n+1} \to \frac{5}{2} \implies e^{5/2}` }
        ],
        graderNote: String.raw`בפתרון הרשמי של יוחאי מעין יש דגש מפורש על הוכחת $2n^2+3n+1 \to \infty$ (פיצה) לפני הפעלת ההכללה.`
      },
      {
        id: 'pe-tau26w-3b',
        exam: 'ת״א חורף 2026',
        examRef: 'שאלה 3ב (20 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'כלל הסנדוויץ׳ לסכום של n מחוברים',
        shortTitle: String.raw`סכום $n$ שברים: $\sum_{k=1}^n \frac{n^3+k^2}{2n^4-k}$`,
        question: 'בדקו האם הגבול הנתון קיים במובן הרחב. אם כן מצאו אותו, אחרת הוכיחו שלא קיים:',
        eq: String.raw`\lim_{n\to\infty} \left(\frac{n^3 + 1}{2n^4 - 1} + \frac{n^3 + 4}{2n^4 - 2} + \dots + \frac{n^3 + n^2}{2n^4 - n}\right)`,
        hint1: String.raw`מצא את המחובר הקטן ביותר ($k=1$) ואת המחובר הגדול ביותר ($k=n$) מבין $n$ המחוברים.`,
        hint2: String.raw`הצדק שכל המונים והמכנים חיוביים, ואז כפול ב-$n$ משני הצדדים והפעל סנדוויץ׳.`,
        finalAnswer: String.raw`$\frac{1}{2}$`,
        steps: [
          { label: String.raw`לכל $1 \le k \le n$ (מונים ומכנים חיוביים)`, eq: String.raw`\frac{n^3+1}{2n^4-1} \le \frac{n^3+k^2}{2n^4-k} \le \frac{n^3+n^2}{2n^4-n}` },
          { label: 'סכימה על $n$ מחוברים', eq: String.raw`n \cdot \frac{n^3+1}{2n^4-1} \le a_n \le n \cdot \frac{n^3+n^2}{2n^4-n}` },
          { label: String.raw`שני הקצוות שואפים ל-$\frac{1}{2}$ ← סנדוויץ׳`, eq: String.raw`\lim_{n\to\infty} a_n = \frac{1}{2}` }
        ],
        graderNote: 'ציין במפורש שהמונה והמכנה תמיד חיוביים כדי להצדיק ש-$k=1$ הוא הקטן ביותר ו-$k=n$ הגדול ביותר.'
      },
      {
        id: 'pe-tau26w-4a',
        exam: 'ת״א חורף 2026',
        examRef: 'שאלה 4א (20 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה (צמוד / חימום)'],
        relatedTheorem: 'הוכחת גבול לפי הגדרה: סיבוב חימום + מקסימום N',
        shortTitle: String.raw`הוכחה לפי הגדרה: $a_n \to L \implies a_n^2 \to L^2$`,
        question: String.raw`נניח כי $\lim_{n\to\infty} a_n = L$ (כאשר $L \in \mathbb{R}$). הוכיחו לפי הגדרת הגבול כי $\lim_{n\to\infty} a_n^2 = L^2$.`,
        hint1: String.raw`פרק $\lvert a_n^2 - L^2 \rvert = \lvert a_n + L \rvert \lvert a_n - L \rvert$. איך נפטרים מהתלות של $\lvert a_n + L \rvert$ ב-$n$?`,
        hint2: String.raw`עשה "סיבוב חימום" עם $\varepsilon_0 = 1$ כדי לקבל $N_0$ שלכל $n > N_0$, $\lvert a_n \rvert < 1 + \lvert L \rvert$. ואז התאם $N_1$ ל-$\frac{\varepsilon}{1+2\lvert L \rvert}$ ובחר $N = \max\{N_0, N_1\}$.`,
        finalAnswer: String.raw`$N = \max\{N_0, N_1\}$`,
        steps: [
          { label: 'פירוק + אי-שוויון המשולש', eq: String.raw`\lvert a_n^2 - L^2 \rvert = \lvert a_n + L \rvert \lvert a_n - L \rvert \le (\lvert a_n \rvert + \lvert L \rvert)\lvert a_n - L \rvert` },
          { label: String.raw`סיבוב חימום ($\varepsilon_0 = 1$)`, eq: String.raw`\exists N_0\; \forall n > N_0:\; \lvert a_n - L \rvert < 1 \implies \lvert a_n \rvert < 1 + \lvert L \rvert` },
          { label: String.raw`התאמת $\varepsilon_1$ ו-$N = \max\{N_0, N_1\}$`, eq: String.raw`\lvert a_n - L \rvert < \frac{\varepsilon}{1 + 2\lvert L \rvert} \implies \lvert a_n^2 - L^2 \rvert < \varepsilon` }
        ],
        graderNote: String.raw`זו התבנית הכי חשובה של הוכחות $\varepsilon$ ו-$N$! זכור תמיד: חסם קבוע ($\varepsilon_0 = 1$) ← $\varepsilon_1$ ← $N = \max\{N_0, N_1\}$.`
      },
      {
        id: 'pe-tau26w-4b',
        exam: 'ת״א חורף 2026',
        examRef: 'שאלה 4ב (20 נק׳)',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['הפרכה ודוגמאות נגדיות', 'צורת 1^∞ והכללת המספר e'],
        relatedTheorem: 'הגדרת המספר e וצורת אי-ודאות 1 בחזקת אינסוף',
        shortTitle: String.raw`הוכח/הפרך: $a_n \to L > 0 \implies \left(\frac{a_n}{L}\right)^n \to 1$`,
        question: String.raw`נתון כי $\lim_{n\to\infty} a_n = L > 0$. הוכיחו (לאו דווקא לפי הגדרת הגבול) או הפריכו ע״י דוגמה נגדית מנומקת:`,
        eq: String.raw`\lim_{n\to\infty} \left(\frac{a_n}{L}\right)^n = 1`,
        hint1: String.raw`הבסיס $\frac{a_n}{L}$ שואף ל-$1$ והמעריך הוא $n \to \infty$ — איזו צורת אי-ודאות זו?`,
        hint2: String.raw`זו צורת $1^\infty$! נסה $L = 1$ וסדרה מפורסמת השואפת ל-$1$ שבחזקת $n$ לא נותנת $1$.`,
        finalAnswer: String.raw`לא נכון ($a_n = 1 + \frac{1}{n}$)`,
        steps: [
          { label: 'בחירת דוגמה נגדית', eq: String.raw`L = 1 > 0 \quad,\quad a_n = 1 + \frac{1}{n}` },
          { label: 'בדיקת התנאים', eq: String.raw`\lim_{n\to\infty} a_n = 1 + 0 = 1 = L` },
          { label: 'חישוב הגבול (סתירה)', eq: String.raw`\lim_{n\to\infty} \left(\frac{a_n}{L}\right)^n = \lim_{n\to\infty} \left(1 + \frac{1}{n}\right)^n = e \ge 2 \neq 1` }
        ],
        graderNote: String.raw`הפרכה של 3 שורות ששווה 20 נקודות! ברגע שרואים ביטוי בצורת $1^\infty$, הדוגמה הנגדית האינסטינקטיבית היא $1 + \frac{1}{n}$.`
      },

      // --- ת״א חורף 2023 ---
      {
        id: 'pe-tau23w-1',
        exam: 'ת״א חורף 2023',
        examRef: 'שאלה 1 (20 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה (צמוד / חימום)'],
        relatedTheorem: 'הגדרת גבול סופי + הקטנת מכנה חיובי',
        shortTitle: String.raw`הוכחה לפי הגדרה: $\frac{8n^2+6n}{4n^2+3n+1} \to 2$`,
        question: 'צטטו את הגדרת הגבול והוכיחו לפי ההגדרה:',
        eq: String.raw`\lim_{n\to\infty} \frac{8n^2 + 6n}{4n^2 + 3n + 1} = 2`,
        hint1: String.raw`עשה מכנה משותף בתוך $\bigl\lvert a_n - 2 \bigr\rvert$ — המונה מצטמצם לקבוע!`,
        hint2: String.raw`מקבלים $\frac{2}{4n^2 + 3n + 1}$. הגדל את השבר ע״י השמטת $3n+1 > 0$ מהמכנה כדי לקבל $\frac{1}{2n^2} < \varepsilon$.`,
        finalAnswer: String.raw`$N = \left\lfloor \frac{1}{\sqrt{2\varepsilon}} \right\rfloor + 1$`,
        steps: [
          { label: 'מכנה משותף ופישוט', eq: String.raw`\Bigl\lvert \frac{8n^2+6n}{4n^2+3n+1} - 2 \Bigr\rvert = \frac{2}{4n^2 + 3n + 1}` },
          { label: 'הגדלת השבר (הקטנת מכנה חיובי)', eq: String.raw`\frac{2}{4n^2 + 3n + 1} < \frac{2}{4n^2} = \frac{1}{2n^2}` },
          { label: String.raw`בחירת $N = \lfloor \frac{1}{\sqrt{2\varepsilon}} \rfloor + 1 \in \mathbb{N}$`, eq: String.raw`\forall n > N:\; \frac{1}{2n^2} < \frac{1}{2N^2} < \varepsilon` }
        ],
        graderNote: String.raw`זכור תמיד לבדוק ש-$N \in \mathbb{N}$ (ע״י $\lfloor \dots \rfloor + 1$) ולכתוב את כיוון האי-שוויון הסופי במפורש.`
      },
      {
        id: 'pe-tau23w-2',
        exam: 'ת״א חורף 2023',
        examRef: 'שאלה 2 (20 נק׳)',
        topic: 'e, חזקות ומבחני מנה/שורש',
        skills: ['מבחן המנה וכלל הפיצה'],
        relatedTheorem: 'מבחן המנה לסדרות חיוביות',
        shortTitle: String.raw`גבול של $\frac{n^n}{n!}$ (מבחן המנה)`,
        question: 'האם הגבול הנתון קיים במובן הרחב? אם כן חשבו אותו, אחרת הוכיחו שאינו קיים:',
        eq: String.raw`\lim_{n\to\infty} \frac{n^n}{n!}`,
        hint1: String.raw`סדרה חיובית עם עצרת $n!$ ו-$n^n$ — מבחן המנה.`,
        hint2: String.raw`חשב $\frac{a_{n+1}}{a_n}$ — הכל מצטמצם אל $\left(1 + \frac{1}{n}\right)^n \to e > 1$.`,
        finalAnswer: String.raw`$\infty$`,
        steps: [
          { label: 'תנאי סף (חיובית ממש)', eq: String.raw`a_n = \frac{n^n}{n!} > 0` },
          { label: 'חישוב המנה', eq: String.raw`\frac{a_{n+1}}{a_n} = \frac{(n+1)^{n+1} n!}{(n+1)! n^n} = \left(\frac{n+1}{n}\right)^n = \left(1+\frac{1}{n}\right)^n \to e > 1` },
          { label: 'מסקנה ממבחן המנה', eq: String.raw`\lim_{n\to\infty} \frac{n^n}{n!} = \infty` }
        ],
        graderNote: String.raw`חובה לציין $a_n > 0$ ו-$e > 1$ (מתוך $2 \le e \le 3$) כדי להצדיק את מבחן המנה.`
      },
      {
        id: 'pe-tau23w-3',
        exam: 'ת״א חורף 2023',
        examRef: 'שאלה 3 (35 נק׳)',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית (אינדוקציה לסדרה רקורסיבית)',
        shortTitle: String.raw`סדרה רקורסיבית: $a_1 = 6,\; a_{n+1} = 5 - \frac{6}{a_n}$`,
        question: 'נתונה הסדרה המוגדרת באופן רקורסיבי. הוכיחו כי הסדרה מתכנסת וחשבו את גבולה:',
        eq: String.raw`a_1 = 6 \quad,\quad a_{n+1} = 5 - \frac{6}{a_n} \quad (n \in \mathbb{N})`,
        hint1: String.raw`חשב $a_1=6, a_2=4, a_3=\frac{7}{2}$ ופתור בטיוטה $L = 5 - \frac{6}{L}$ כדי לנחש את החסם המלרע!`,
        hint2: String.raw`הוכח באינדוקציה (1) חסימות $a_n \ge 3$ (מצדיק גם $a_n > 0$!), ו-(2) יורדת $a_{n+1} < a_n$. משם מונוטונית+חסומה $\implies \exists L$, ו-$a_n \ge 3 \implies L \ge 3 \implies L = 3$.`,
        finalAnswer: '$L = 3$',
        steps: [
          { label: String.raw`אינדוקציה 1: חסימות מלרע ($a_n \ge 3 > 0$)`, eq: String.raw`a_1 = 6 \ge 3 \quad;\quad a_n \ge 3 \implies \frac{6}{a_n} \le 2 \implies a_{n+1} = 5 - \frac{6}{a_n} \ge 3` },
          { label: 'אינדוקציה 2: יורדת ממש ($a_{n+1} < a_n$)', eq: String.raw`a_2 = 4 < 6 = a_1 \quad;\quad 0 < a_{n+1} < a_n \implies 5 - \frac{6}{a_{n+1}} < 5 - \frac{6}{a_n}` },
          { label: 'התכנסות מונוטונית + פסילת $L=2$ מתכונות סדר', eq: String.raw`L = 5 - \frac{6}{L} \implies L \in \{2, 3\} \quad;\quad a_n \ge 3 \implies L \ge 3 \implies L = 3` }
        ],
        graderNote: String.raw`35 נקודות על שאלה אחת! אל תשכח: (א) אינדוקציה תמיד במבנה בסיס-הנחה-צעד; (ב) להצדיק $a_n > 0$ לפני היפוך שבר; (ג) אסור לסמן $L = \lim a_n$ לפני שמוכיחים התכנסות.`
      },
      {
        id: 'pe-tau23w-4a',
        exam: 'ת״א חורף 2023',
        examRef: 'שאלה 4א (15 נק׳)',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['הפרכה ודוגמאות נגדיות'],
        relatedTheorem: 'גבולות מיוחדים של השורש ה-n-י',
        shortTitle: String.raw`הוכח/הפרך: $a_n \to 0 \implies \sqrt[n]{a_n} \to 0$`,
        question: String.raw`קבעו האם הטענה נכונה או לא נכונה. אם נכונה הוכיחו, אחרת הפריכו ע״י דוגמה נגדית מנומקת: אם $\lim_{n\to\infty} a_n = 0$ (עם $a_n > 0$), אז בהכרח $\lim_{n\to\infty} \sqrt[n]{a_n} = 0$.`,
        hint1: String.raw`מה קורה כשלוקחים שורש $n$-י של סדרה ששואפת ל-0 לאט (פולינומית)?`,
        hint2: String.raw`נסה $a_n = \frac{1}{n}$ והשתמש בגבול המיוחד הראשון $\sqrt[n]{n} \to 1$.`,
        finalAnswer: String.raw`לא נכון ($a_n = \frac{1}{n}$)`,
        steps: [
          { label: 'דוגמה נגדית', eq: String.raw`a_n = \frac{1}{n} \to 0` },
          { label: String.raw`חישוב $\sqrt[n]{a_n}$`, eq: String.raw`\lim_{n\to\infty} \sqrt[n]{\frac{1}{n}} = \lim_{n\to\infty} \frac{1}{\sqrt[n]{n}} = \frac{1}{1} = 1 \neq 0` }
        ],
        graderNote: String.raw`שימו לב גם למלכודת נוספת: אפילו עבור $a_n = \frac{1}{2^n} \to 0$ מתקיים $\sqrt[n]{a_n} = \frac{1}{2} \neq 0$!`
      },
      {
        id: 'pe-tau23w-4b',
        exam: 'ת״א חורף 2023',
        examRef: 'שאלה 4ב (15 נק׳)',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'סדרה לא חסומה ← תת-סדרה השואפת לאינסוף',
        shortTitle: String.raw`הוכח/הפרך: $(a_n)$ לא חסומה $\implies$ ל-$\frac{1}{1+a_n^2}$ תת-סדרה ל-0`,
        question: String.raw`קבעו האם הטענה נכונה או לא נכונה ונמקו היטב: אם הסדרה $(a_n)$ אינה חסומה, אז בהכרח לסדרה $\frac{1}{1 + a_n^2}$ יש תת-סדרה המתכנסת ל-$0$.`,
        hint1: String.raw`מה מבטיח משפט תת-הסדרה של סדרה לא חסומה?`,
        hint2: String.raw`קיימת תת-סדרה $a_{n_k} \to \infty$ או $a_{n_k} \to -\infty$. בשני המקרים $a_{n_k}^2 \to \infty$.`,
        finalAnswer: 'נכון',
        steps: [
          { label: 'תת-סדרה של לא חסומה', eq: String.raw`\exists (a_{n_k}):\; a_{n_k} \to \infty \;\lor\; a_{n_k} \to -\infty` },
          { label: 'אריתמטיקת אינסוף', eq: String.raw`a_{n_k}^2 \to \infty \implies 1 + a_{n_k}^2 \to \infty` },
          { label: 'הופכי של אינסוף', eq: String.raw`\lim_{k\to\infty} \frac{1}{1 + a_{n_k}^2} = 0` }
        ],
        graderNote: String.raw`אל תכתוב "$a_n \to \pm\infty$" — סדרה לא חסומה לא חייבת לשאוף ל-$\pm\infty$, רק קיימת לה תת-סדרה כזו!`
      },

      // --- 3 השלמות חובה מהגיליונות ומהרצאה 7 ---
      {
        id: 'pe-hw2-2a',
        exam: 'גיליון 2',
        examRef: 'שאלה 2א',
        hwSubmission: true,
        topic: 'חסמים ו-sup/inf',
        skills: ['אפיון sup/inf ותנאי קושי'],
        relatedTheorem: 'אפיון אפסילון של חסם עליון וחסם תחתון (sup / inf)',
        shortTitle: String.raw`מציאת והוכחת $\sup A, \inf A$ ל-$A = \{\frac{m}{n} \mid m < 2n\}$`,
        question: String.raw`מצאו את $\sup A$ ו-$\inf A$ עבור הקבוצה הבאה, נמקו היטב וקבעו האם הם מתקבלים:`,
        eq: String.raw`A = \left\{\frac{m}{n} \;\middle|\; m, n \in \mathbb{N},\; m < 2n\right\}`,
        hint1: String.raw`קל לראות ש-$0 < \frac{m}{n} < 2$ לכל איבר (לכן לא מתקבלים). הוכח בעזרת אפיון $\varepsilon$!`,
        hint2: String.raw`ל-$\inf A = 0$ בחר $m = 1$ ו-$n > \frac{1}{\varepsilon}$. ל-$\sup A = 2$ בחר $m = 2n - 1$ (בדוק $m < 2n$!) ו-$n > \frac{1}{\varepsilon}$.`,
        finalAnswer: String.raw`$\inf A = 0$, $\sup A = 2$ (לא מתקבלים)`,
        steps: [
          { label: 'חסמים ואי-קבלה', eq: String.raw`0 < \frac{m}{n} < \frac{2n}{n} = 2 \implies 0, 2 \notin A` },
          { label: String.raw`אפיון $\varepsilon$ ל-$\inf A = 0$: בחר $m=1$, $n > \frac{1}{\varepsilon}$`, eq: String.raw`1 < 2n \;\land\; \frac{1}{n} < \varepsilon = 0 + \varepsilon` },
          { label: String.raw`אפיון $\varepsilon$ ל-$\sup A = 2$: בחר $m=2n-1$, $n > \frac{1}{\varepsilon}$`, eq: String.raw`2n - 1 < 2n \;\land\; \frac{2n-1}{n} = 2 - \frac{1}{n} > 2 - \varepsilon` }
        ],
        graderNote: String.raw`חובה לבדוק במפורש שהאיבר שבחרת בשלב ב׳ באמת שייך לקבוצה $A$ (כלומר $m, n \in \mathbb{N}$ ו-$m < 2n$).`
      },
      {
        id: 'pe-hw3-5',
        exam: 'גיליון 3',
        examRef: 'שאלה 5',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'אי-שוויון ברנולי + כלל הסנדוויץ׳',
        shortTitle: String.raw`מכפלת $n$ גורמים $\prod_{k=1}^n \left(1 - \frac{1}{n^2+k}\right)$ (ברנולי)`,
        question: 'חשבו את הגבול:',
        eq: String.raw`\lim_{n\to\infty} \left(1 - \frac{1}{n^2+1}\right)\left(1 - \frac{1}{n^2+2}\right)\cdots\left(1 - \frac{1}{n^2+n}\right)`,
        hint1: String.raw`יש כאן $n$ גורמים (אסור אריתמטיקת מכפלה!). החלף כל גורם בגורם הקטן ביותר כדי לקבל חזקה $n$-ית.`,
        hint2: String.raw`הפעל את אי-שוויון ברנולי על $\left(1 - \frac{1}{n^2+1}\right)^n$ (ודא ש-$x > -1$) וסגור בסנדוויץ׳ מול $1$.`,
        finalAnswer: '$1$',
        steps: [
          { label: 'חסימה ע״י הגורם הקטן ביותר ומלמעלה ב-$1$', eq: String.raw`\left(1 - \frac{1}{n^2+1}\right)^n \le P_n \le 1` },
          { label: String.raw`אי-שוויון ברנולי ($x = -\frac{1}{n^2+1} > -1$)`, eq: String.raw`1 - \frac{n}{n^2+1} \le \left(1 - \frac{1}{n^2+1}\right)^n \le P_n \le 1` },
          { label: 'כלל הסנדוויץ׳', eq: String.raw`1 - \frac{n}{n^2+1} \to 1 \implies \lim_{n\to\infty} P_n = 1` }
        ],
        graderNote: String.raw`חובה לציין ש-$x = -\frac{1}{n^2+1} > -1$ כדי להצדיק שימוש באי-שוויון ברנולי.`
      },
      {
        id: 'pe-lec7-cauchy',
        exam: 'סיכום הרצאה 7',
        examRef: 'עמ׳ 5',
        topic: 'limsup/liminf ותנאי קושי',
        skills: ['אפיון sup/inf ותנאי קושי'],
        relatedTheorem: 'תנאי קושי להתכנסות סדרות',
        shortTitle: String.raw`תנאי קושי: התבדרות $\sum \frac{1}{k}$ והתכנסות $\sum \frac{1}{k^2}$`,
        question: String.raw`הוכיחו באמצעות תנאי קושי: (א) הסדרה $s_n = \sum_{k=1}^n \frac{1}{k}$ אינה מתכנסת; (ב) הסדרה $t_n = \sum_{k=1}^n \frac{1}{k^2}$ מתכנסת.`,
        hint1: String.raw`ל-(א): בדוק $s_{2n} - s_n$. ל-(ב): חסום $\frac{1}{k^2} \le \frac{1}{k(k-1)} = \frac{1}{k-1} - \frac{1}{k}$ (סכום טלסקופי!).`,
        hint2: String.raw`ב-(א) מקבלים $s_{2n} - s_n \ge n \cdot \frac{1}{2n} = \frac{1}{2}$ (שולל קושי עם $\varepsilon = \frac{1}{2}$). ב-(ב) לכל $m > n \ge 2$ מקבלים $t_m - t_n \le \frac{1}{n} - \frac{1}{m} < \frac{1}{n}$.`,
        finalAnswer: String.raw`$(s_n)$ מתבדרת, $(t_n)$ מתכנסת`,
        steps: [
          { label: String.raw`(א) שלילת קושי לסדרה ההרמונית ($\varepsilon = \frac{1}{2}$)`, eq: String.raw`s_{2n} - s_n = \frac{1}{n+1} + \dots + \frac{1}{2n} \ge n \cdot \frac{1}{2n} = \frac{1}{2}` },
          { label: String.raw`(ב) הערכת $t_m - t_n$ (בלי הגבלת הכלליות $m > n \ge 2$)`, eq: String.raw`t_m - t_n = \sum_{k=n+1}^m \frac{1}{k^2} \le \sum_{k=n+1}^m \left(\frac{1}{k-1} - \frac{1}{k}\right) = \frac{1}{n} - \frac{1}{m} < \frac{1}{n}` },
          { label: String.raw`בחירת $N = \lfloor \frac{1}{\varepsilon} \rfloor + 1$`, eq: String.raw`\forall m, n > N:\; \lvert t_m - t_n \rvert < \frac{1}{N} < \varepsilon` }
        ],
        graderNote: String.raw`זכור להשתמש ב-"בלי הגבלת הכלליות $m > n$" (ולטפל ב-$m = n$ בנפרד), ולהתחיל מ-$k \ge 2$ כדי ש-$\frac{1}{k-1}$ יהיה מוגדר.`
      },
      {
        id: 'pe-hw4-2a',
        exam: 'גיליון 4',
        examRef: 'שאלה 2א',
        hwSubmission: true,
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית (אינדוקציה לסדרה רקורסיבית)',
        shortTitle: String.raw`רקורסיה עם פרמטר: $a_1 = b,\; a_{n+1} = a_n^2 - 3a_n + 4$`,
        question: String.raw`יהי $b \in \mathbb{R}$. סדרה מוגדרת ע״י $a_1 = b,\; a_{n+1} = a_n^2 - 3a_n + 4$. מצאו את כל ערכי $b$ שעבורם $(a_n)$ מתכנסת וחשבו את הגבול עבור כל $b$ כזה.`,
        hint1: String.raw`בדוק קודם את סימן ההפרש $a_{n+1} - a_n$ — הוא מתפרק לריבוע שלם לכל $b$!`,
        hint2: String.raw`$a_{n+1} - a_n = (a_n - 2)^2 \ge 0$, ולכן הסדרה תמיד עולה. הערך המועמד היחיד לגבול הוא $L = 2$; פצל ל-$b \in [1, 2]$, $b > 2$ ו-$b < 1$ (בדוק את $a_2 - 2$).`,
        finalAnswer: String.raw`מתכנסת אמ״ם $b \in [1, 2]$, והגבול הוא $2$`,
        steps: [
          { label: String.raw`מונוטוניות עולה לכל $b \in \mathbb{R}$ + מועמד לגבול`, eq: String.raw`a_{n+1} - a_n = (a_n - 2)^2 \ge 0 \quad,\quad L = L^2 - 3L + 4 \implies L = 2` },
          { label: String.raw`מקרה $1 \le b \le 2$: אינדוקציה ש-$1 \le a_n \le 2$`, eq: String.raw`a_{n+1} - 2 = (a_n - 1)(a_n - 2) \le 0 \implies 1 \le a_n \le 2 \implies a_n \to 2` },
          { label: String.raw`מקרים $b > 2$ ו-$b < 1$: אינה חסומה מלמעלה ב-$2$`, eq: String.raw`b > 2 \implies a_n \ge b > 2 \quad;\quad b < 1 \implies a_2 - 2 = (b-1)(b-2) > 0 \implies a_n \ge a_2 > 2 \implies a_n \to \infty` }
        ],
        graderNote: String.raw`אל תשכח לטפל במקרה $b < 1$ בנפרד: כבר בצעד הראשון $a_2 > 2$, ומשם הסדרה העולה נתקעת מעל $2$ ולא יכולה להתכנס ל-$2$.`
      },
      {
        id: 'pe-hw4-5',
        exam: 'גיליון 4',
        examRef: 'שאלה 5',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית + אי-שוויון הממוצעים (AM-GM)',
        shortTitle: String.raw`רקורסיה עם AM-GM: $a_1 = 1,\; a_{n+1} = \frac{1}{2}(a_n + \frac{2}{a_n})$`,
        question: 'הוכיחו כי הסדרה הנתונה מתכנסת, ומצאו את הגבול שלה:',
        eq: String.raw`a_1 = 1 \quad,\quad a_{n+1} = \frac{1}{2}\left(a_n + \frac{2}{a_n}\right) \quad (n \in \mathbb{N})`,
        hint1: String.raw`איך חוסמים מלמטה ביטוי מהצורה $\frac{1}{2}(x + \frac{2}{x})$ בלי להסתבך באינדוקציה?`,
        hint2: String.raw`לכל $n \ge 1$ הסדרה חיובית (באינדוקציה) ולפי AM-GM מתקיים $a_{n+1} \ge \sqrt{2}$, כלומר $a_n \ge \sqrt{2}$ לכל $n \ge 2$. בדוק $a_{n+1} - a_n$ החל מ-$n = 2$.`,
        finalAnswer: String.raw`$L = \sqrt{2}$`,
        steps: [
          { label: String.raw`חיוביות באינדוקציה + חסימות מלמטה מ-$n \ge 2$ ע״י AM-GM`, eq: String.raw`a_n > 0 \;\land\; \forall n \ge 1:\; a_{n+1} = \frac{1}{2}\left(a_n + \frac{2}{a_n}\right) \ge \sqrt{a_n \cdot \frac{2}{a_n}} = \sqrt{2}` },
          { label: String.raw`מונוטוניות יורדת החל מ-$n = 2$`, eq: String.raw`\forall n \ge 2:\; a_{n+1} - a_n = \frac{2 - a_n^2}{2a_n} \le 0` },
          { label: 'משפט ההתכנסות המונוטונית + חישוב הגבול', eq: String.raw`\exists L \ge \sqrt{2}:\; L = \frac{1}{2}\left(L + \frac{2}{L}\right) \implies L^2 = 2 \implies L = \sqrt{2}` }
        ],
        graderNote: String.raw`שים לב ש-$a_1 = 1 < \sqrt{2} \le a_2 = \frac{3}{2}$, ולכן המונוטוניות היורדת מתחילה רק מ-$n \ge 2$ — התכנסות נקבעת רק לפי האיברים החל ממקום מסוים!`
      },
      {
        id: 'pe-hw4-2b',
        exam: 'גיליון 4',
        examRef: 'שאלה 2ב',
        hwSubmission: true,
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית (אינדוקציה לסדרה רקורסיבית)',
        shortTitle: String.raw`רקורסיה לא-אוטונומית: $a_1 = 1,\; a_{n+1} = \frac{1}{2}a_n + \frac{1}{n+1}$`,
        question: 'סדרה מוגדרת ע״י נוסחת הנסיגה הבאה. הוכיחו כי $(a_n)$ מתכנסת וחשבו את גבולה:',
        eq: String.raw`a_1 = 1 \quad,\quad a_{n+1} = \frac{1}{2}a_n + \frac{1}{n+1} \quad (n \in \mathbb{N})`,
        hint1: String.raw`אי אפשר לחשב את $a_{n+1} - a_n$ ישירות כפונקציה של $a_n$ בלבד כי מופיע $\frac{1}{n+1}$. הוכח $a_{n+1} \le a_n$ ישירות באינדוקציה!`,
        hint2: String.raw`הפרש שתי נוסחאות עוקבות נותן $a_{n+2} - a_{n+1} = \frac{1}{2}(a_{n+1} - a_n) - \frac{1}{(n+1)(n+2)}$. הוכח גם $a_n > 0$ באינדוקציה.`,
        finalAnswer: '$L = 0$',
        steps: [
          { label: String.raw`בסיס וצעד אינדוקציה למונוטוניות יורדת ($a_{n+1} \le a_n$)`, eq: String.raw`a_2 = 1 \le a_1 \quad;\quad a_{n+2} - a_{n+1} = \frac{1}{2}(a_{n+1} - a_n) - \frac{1}{(n+1)(n+2)} < 0` },
          { label: 'חסימות מלרע באינדוקציה ($a_n > 0$)', eq: String.raw`a_1 = 1 > 0 \quad;\quad a_n > 0 \implies a_{n+1} = \frac{1}{2}a_n + \frac{1}{n+1} > 0` },
          { label: 'התכנסות מונוטונית + השאפה בנסיגה', eq: String.raw`\exists L \in \mathbb{R}:\; L = \frac{1}{2}L + 0 \implies L = 0` }
        ],
        graderNote: String.raw`כשמופיע $n$ מפורש בנסיגה (ולא רק $a_n$), תמיד מחשבים את $a_{n+2} - a_{n+1}$ עם הנחת האינדוקציה $a_{n+1} \le a_n$.`
      },
      {
        id: 'pe-hw2-3',
        exam: 'גיליון 2',
        examRef: 'שאלה 3',
        hwSubmission: true,
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה (צמוד / חימום)'],
        relatedTheorem: 'הוכחת גבול לפי הגדרה: סיבוב חימום + מקסימום N',
        shortTitle: String.raw`הוכחה לפי הגדרה: $a_n \to 2 \implies \frac{1}{a_n^2} \to \frac{1}{4}$`,
        question: String.raw`תהי $(a_n)$ סדרה כך ש-$a_n \neq 0$ לכל $n \in \mathbb{N}$. הוכיחו לפי הגדרת הגבול שאם $\lim_{n\to\infty} a_n = 2$, אז $\lim_{n\to\infty} \frac{1}{a_n^2} = \frac{1}{4}$.`,
        hint1: String.raw`פרק $\bigl\lvert \frac{1}{a_n^2} - \frac{1}{4} \bigr\rvert = \frac{\lvert a_n - 2 \rvert \lvert a_n + 2 \rvert}{4a_n^2}$. צריך לחסום את $\lvert a_n + 2 \rvert$ מלמעלה ואת $a_n^2$ מלמטה (להרחיק מאפס)!`,
        hint2: String.raw`עשה סיבוב חימום עם $\varepsilon_0 = 1$ כדי לקבל $1 < a_n < 3$ לכל $n > N_1$. מכאן $\lvert a_n + 2 \rvert < 5$ ו-$a_n^2 > 1$, ואז התאם $N_2$ ל-$\frac{4}{5}\varepsilon$.`,
        finalAnswer: String.raw`$N = \max\{N_1, N_2\}$`,
        steps: [
          { label: String.raw`סיבוב חימום ($\varepsilon_0 = 1$) להרחקת המכנה מאפס וחסימת המונה`, eq: String.raw`\exists N_1\; \forall n > N_1:\; \lvert a_n - 2 \rvert < 1 \implies 1 < a_n < 3 \implies a_n^2 > 1 \;\land\; \lvert a_n + 2 \rvert < 5` },
          { label: 'פישוט והערכת המרחק לכל $n > N_1$', eq: String.raw`\Bigl\lvert \frac{1}{a_n^2} - \frac{1}{4} \Bigr\rvert = \frac{\lvert a_n - 2 \rvert \lvert a_n + 2 \rvert}{4a_n^2} \le \frac{5}{4}\lvert a_n - 2 \rvert` },
          { label: String.raw`התאמת $\varepsilon_1 = \frac{4}{5}\varepsilon$ ובחירת $N = \max\{N_1, N_2\}$`, eq: String.raw`\forall n > N:\; \Bigl\lvert \frac{1}{a_n^2} - \frac{1}{4} \Bigr\rvert < \frac{5}{4} \cdot \frac{4}{5}\varepsilon = \varepsilon` }
        ],
        graderNote: String.raw`הערת בודק: במנה תמיד חייבים סיבוב חימום שירחיק את המכנה מאפס (כאן $a_n > 1$); לא מספיק רק הנתון $a_n \neq 0$ כי הוא לא מונע מ-$a_n^2$ להתקרב לאפס.`
      },
      {
        id: 'pe-hw4-6',
        exam: 'גיליון 4',
        examRef: 'שאלה 6',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה (צמוד / חימום)'],
        relatedTheorem: 'הגדרת גבול אינסופי ($M$ ו-$N$)',
        shortTitle: String.raw`הוכחת גבול אינסופי לפי הגדרה: $\frac{n^2-5n+10}{n+7} \to \infty$`,
        question: 'הוכיחו לפי הגדרת הגבול (עם $M$ ו-$N$):',
        eq: String.raw`\lim_{n\to\infty} \frac{n^2 - 5n + 10}{n + 7} = \infty`,
        hint1: String.raw`פתח ב-"יהי $M \in \mathbb{R}$" (או הסבר מדוע מספיק לטפל ב-$M > 0$). הקטן מונה והגדל מכנה בצורה לינארית!`,
        hint2: String.raw`עבור $n > 5$ מתקיים $n^2 - 5n > 0$ ו-$n + 7 < 8n$, לכן השבר גדול מ-$\frac{n^2-5n}{8n} = \frac{n-5}{8}$. בחר $N = \max\{5, \lfloor 8M+5 \rfloor + 1\}$.`,
        finalAnswer: String.raw`$N = \max\{5, \lfloor 8M + 5 \rfloor + 1\}$`,
        steps: [
          { label: 'ציטוט ההגדרה + צמצום למקרה $M > 0$', eq: String.raw`\forall M > 0\; \exists N \in \mathbb{N}\; \forall n > N:\; \frac{n^2-5n+10}{n+7} > M` },
          { label: 'הקטנת מונה והגדלת מכנה (עבור $n > 5$)', eq: String.raw`\frac{n^2 - 5n + 10}{n + 7} > \frac{n^2 - 5n}{n + 7n} = \frac{n - 5}{8}` },
          { label: String.raw`בחירת $N = \max\{5, \lfloor 8M + 5 \rfloor + 1\} \in \mathbb{N}$`, eq: String.raw`\forall n > N:\; \frac{n-5}{8} > \frac{(8M+5) - 5}{8} = M` }
        ],
        graderNote: String.raw`חובה לציין במפורש מדוע מותר להגדיל/להקטין (התנאי $n > 5$ מבטיח $n^2 - 5n > 0$), ואם הנחת $M > 0$ ציין מה עושים עבור $M \le 0$.`
      },
      {
        id: 'pe-hw5-8',
        exam: 'גיליון 5',
        examRef: 'שאלה 8',
        topic: 'limsup/liminf ותנאי קושי',
        skills: ['אפיון sup/inf ותנאי קושי'],
        relatedTheorem: 'תנאי קושי להתכנסות סדרות',
        shortTitle: String.raw`הוכחת סדרת קושי: $\lvert b_{n+1} - b_n \rvert \le 2^{-n}$`,
        question: String.raw`תהי $(b_n)$ סדרה המקיימת $\lvert b_{n+1} - b_n \rvert \le 2^{-n}$ לכל $n \in \mathbb{N}$. הוכיחו כי $(b_n)$ היא סדרת קושי.`,
        hint1: String.raw`איך עוברים ממרחק של צעד אחד $\lvert b_{k+1} - b_k \rvert$ למרחק $\lvert b_m - b_n \rvert$?`,
        hint2: String.raw`כתוב $b_m - b_n = \sum_{k=n}^{m-1} (b_{k+1} - b_k)$ (בלי הגבלת הכלליות $m > n$), הפעל אי-שוויון המשולש וחסום ע״י סכום סדרה הנדסית $< 2^{1-n}$.`,
        finalAnswer: String.raw`$\lvert b_m - b_n \rvert < 2^{1-n} < \varepsilon$`,
        steps: [
          { label: String.raw`בלי הגבלת הכלליות $m > n$ (אם $m = n$ ההפרש $0 < \varepsilon$) + משולש`, eq: String.raw`\lvert b_m - b_n \rvert \le \sum_{k=n}^{m-1} \lvert b_{k+1} - b_k \rvert \le \sum_{k=n}^{m-1} 2^{-k}` },
          { label: 'סכום סדרה הנדסית', eq: String.raw`\sum_{k=n}^{m-1} 2^{-k} = 2^{-n}\cdot\frac{1 - 2^{-(m-n)}}{1 - \frac{1}{2}} < 2^{1-n}` },
          { label: String.raw`שאיפה ל-$0$ ← תנאי קושי`, eq: String.raw`2^{1-n} \to 0 \implies \exists N \in \mathbb{N}\; \forall m > n > N:\; \lvert b_m - b_n \rvert < 2^{1-N} < \varepsilon` }
        ],
        graderNote: String.raw`זהירות: הנתון $b_{n+1} - b_n \to 0$ לבדו אינו מספיק לקושי! כאן זה עובד רק כי הדעיכה היא הנדסית ($2^{-n}$) ולא כמו $\frac{1}{n}$.`
      },
      {
        id: 'pe-hw5-9',
        exam: 'גיליון 5',
        examRef: 'שאלה 9',
        topic: 'limsup/liminf ותנאי קושי',
        skills: ['אפיון sup/inf ותנאי קושי'],
        relatedTheorem: 'משפט קושי להתכנסות סדרות + אי-שוויון המשולש',
        shortTitle: String.raw`תנאי קושי צולב: $\forall \varepsilon > 0\; \exists N\; \forall m, n > N:\; \lvert a_n - b_m \rvert < \varepsilon$`,
        question: String.raw`יהיו $(a_n), (b_n)$ שתי סדרות, ונתון כי לכל $\varepsilon > 0$ קיים $N \in \mathbb{N}$ כך שלכל $m, n > N$ מתקיים $\lvert a_n - b_m \rvert < \varepsilon$. הוכיחו כי שתי הסדרות מתכנסות, וכי יש להן אותו גבול.`,
        hint1: String.raw`כדי להוכיח ש-$(a_n)$ מקיימת את תנאי קושי, איך מקשרים בין $a_{n_1}$ ל-$a_{n_2}$ דרך איבר קבוע של $(b_m)$?`,
        hint2: String.raw`הפעל את הנתון עם $\frac{\varepsilon}{2}$ והצמד דרך $b_{N+1}$: $\lvert a_{n_1} - a_{n_2} \rvert \le \lvert a_{n_1} - b_{N+1} \rvert + \lvert b_{N+1} - a_{n_2} \rvert < \varepsilon$. להשוואת הגבולות הצב $m = n$.`,
        finalAnswer: String.raw`$(a_n), (b_n)$ מתכנסות ואותו גבול`,
        steps: [
          { label: String.raw`הוכחת תנאי קושי ל-$(a_n)$ (עם $\frac{\varepsilon}{2}$ ונקודת ביניים $b_{N+1}$)`, eq: String.raw`\forall n_1, n_2 > N:\; \lvert a_{n_1} - a_{n_2} \rvert \le \lvert a_{n_1} - b_{N+1} \rvert + \lvert b_{N+1} - a_{n_2} \rvert < \frac{\varepsilon}{2} + \frac{\varepsilon}{2} = \varepsilon` },
          { label: 'מסקנה ממשפט קושי (ובסימטריה ל-$(b_n)$)', eq: String.raw`a_n \to L_1 \in \mathbb{R} \quad,\quad b_n \to L_2 \in \mathbb{R}` },
          { label: String.raw`זהות הגבולות ע״י בחירת $m = n > N$`, eq: String.raw`\lvert a_n - b_n \rvert < \varepsilon \implies a_n - b_n \to 0 \implies L_1 - L_2 = 0 \implies L_1 = L_2` }
        ],
        graderNote: String.raw`שים לב שאם מציבים רק $m = n$ ומקבלים $a_n - b_n \to 0$, זה עדיין לא מוכיח שאף אחת מהן מתכנסת! חייבים להשתמש בחופש של $m \neq n$ כדי להוכיח קושי.`
      },
      {
        id: 'pe-extra-limsup',
        exam: 'תרגול משלים',
        examRef: '',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'משפט הפירוק לתתי-סדרות מתכנסות + הגדרת limsup ו-liminf',
        shortTitle: String.raw`קבוצת הגבולות החלקיים, $\limsup$ ו-$\liminf$ של $(-1)^n\frac{n}{n+1} + \cos(\frac{n\pi}{2})$`,
        question: String.raw`מצאו את קבוצת הגבולות החלקיים $\mathcal{L}$, ואת $\limsup a_n$ ו-$\liminf a_n$ של הסדרה הבאה (נמקו מדוע אין גבולות חלקיים נוספים):`,
        eq: String.raw`a_n = (-1)^n \frac{n}{n + 1} + \cos\left(\frac{n\pi}{2}\right)`,
        hint1: String.raw`מהו המחזור המשותף של $(-1)^n$ ושל $\cos(\frac{n\pi}{2})$?`,
        hint2: String.raw`פרק את $\mathbb{N}$ ל-$4$ תתי-סדרות לפי שארית חלוקה ב-$4$ ($4k,\; 4k+1,\; 4k+2,\; 4k+3$) והשתמש במשפט הפירוק למספר סופי של תתי-סדרות מתכנסות.`,
        finalAnswer: String.raw`$\mathcal{L} = \{-1, 0, 2\}$, $\limsup a_n = 2$, $\liminf a_n = -1$`,
        steps: [
          { label: String.raw`פירוק מודולו $4$ (מכסה את כל $\mathbb{N}$)`, eq: String.raw`a_{4k} = \frac{4k}{4k+1} + 1 \to 2 \quad,\quad a_{4k+2} = \frac{4k+2}{4k+3} - 1 \to 0` },
          { label: 'המשך הפירוק: אי-זוגיים מודולו $4$', eq: String.raw`a_{4k+1} = -\frac{4k+1}{4k+2} + 0 \to -1 \quad,\quad a_{4k+3} = -\frac{4k+3}{4k+4} + 0 \to -1` },
          { label: String.raw`קבוצת הגבולות החלקיים ו-$\limsup / \liminf$`, eq: String.raw`\mathcal{L} = \{-1, 0, 2\} \implies \limsup_{n\to\infty} a_n = 2 \quad,\quad \liminf_{n\to\infty} a_n = -1` }
        ],
        graderNote: String.raw`חובה לנמק ש-4 תתי-הסדרות מכסות את כל האינדקסים הטבעיים (פרט אולי למספר סופי), כדי להוכיח שלא קיים גבול חלקי נוסף.`
      },
      {
        id: 'pe-hw2-1',
        exam: 'גיליון 2',
        examRef: 'שאלה 1',
        hwSubmission: true,
        topic: 'חסמים ו-sup/inf',
        skills: ['אפיון sup/inf ותנאי קושי'],
        relatedTheorem: 'הגדרת קבוצה לא חסומה מלעיל ותכונת ארכימדס',
        shortTitle: String.raw`הוכחה לפי הגדרה ש-$A = \{\frac{7n^2}{3n-1} \mid n \in \mathbb{N}\}$ אינה חסומה מלעיל`,
        question: 'הוכיחו לפי ההגדרה כי הקבוצה הבאה אינה חסומה מלעיל:',
        eq: String.raw`A = \left\{\frac{7n^2}{3n - 1} \;\middle|\; n \in \mathbb{N}\right\}`,
        hint1: String.raw`רשום את שלילת הגדרת חסימות מלעיל: לכל $M \in \mathbb{R}$ קיים איבר בקבוצה הגדול מ-$M$.`,
        hint2: String.raw`הגדל את המכנה: $0 < 3n - 1 < 3n \implies \frac{7n^2}{3n-1} > \frac{7n^2}{3n} = \frac{7n}{3}$. טפל ב-$M \le 0$ עם $n=1$, וב-$M > 0$ בחר $n > \frac{3M}{7}$.`,
        finalAnswer: String.raw`$n = \lfloor \frac{3M}{7} \rfloor + 1$ (ל-$M > 0$)`,
        steps: [
          { label: String.raw`שלילת חסימות מלעיל + מקרה $M \le 0$`, eq: String.raw`\forall M \in \mathbb{R}\; \exists a \in A:\; a > M \quad;\quad M \le 0 \implies n = 1:\; \frac{7}{2} > 0 \ge M` },
          { label: 'הקטנת השבר (הגדלת מכנה חיובי)', eq: String.raw`\forall n \in \mathbb{N}:\; 0 < 3n - 1 < 3n \implies \frac{7n^2}{3n - 1} > \frac{7n^2}{3n} = \frac{7n}{3}` },
          { label: String.raw`מקרה $M > 0$: בחירת $n = \lfloor \frac{3M}{7} \rfloor + 1 \in \mathbb{N}$`, eq: String.raw`n > \frac{3M}{7} \implies \frac{7n^2}{3n-1} > \frac{7n}{3} > M` }
        ],
        graderNote: String.raw`ציין במפורש מדוע $3n - 1 > 0$ לכל $n \in \mathbb{N}$ (כדי שמותר יהיה להגדיל את המכנה), ובחר $n \in \mathbb{N}$ שלם.`
      },
      {
        id: 'pe-tau25f-3',
        exam: 'ת״א נוסח נוסף חורף 2026',
        examRef: 'שאלה 3א (20 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'חסומה כפול שואפת לאפס + כלל הסנדוויץ׳',
        shortTitle: String.raw`גבול $\frac{\sin n}{n+\cos n}$`,
        question: 'בדקו האם הגבול קיים במובן הרחב. אם כן, מצאו אותו; אחרת, הוכיחו שאינו קיים.',
        eq: String.raw`\lim_{n\to\infty}\frac{\sin n}{n+\cos n}`,
        hint1: String.raw`חסמו את $\sin n$ ואת $\cos n$ בין $-1$ ל-$1$.`,
        hint2: String.raw`לכל $n\ge2$, $n+\cos n\ge n-1>0$; לכן $\lvert\frac{\sin n}{n+\cos n}\rvert\le\frac{1}{n-1}$.`,
        finalAnswer: String.raw`$0$`,
        steps: [
          { label: 'חסימת המכנה', eq: String.raw`n\ge2\implies n+\cos n\ge n-1>0` },
          { label: 'סנדוויץ׳', eq: String.raw`0\le\lvert\frac{\sin n}{n+\cos n}\rvert\le\frac1{n-1}\to0` }
        ],
        graderNote: String.raw`יש לציין תנאי סף שמבטיח שהמכנה חיובי.`
      },
      {
        id: 'pe-tau25f-4a',
        exam: 'ת״א נוסח נוסף חורף 2026',
        examRef: 'שאלה 4א (20 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה'],
        relatedTheorem: 'הגדרת גבול של סדרה',
        shortTitle: String.raw`הוכחה לפי הגדרה: $\frac{6n+3}{3n-1}\to2`,
        question: 'הוכיחו לפי הגדרת הגבול:',
        eq: String.raw`\lim_{n\to\infty}\frac{6n+3}{3n-1}=2`,
        hint1: String.raw`פשטו את $\lvert\frac{6n+3}{3n-1}-2\rvert$ והרחיקו את המכנה מאפס.`,
        hint2: String.raw`לכל $n\ge1$, $3n-1\ge2n$ ולכן המרחק חסום על ידי $\frac{5}{2n}$.`,
        finalAnswer: String.raw`בחרו $N\in\mathbb{N}$ כך ש-$N>\frac{5}{2\varepsilon}$.`,
        steps: [
          { label: 'פישוט וחסם', eq: String.raw`\lvert\frac{6n+3}{3n-1}-2\rvert=\frac5{3n-1}\le\frac5{2n}` },
          { label: 'בחירת אינדקס', eq: String.raw`n>N>\frac5{2\varepsilon}\implies\lvert\frac{6n+3}{3n-1}-2\rvert\lt \varepsilon` }
        ]
      },
      {
        id: 'pe-tau25f-3b',
        exam: 'ת״א נוסח נוסף חורף 2026',
        examRef: 'שאלה 3ב (20 נק׳)',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית',
        shortTitle: String.raw`רקורסיה $a_1=\frac18,\ a_{n+1}=2a_n^2+\frac18$`,
        question: 'קבעו אם לסדרה יש גבול במובן הרחב. נמקו, ואם הגבול קיים חשבו אותו.',
        eq: String.raw`a_1=\frac18,\qquad a_{n+1}=2a_n^2+\frac18`,
        hint1: String.raw`מהו הסימן של $a_{n+1}-a_n=2(a_n-\frac14)^2$?`,
        hint2: String.raw`הוכיחו באינדוקציה ש-$0\le a_n\le\frac14$ לכל $n$.`,
        finalAnswer: String.raw`$\frac14$`,
        steps: [
          { label: 'עלייה', eq: String.raw`a_{n+1}-a_n=2(a_n-\frac14)^2\ge0` },
          { label: 'בסיס האינדוקציה לחסימות', eq: String.raw`0\le a_1=\frac18\le\frac14` },
          { label: 'הנחה וצעד: מותר להעלות בריבוע כי האיברים אי שליליים', eq: String.raw`0\le a_n\le\frac14\implies 0\le a_{n+1}\le2(\frac14)^2+\frac18=\frac14` },
          { label: 'ממשפט ההתכנסות המונוטונית ומאריתמטיקה של גבולות', eq: String.raw`a_n\to L,\quad L=2L^2+\frac18\implies 2(L-\frac14)^2=0\implies L=\frac14` }
        ]
      },
      {
        id: 'pe-tau21w-2b',
        exam: 'ת״א תעו״נ חורף 2021',
        examRef: 'שאלה 2ב (17 נק׳)',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית',
        shortTitle: String.raw`רקורסיה $a_1=1,\ a_{n+1}=\sqrt{54+3a_n}$`,
        question: 'בדקו אם הסדרה מתכנסת, ואם כן חשבו את גבולה.',
        eq: String.raw`a_1=1,\quad a_{n+1}=\sqrt{54+3a_n}`,
        hint1: String.raw`הוכיחו באינדוקציה שהיא עולה וחסומה מלעיל על ידי $9$.`,
        hint2: String.raw`לאחר שהוכחתם התכנסות, הציבו את הגבול בנוסחת הנסיגה ובחרו את הפתרון המתאים ל-$a_n\ge0$.`,
        finalAnswer: String.raw`$\lim a_n=9$`,
        steps: [
          { label: 'חסימות באינדוקציה: בסיס, הנחה וצעד', eq: String.raw`a_1=1;\quad 1\le a_n\lt 9\implies 1\lt a_{n+1}=\sqrt{54+3a_n}\lt 9` },
          { label: 'הוכחת עלייה: שני האיברים חיוביים', eq: String.raw`1\le a_n\lt 9\implies a_{n+1}^2-a_n^2=(9-a_n)(a_n+6)>0\implies a_{n+1}>a_n` },
          { label: 'ממשפט ההתכנסות המונוטונית קיים גבול סופי. מעבירים גבול בריבוע נוסחת הנסיגה', eq: String.raw`a_n\to L\ge1;\quad L^2=54+3L\implies (L-9)(L+6)=0\implies L=9` }
        ]
      },
      {
        id: 'pe-tau21w-1',
        exam: 'ת״א תעו״נ חורף 2021',
        examRef: 'שאלה 1א–ב (34 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה'],
        relatedTheorem: 'הגדרת גבול של סדרה',
        shortTitle: String.raw`הוכחה לפי הגדרה: $\frac{n^2-3n+7}{2n^2+3}\to\frac12$`,
        question: 'כתבו במפורש את הגדרת הגבול והוכיחו שהוא מתקיים:',
        eq: String.raw`\lim_{n\to\infty}\frac{n^2-3n+7}{2n^2+3}=\frac12`,
        hint1: String.raw`חשבו את המרחק מן הגבול והשתמשו בחסם תחתון למכנה.`,
        hint2: String.raw`לכל $n\ge2$, המרחק הוא $\frac{6n-11}{4n^2+6}\le\frac{3}{2n}$.`,
        finalAnswer: String.raw`ל-$\varepsilon>0$ בחרו $N\in\mathbb{N}$ כך ש-$N>\max\{1,\frac{3}{2\varepsilon}\}$.`,
        steps: [
          { label: 'הגדרת הגבול עבור הסדרה הנתונה', eq: String.raw`\forall\varepsilon>0\ \exists N\in\mathbb N\ \forall n>N:\ \left\lvert\frac{n^2-3n+7}{2n^2+3}-\frac12\right\rvert\lt\varepsilon` },
          { label: 'נסמן את השבר הנתון באות $a_n$ ונחשב את המרחק מהגבול', eq: String.raw`\lvert\frac{n^2-3n+7}{2n^2+3}-\frac12\rvert=\frac{\lvert -6n+11\rvert}{4n^2+6}` },
          { label: 'חסם עבור אינדקסים גדולים מספיק', eq: String.raw`n\ge2\implies\frac{6n-11}{4n^2+6}\le\frac{3}{2n}` },
          { label: 'בחירת אינדקס לפי ההגדרה', eq: String.raw`\forall\varepsilon>0:\ N\in\mathbb N,\ N>\max\{1,\frac{3}{2\varepsilon}\}\ \Longrightarrow\ \forall n>N:\ \lvert a_n-\frac12\rvert\lt \varepsilon` }
        ]
      },
      {
        id: 'pe-tau21w-2a',
        exam: 'ת״א תעו״נ חורף 2021',
        examRef: 'שאלה 2א (17 נק׳)',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['משפט ההתכנסות המונוטונית'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית',
        shortTitle: 'הוכחת התכנסות של סדרה עולה וחסומה',
        question: 'הוכיחו שסדרה עולה וחסומה מלעיל מתכנסת, ושהגבול שלה הוא הסופרימום של איבריה.',
        hint1: 'השתמשו בשלמות של הממשיים כדי להגדיר את הסופרימום של קבוצת איברי הסדרה.',
        hint2: String.raw`לכל $\varepsilon>0$ קיים איבר בסדרה הגדול מ-$\sup\{a_n:n\in\mathbb N\}-\varepsilon$; השתמשו בעלייה כדי לקבל זאת לכל האינדקסים המאוחרים.`,
        finalAnswer: String.raw`$a_n\to\sup\{a_n:n\in\mathbb N\}$`,
        steps: [
          { label: 'הסופרימום קיים כי קבוצת האיברים אינה ריקה וחסומה מלעיל', eq: String.raw`A=\{a_n:n\in\mathbb N\};\quad s=\sup A` },
          { label: 'קירוב לסופרימום', eq: String.raw`\forall\varepsilon>0\;\exists N:\;s-\varepsilon\lt a_N\le a_n\le s\quad(n\ge N)` }
        ]
      },
      {
        id: 'pe-tau21w-3a',
        exam: 'ת״א תעו״נ חורף 2021',
        examRef: 'שאלה 3א (17 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'כלל הסנדוויץ׳',
        shortTitle: String.raw`גבול סכום $\sum_{k=1}^{n}\frac1{n+\sqrt{k}}$`,
        question: 'חשבו את הגבול ונמקו.',
        eq: String.raw`a_n=\sum_{k=1}^{n}\frac1{n+\sqrt{k}}`,
        hint1: String.raw`חסמו כל מכנה בין $n$ לבין $n+\sqrt n$.`,
        hint2: String.raw`הסכום חסום בין $\frac{n}{n+\sqrt n}$ לבין $1$.`,
        finalAnswer: String.raw`$1$`,
        steps: [
          { label: 'חסימת כל אחד מהמחוברים', eq: String.raw`\frac1{n+\sqrt n}\le\frac1{n+\sqrt{k}}\le\frac1n\quad(1\le k\le n)` },
          { label: 'סכימה וסנדוויץ׳', eq: String.raw`\frac{n}{n+\sqrt n}\le a_n\le1\quad\Longrightarrow\quad a_n\to1` }
        ]
      },
      {
        id: 'pe-tau21w-3b',
        exam: 'ת״א תעו״נ חורף 2021',
        examRef: 'שאלה 3ב (17 נק׳)',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'הגדרות limsup ו-liminf',
        shortTitle: String.raw`$\limsup$ ו-$\liminf$ של $\sin(\frac{n\pi}{4})$`,
        question: 'מצאו את הגבול העליון ואת הגבול התחתון של הסדרה, וקבעו אם היא מתכנסת.',
        eq: String.raw`a_n=\sin\left(\frac{n\pi}{4}\right)`,
        hint1: String.raw`בדקו את ערכי הסדרה לפי שארית החלוקה של $n$ ב-$8$.`,
        hint2: 'הסדרה מחזורית; הערך הגדול ביותר והקטן ביותר מופיעים שוב ושוב.',
        finalAnswer: String.raw`$\limsup a_n=1,\quad\liminf a_n=-1$. הסדרה אינה מתכנסת.`,
        steps: [
          { label: 'מחזוריות', eq: String.raw`a_{n+8}=a_n` },
          { label: 'ערכים קיצוניים חוזרים', eq: String.raw`-1\le a_n\le1,\quad a_{8k+2}=1,\quad a_{8k+6}=-1` }
        ]
      },
      {
        id: 'pe-mech22-1a',
        exam: 'ת״א מכנית וחומרים חורף 2022',
        examRef: 'שאלה 1א (10 נק׳)',
        topic: 'e, חזקות ומבחני מנה/שורש',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'גבול השורש ה-n-י של סדרה חיובית',
        shortTitle: String.raw`גבול השורש ה-$n$-י של $n^2+1$`,
        question: 'חשבו את הגבול:',
        eq: String.raw`\lim_{n\to\infty}\sqrt[n]{n^2+1}`,
        hint1: String.raw`השוו את $n^2+1$ ל-$n^2$ ול-$2n^2$ עבור $n\ge1$.`,
        hint2: String.raw`השתמשו בכך ש-$\sqrt[n]{n}\to1$ ובכללי גבולות למכפלה.`,
        finalAnswer: '$1$',
        steps: [
          { label: 'חסימה', eq: String.raw`n^2\le n^2+1\le2n^2` },
          { label: 'הוצאת שורש וסנדוויץ׳', eq: String.raw`\sqrt[n]{n^2}\le\sqrt[n]{n^2+1}\le\sqrt[n]{2}\sqrt[n]{n^2}\to1` }
        ]
      },
      {
        id: 'pe-tau25f-4b',
        exam: 'ת״א נוסח נוסף חורף 2026',
        examRef: 'שאלה 4ב (20 נק׳)',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['אריתמטיקה של גבולות'],
        relatedTheorem: 'אריתמטיקה של גבולות במובן הרחב',
        shortTitle: String.raw`גבול מנה כאשר $a_n\to\infty$`,
        question: String.raw`נתון $a_n\to\infty$. הוכיחו או הפריכו את השוויון הבא:`,
        eq: String.raw`\lim_{n\to\infty}\frac{6a_n+3}{3a_n-1}=2`,
        hint1: String.raw`חלקו מונה ומכנה ב-$a_n$, לאחר שווידאתם שהמכנה אינו אפס החל ממקום מסוים.`,
        hint2: String.raw`מ-$a_n\to\infty$ נובע $1/a_n\to0$.`,
        finalAnswer: '$2$',
        steps: [
          { label: 'תנאי סף', eq: String.raw`\exists N\in\mathbb N\ \forall n>N:\ a_n>1,\quad 3a_n-1>2` },
          { label: 'חלוקה ב-$a_n$', eq: String.raw`\frac{6a_n+3}{3a_n-1}=\frac{6+3/a_n}{3-1/a_n}\to\frac63=2` }
        ]
      },
    ];

    const MODE2_CARDS = [
      {
        id: 'bug-1',
        exam: 'ת״א חורף 2023',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה'],
        relatedTheorem: 'משפט ההתכנסות המונוטונית',
        shortTitle: 'הנחת קיום $L$ מראש בסדרה רקורסיבית',
        prompt: String.raw`סטודנט פותר את הסדרה $a_1 = 6,\; a_{n+1} = 5 - \frac{6}{a_n}$. לחץ על השורה שבה נמצאת השגיאה הלוגית הקטלנית:`,
        hint: String.raw`מתי מותר לכתוב $\lim a_n = L$ ולהציב בנוסחת הנסיגה?`,
        lines: [
          { text: String.raw`נחשב איברים ראשונים: $a_1 = 6,\; a_2 = 4,\; a_3 = \frac{7}{2}$.` },
          { text: String.raw`נסמן $L = \lim_{n\to\infty} a_n$. נשאיף $n \to \infty$ בנסיגה ונקבל $L = 5 - \frac{6}{L}$, ולכן $L = 2$ או $L = 3$.` },
          { text: String.raw`נוכיח באינדוקציה שלכל $n \in \mathbb{N}$ מתקיים $a_n \ge 3$: בסיס $a_1 = 6 \ge 3$; מהנחה $a_n \ge 3$ נובע $5 - \frac{6}{a_n} \ge 3$.` },
          { text: String.raw`מכיוון ש-$a_n \ge 3$ לכל $n$, מתכונות סדר $L \ge 3$, ולכן $L = 3$.` }
        ],
        flawIndex: 1,
        flawReason: 'בשורה 2 הסטודנט הניח שהגבול $L$ קיים לפני שהוכיח שהסדרה מתכנסת (ואף לא הוכיח מונוטוניות)!',
        fixText: String.raw`קודם מוכיחים באינדוקציה גם חסימות ($a_n \ge 3$) וגם מונוטוניות יורדת ($a_{n+1} < a_n$), מסיקים ממשפט ההתכנסות המונוטונית שקיים גבול סופי $L$, ורק אז משאיפים בנסיגה.`
      },
      {
        id: 'bug-2',
        exam: 'ת״א חורף 2026',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה (צמוד / חימום)'],
        relatedTheorem: 'הוכחת גבול לפי הגדרה: סיבוב חימום',
        shortTitle: String.raw`בחירת $N$ שתלוי ב-$n$ בהוכחת $a_n^2 \to L^2$`,
        prompt: String.raw`נתון $a_n \to L$. סטודנט מוכיח לפי ההגדרה ש-$a_n^2 \to L^2$. לחץ על השורה השגויה:`,
        hint: String.raw`בדוק האם ה-$\varepsilon'$ שהוכנס להגדרת הגבול הוא באמת קבוע שאינו תלוי ב-$n$!`,
        lines: [
          { text: String.raw`יהי $\varepsilon > 0$. נרצה למצוא $N \in \mathbb{N}$ כך שלכל $n > N$ מתקיים $\lvert a_n^2 - L^2 \rvert < \varepsilon$.` },
          { text: String.raw`נפרק: $\lvert a_n^2 - L^2 \rvert = \lvert a_n + L \rvert \cdot \lvert a_n - L \rvert$.` },
          { text: String.raw`מ-$a_n \to L$ נבחר $N$ כך שלכל $n > N$ מתקיים $\lvert a_n - L \rvert < \frac{\varepsilon}{\lvert a_n + L \rvert + 1}$.` },
          { text: String.raw`לכן לכל $n > N$: $\lvert a_n^2 - L^2 \rvert < \varepsilon$.` }
        ],
        flawIndex: 2,
        flawReason: String.raw`בשורה 3 הביטוי $\frac{\varepsilon}{\lvert a_n + L \rvert + 1}$ תלוי ב-$n$! מותר להציב רק קבוע שאינו תלוי ב-$n$.`,
        fixText: String.raw`עושים סיבוב חימום ($\varepsilon_0 = 1$) כדי לחסום $\lvert a_n + L \rvert < 1 + 2\lvert L \rvert$ לכל $n > N_0$, בוחרים $N_1$ ל-$\frac{\varepsilon}{1 + 2\lvert L \rvert}$, ולוקחים $N = \max\{N_0, N_1\}$.`
      },
      {
        id: 'bug-3',
        exam: 'טכניון אביב 2023',
        topic: 'e, חזקות ומבחני מנה/שורש',
        skills: ['מבחן המנה וכלל הפיצה'],
        relatedTheorem: 'כלל הפיצה + איסור אריתמטיקה על מספר משתנה של גורמים',
        shortTitle: String.raw`השאפה בחלקים ב-$\sqrt[n]{n!}$ (הערת בודק בטכניון!)`,
        prompt: String.raw`סטודנט מחשב את $\lim_{n\to\infty} \sqrt[n]{n!}$ (טעות נפוצה שמצוינת במפורש בפתרון הטכניון אביב 2023). לחץ על השורה הלא חוקית:`,
        hint: 'מותר להפעיל אריתמטיקת מכפלה כשמספר הגורמים הוא $n$?',
        lines: [
          { text: String.raw`לכל $n \in \mathbb{N}$ מתקיים $\sqrt[n]{n!} = \sqrt[n]{1 \cdot 2 \cdots n}$.` },
          { text: String.raw`נפצל את השורש למכפלת שורשים: $\sqrt[n]{n!} = \sqrt[n]{1} \cdot \sqrt[n]{2} \cdots \sqrt[n]{n}$.` },
          { text: String.raw`מכיוון ש-$\sqrt[n]{a} \to 1$ לכל קבוע ו-$\sqrt[n]{n} \to 1$, נקבל מאריתמטיקת מכפלה $\lim_{n\to\infty} \sqrt[n]{n!} = 1 \cdot 1 \cdots 1 = 1$.` },
          { text: String.raw`ולכן הגבול של הסדרה הוא $1$.` }
        ],
        flawIndex: 2,
        flawReason: String.raw`בשורה 3 בוצעה "השאפה בחלקים" / אריתמטיקה על מכפלה של $n$ גורמים (שמספרם גדל עם $n$)! הגבול האמיתי של $\sqrt[n]{n!}$ הוא $\infty$, לא $1$!`,
        fixText: String.raw`חוסמים מלמטה בחצי הגדול של הגורמים: $n! \ge (\frac{n}{2})^{n/2} \implies \sqrt[n]{n!} \ge \sqrt{\frac{n}{2}} \to \infty$ (פיצה).`
      },
      {
        id: 'bug-4',
        exam: 'טכניון חורף 2026',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'כלל הסנדוויץ׳ לסכום של n מחוברים',
        shortTitle: 'אריתמטיקה על סכום של $n$ מחוברים',
        prompt: String.raw`סטודנט מחשב את $\lim_{n\to\infty} \sum_{k=1}^n \frac{n^2+k}{n^3+k^2}$. לחץ על השורה הלא חוקית:`,
        hint: 'כמה מחוברים יש בסכום?',
        lines: [
          { text: String.raw`נסמן $a_n = \frac{n^2+1}{n^3+1} + \frac{n^2+2}{n^3+4} + \dots + \frac{n^2+n}{n^3+n^2}$.` },
          { text: String.raw`לכל $k$ קבוע מתקיים $\lim_{n\to\infty} \frac{n^2+k}{n^3+k^2} = 0$.` },
          { text: String.raw`מאריתמטיקה של גבולות: $\lim_{n\to\infty} a_n = 0 + 0 + \dots + 0 = 0$.` },
          { text: String.raw`ולכן הגבול הוא $0$.` }
        ],
        flawIndex: 2,
        flawReason: 'בשורה 3 הופעלה אריתמטיקה על סכום שמספר מחובריו הוא $n$ (אינו קבוע)! הגבול האמיתי הוא $1$.',
        fixText: String.raw`מפעילים סנדוויץ׳: $n \cdot \frac{n^2+1}{n^3+n^2} \le a_n \le n \cdot \frac{n^2+n}{n^3+1} \implies a_n \to 1$.`
      },
      {
        id: 'bug-5',
        exam: 'טכניון סימולציה 2023',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'אפיון התכנסות לסדרה חסומה (BW)',
        shortTitle: 'גבול חלקי יחיד בלי לבדוק חסימות',
        prompt: String.raw`נתונה סדרה $(a_n)$ שכל תת-סדרה מתכנסת שלה שואפת ל-$0$. סטודנט מנסה להוכיח $a_n \to 0$. היכן השגיאה?`,
        hint: 'מה חסר כדי להפעיל את המסקנה ממשפט בולצאנו-ויירשטראס?',
        lines: [
          { text: String.raw`נתון כי אם $a_{n_k} \to L \in \mathbb{R}$, אז בהכרח $L = 0$.` },
          { text: String.raw`לכן קבוצת הגבולות החלקיים הסופיים של $(a_n)$ היא לכל היותר $\{0\}$.` },
          { text: String.raw`לפי המסקנה מ-BW, מכיוון שלסדרה יש גבול חלקי סופי יחיד, הסדרה מתכנסת אליו.` },
          { text: String.raw`לכן $\lim_{n\to\infty} a_n = 0$.` }
        ],
        flawIndex: 2,
        flawReason: String.raw`בשורה 3 חסר התנאי שהסדרה חסומה! בלי חסימות הטענה שקרית (דוגמה: $a_{2k} = 2k,\; a_{2k-1} = 0$).`,
        fixText: String.raw`חובה להוכיח תחילה ש-$(a_n)$ חסומה (או לשלול גם את $\pm\infty$ כגבולות חלקיים).`
      },
      {
        id: 'bug-6',
        exam: 'טכניון אביב 2023',
        topic: 'e, חזקות ומבחני מנה/שורש',
        skills: ['מבחן המנה וכלל הפיצה'],
        relatedTheorem: 'מבחן המנה לסדרות חיוביות',
        shortTitle: String.raw`מבחן המנה על סדרה מחליפת סימן ($\frac{n!}{(-\pi n)^n}$)`,
        prompt: String.raw`סטודנט מחשב את $\lim_{n\to\infty} \frac{n!}{(-\pi n)^n}$ באמצעות מבחן המנה. מצא את השורה השגויה:`,
        hint: 'מה תנאי הסף של מבחן המנה לסדרות?',
        lines: [
          { text: String.raw`נסמן $a_n = \frac{n!}{(-\pi n)^n}$.` },
          { text: String.raw`נפעיל מבחן המנה ישירות על $a_n$: $\frac{a_{n+1}}{a_n} = -\frac{1}{\pi}\left(\frac{n}{n+1}\right)^n \to -\frac{1}{\pi e}$.` },
          { text: String.raw`מכיוון ש-$-\frac{1}{\pi e} < 1$, לפי מבחן המנה מתקיים $a_n \to 0$.` }
        ],
        flawIndex: 1,
        flawReason: String.raw`בשורה 2 הופעל מבחן המנה על סדרה שאינה חיובית (המנה יוצאת שלילית! למשל עבור $(-2)^n$ המנה היא $-2 < 1$ אבל הסדרה מתבדרת!).`,
        fixText: String.raw`חובה לעבור לערך מוחלט $\lvert a_n \rvert = \frac{n!}{\pi^n n^n} > 0$, לקבל $\lvert a_n \rvert \to 0$ ממבחן המנה, ואז להסיק $a_n \to 0$.`
      },
      {
        id: 'bug-7',
        exam: 'תרגול משלים',
        topic: 'חסמים ו-sup/inf',
        skills: ['אפיון sup/inf ותנאי קושי'],
        relatedTheorem: 'הגדרת sup A והקשר למקסימום',
        shortTitle: String.raw`הנחה ש-$\sup A$ תמיד שייך ל-$A$`,
        prompt: String.raw`תהי $A \subseteq \mathbb{R}$ לא ריקה וחסומה מלעיל. סטודנט מנסה להוכיח שאם $a < b$ לכל $a \in A, b \in B$, אז $\sup A < \sup B$. לחץ על השורה השגויה:`,
        hint: 'האם הסופרמום של קבוצה חייב להיות איבר בתוכה (מקסימום)?',
        lines: [
          { text: String.raw`הקבוצה $A$ לא ריקה וחסומה מלעיל, ולכן לפי אקסיומת השלמות קיים $M = \sup A$.` },
          { text: String.raw`מכיוון ש-$M = \sup A$, בהכרח $M \in A$, ולכן לכל $b \in B$ מתקיים $M < b$.` },
          { text: String.raw`בפרט, אם $B$ קבוצה סופית כך ש-$\sup B = \max B \in B$, אז $M < \sup B$.` },
          { text: String.raw`לכן מתקיים $\sup A < \sup B$.` }
        ],
        flawIndex: 1,
        flawReason: String.raw`בשורה 2 הסטודנט הניח ש-$\sup A \in A$! סופרמום לא חייב להתקבל (למשל $A = (0, 1),\; B = \{1\}$ נותן $\sup A = 1 = \sup B$).`,
        fixText: String.raw`בלי נתון ש-$A$ מכילה מקסימום, מ-$a < b$ מסיקים רק $\sup A \le \sup B$ (ע״י מעבר לחסם מלעיל והחסם העליון הקטן ביותר).`
      },
      {
        id: 'bug-8',
        exam: 'תרגול משלים',
        topic: 'limsup/liminf ותנאי קושי',
        skills: ['אפיון sup/inf ותנאי קושי'],
        relatedTheorem: 'תנאי קושי ומשפט קושי',
        shortTitle: String.raw`הסתפקות ב-$a_{n+1} - a_n \to 0$ במקום תנאי קושי`,
        prompt: String.raw`סטודנט מנסה להוכיח שהסדרה $s_n = \sum_{k=1}^n \frac{1}{k}$ מתכנסת באמצעות תנאי קושי. לחץ על השורה השגויה:`,
        hint: 'האם מספיק לבדוק רק הפרשים של איברים עוקבים ($m = n+1$)?',
        lines: [
          { text: String.raw`יהי $\varepsilon > 0$. נבדוק את ההפרש בין איברים עוקבים בסדרה $s_n$.` },
          { text: String.raw`לכל $n \in \mathbb{N}$ מתקיים $\lvert s_{n+1} - s_n \rvert = \frac{1}{n+1}$.` },
          { text: String.raw`מכיוון ש-$\frac{1}{n+1} \to 0$, קיים $N$ כך שלכל $n > N$ מתקיים $\lvert s_{n+1} - s_n \rvert < \varepsilon$, ולכן $(s_n)$ סדרת קושי.` },
          { text: String.raw`ממשפט קושי נובע כי $(s_n)$ מתכנסת.` }
        ],
        flawIndex: 2,
        flawReason: String.raw`בשורה 3 נבדק רק $m = n + 1$ ($s_{n+1} - s_n \to 0$)! תנאי קושי דורש $\lvert s_m - s_n \rvert < \varepsilon$ לכל $m, n > N$ (כאן $s_{2n} - s_n \ge \frac{1}{2}$ והסדרה ההרמונית מתבדרת).`,
        fixText: String.raw`כדי לשלול קושי בודקים $s_{2n} - s_n \ge \frac{1}{2}$; כדי להוכיח קושי חייבים לחסום $\lvert a_m - a_n \rvert$ לכל $m > n > N$ באופן אחיד.`
      },
      {
        id: 'bug-9',
        exam: 'טכניון חורף 2026',
        topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
        skills: ['הפרכה ודוגמאות נגדיות', 'תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'תכונות חיבור של limsup ו-liminf',
        shortTitle: String.raw`הנחת שוויון $\limsup(a_n+b_n) = \limsup a_n + \limsup b_n$`,
        prompt: String.raw`נתונות שתי סדרות חסומות $(a_n), (b_n)$ כך ש-$a_n + b_n = 0$ לכל $n$. סטודנט מנסה להוכיח ש-$\limsup a_n + \limsup b_n = 0$. מצא את השורה השגויה:`,
        hint: String.raw`האם $\limsup$ הוא לינארי בחיבור סדרות כלליות?`,
        lines: [
          { text: String.raw`מכיוון ש-$a_n + b_n = 0$ לכל $n$, הסדרה $a_n + b_n$ מתכנסת ל-$0$.` },
          { text: String.raw`לכן $\limsup(a_n + b_n) = \limsup a_n + \limsup b_n$.` },
          { text: String.raw`מכיוון ש-$\limsup(0) = 0$, מתקיים $\limsup a_n + \limsup b_n = 0$.` },
          { text: String.raw`מכאן $\limsup b_n = -\limsup a_n$.` }
        ],
        flawIndex: 1,
        flawReason: String.raw`בשורה 2 הופעל שוויון $\limsup(a_n+b_n) = \limsup a_n + \limsup b_n$, שאינו נכון בכללי! (עבור $a_n = (-1)^n,\; b_n = -(-1)^n$ מתקיים $a_n+b_n=0$, אך $\limsup a_n + \limsup b_n = 1 + 1 = 2 \neq 0$).`,
        fixText: String.raw`לסדרות חסומות מתקיים רק אי-שוויון $\limsup(a_n+b_n) \le \limsup a_n + \limsup b_n$, והשוויון האמיתי הוא $\limsup(-a_n) = -\liminf a_n$.`
      },
      {
        id: 'bug-10',
        exam: 'טכניון אביב 2023',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['הוכחת גבול לפי הגדרה (צמוד / חימום)'],
        relatedTheorem: 'הגדרת הגבול הסופי',
        shortTitle: String.raw`היפוך סדר הכמתים ($\exists N\; \forall \varepsilon > 0$)`,
        prompt: String.raw`סטודנט כותב את הגדרת הגבול $\lim_{n\to\infty} a_n = L$ בתחילת הוכחה. לחץ על השורה שבה הטעות הלוגית הקריטית:`,
        hint: String.raw`בדוק האם $N$ מותר לו להיות תלוי ב-$\varepsilon$, או שהטענה אומרת שאותו $N$ עובד לכל $\varepsilon$!`,
        lines: [
          { text: String.raw`קיים $N \in \mathbb{N}$ כך שלכל $\varepsilon > 0$ ולכל $n > N$ מתקיים $\lvert a_n - L \rvert < \varepsilon$.` },
          { text: String.raw`מכיוון שהסדרה מתכנסת, המרחק $\lvert a_n - L \rvert$ קטן כרצוננו החל ממקום מסוים.` },
          { text: String.raw`כעת ניהיה עם $\varepsilon > 0$ נתון ונחפש עבורו $N$ מתאים.` }
        ],
        flawIndex: 0,
        flawReason: String.raw`בשורה 1 סדר הכמתים הפוך ($\exists N\; \forall \varepsilon$ במקום $\forall \varepsilon\; \exists N$)! המשמעות של שורה 1 היא שאותו $N$ עובד לכל $\varepsilon > 0$, כלומר שהסדרה קבועה ושווה ל-$L$ החל מ-$N+1$!`,
        fixText: String.raw`ההגדרה הנכונה פותחת ב-$\forall \varepsilon > 0\; \exists N \in \mathbb{N}\; \forall n > N:\; \lvert a_n - L \rvert < \varepsilon$ (כלומר $N$ תלוי ב-$\varepsilon$).`
      },
      {
        id: 'bug-11',
        exam: 'תרגול משלים',
        topic: 'גבולות, הגדרה ואריתמטיקה',
        skills: ['סנדוויץ׳ לסכומים ומכפלות'],
        relatedTheorem: 'כלל הסנדוויץ׳ + היפוך אי-שוויון',
        shortTitle: 'היפוך אי-שוויון בלי לוודא סימן אחיד',
        prompt: String.raw`נתון $a_n \le b_n$ ושתי הסדרות שונות מאפס. סטודנט מנסה להוכיח ש-$\frac{1}{b_n} \le \frac{1}{a_n}$. לחץ על השורה השגויה:`,
        hint: 'מתי מעבר להופכי אכן הופך את כיוון אי-השוויון?',
        lines: [
          { text: String.raw`נתון שלכל $n \in \mathbb{N}$ מתקיים $a_n \le b_n$ וכן $a_n, b_n \neq 0$.` },
          { text: String.raw`כיוון שמעבר להופכי הופך את כיוון אי-השוויון, בהכרח מתקיים $\frac{1}{b_n} \le \frac{1}{a_n}$ לכל $n$.` },
          { text: String.raw`לכן, אם $\frac{1}{a_n} \to 0$ (כלומר $a_n \to \infty$), ניתן לחסום מלמעלה את $\frac{1}{b_n}$.` }
        ],
        flawIndex: 1,
        flawReason: String.raw`בשורה 2 הופך אי-שוויון בלי שהוסבר ש-$a_n$ ו-$b_n$ באותו סימן (או חיוביים)! למשל עבור $a_n = -1 < 1 = b_n$ מתקיים $\frac{1}{b_n} = 1 > -1 = \frac{1}{a_n}$.`,
        fixText: String.raw`לפני היפוך אי-שוויון חובה לציין במפורש ש-$0 < a_n \le b_n$ (או $a_n \le b_n < 0$).`
      },
      {
        id: 'bug-12',
        exam: 'תרגול משלים',
        topic: 'מונוטוניות, רקורסיה וקנטור',
        skills: ['מונוטוניות, אינדוקציה ורקורסיה'],
        relatedTheorem: 'הלמה של קנטור לקטעים מקוננים',
        shortTitle: 'הפעלת הלמה של קנטור על קטעים פתוחים',
        prompt: String.raw`סטודנט בודק את הקטעים $I_n = \left(0, \frac{1}{n}\right)$ לכל $n \in \mathbb{N}$. לחץ על השורה שבה הכשל:`,
        hint: 'בדוק את כל תנאי הסף של הלמה של קנטור!',
        lines: [
          { text: String.raw`לכל $n \in \mathbb{N}$ מתקיים $I_{n+1} = \left(0, \frac{1}{n+1}\right) \subseteq \left(0, \frac{1}{n}\right) = I_n$.` },
          { text: String.raw`בנוסף, הקטעים לא ריקים וחסומים, ואורכם מקיים $\lvert I_n \rvert = \frac{1}{n} \to 0$.` },
          { text: String.raw`נסמן $a_n = 0$ ו-$b_n = \frac{1}{n}$.` },
          { text: String.raw`לפי הלמה של קנטור, החיתוך $\bigcap_{n=1}^\infty I_n$ מכיל נקודה יחידה.` }
        ],
        flawIndex: 3,
        flawReason: String.raw`בשורה 4 הופעלה הלמה של קנטור על קטעים פתוחים! הלמה תקפה אך ורק לקטעים סגורים וחסומים $[a_n, b_n]$. כאן $\bigcap_{n=1}^\infty (0, \frac{1}{n}) = \emptyset$!`,
        fixText: String.raw`עבור קטעים פתוחים החיתוך עלול להיות ריק (כי נקודת הגבול $0$ אינה שייכת לאף קטע); חובה שהקטעים יהיו סגורים $[a_n, b_n]$.`
      }
    ];



  window.CalcData.modB = {
    EXAMS, TOPICS, MODE1_CARDS, MODE2_CARDS
  };
})();
