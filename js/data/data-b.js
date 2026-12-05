// Auto-extracted data module for modB (from module_b.html)
(function () {
  'use strict';
  window.CalcData = window.CalcData || {};

    const EXAMS = [
      'טכניון • חורף 2026',
      'טכניון • אביב 2025',
      'טכניון • חורף 2023',
      'טכניון • סימולציה 2023',
      'טכניון • אביב 2023',
      'ת״א (יוחאי) • חורף 2026',
      'ת״א • חורף 2023',
      'השלמות גיליונות / הרצאות'
    ];

    const TOPICS = [
      'הוכחת גבול לפי הגדרה',
      'סכומים ומכפלות (סנדוויץ׳ / ברנולי)',
      'המספר e, מבחן מנה/שורש ופיצה',
      'סדרות רקורסיביות ומונוטוניות',
      'תתי-סדרות, BW והוכח/הפרך',
      'sup/inf ותנאי קושי'
    ];

    const MODE1_CARDS = [
      // --- טכניון חורף 2026 ---
      {
        id: 'pe-t26w-1b',
        exam: 'טכניון • חורף 2026',
        examRef: 'שאלה 1ב (16 נק׳)',
        topic: 'סכומים ומכפלות (סנדוויץ׳ / ברנולי)',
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
        exam: 'טכניון • אביב 2025',
        examRef: 'שאלה 1א (20 נק׳)',
        topic: 'הוכחת גבול לפי הגדרה',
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
        exam: 'טכניון • אביב 2025',
        examRef: 'שאלה 1ב (15 נק׳)',
        topic: 'סכומים ומכפלות (סנדוויץ׳ / ברנולי)',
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
        exam: 'טכניון • אביב 2025',
        examRef: 'שאלה 1ג (15 נק׳)',
        topic: 'תתי-סדרות, BW והוכח/הפרך',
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
        exam: 'טכניון • חורף 2023',
        examRef: 'שאלה 5ב (15 נק׳)',
        topic: 'סדרות רקורסיביות ומונוטוניות',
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
        exam: 'טכניון • חורף 2023',
        examRef: 'שאלה 6ב (10 נק׳)',
        topic: 'המספר e, מבחן מנה/שורש ופיצה',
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
        exam: 'טכניון • חורף 2023',
        examRef: 'שאלה 6ג (10 נק׳)',
        topic: 'סכומים ומכפלות (סנדוויץ׳ / ברנולי)',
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
        exam: 'טכניון • סימולציה 2023',
        examRef: 'שאלה 5א (15 נק׳)',
        topic: 'תתי-סדרות, BW והוכח/הפרך',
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
        exam: 'טכניון • סימולציה 2023',
        examRef: 'שאלה 5ב (15 נק׳)',
        topic: 'תתי-סדרות, BW והוכח/הפרך',
        skills: ['הפרכה ודוגמאות נגדיות', 'תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'קבוצת הגבולות החלקיים של סדרה מחזורית',
        shortTitle: String.raw`בניית סדרה חסומה עם גבולות חלקיים $-1, 1$ כך ש-$a_{n_k} \not\to -1$`,
        question: String.raw`מצאו סדרה חסומה $(a_n)$ כך ש-$-1$ ו-$1$ הם גבולות חלקיים שלה, אך תת-הסדרה $(a_{n_k})$ מהסעיף הקודם (כל האיברים $\le \frac{-1+1}{2} = 0$) אינה מתכנסת ל-$-1$.`,
        hint1: String.raw`בסעיף הקודם היה נתון שיש *בדיוק* שני גבולות חלקיים. כאן לא נתון שאין עוד גבול חלקי!`,
        hint2: String.raw`הוסף גבול חלקי שלישי שנמצא מתחת או שווה ל-$0$ (למשל $0$ עצמו!).`,
        finalAnswer: String.raw`$-1, 0, 1, -1, 0, 1, \dots$`,
        steps: [
          { label: 'הגדרת הסדרה (מחזורית באורך 3)', eq: String.raw`a_{3k-2} = -1 \quad,\quad a_{3k-1} = 0 \quad,\quad a_{3k} = 1` },
          { label: 'בדיקת התנאים', eq: String.raw`\lvert a_n \rvert \le 1 \quad,\quad \mathcal{L} = \{-1, 0, 1\}` },
          { label: String.raw`תת-הסדרה של האיברים $\le 0$`, eq: String.raw`(a_{n_k}) = (-1, 0, -1, 0, \dots) \implies \nexists \lim_{k\to\infty} a_{n_k}` }
        ],
        graderNote: 'שימו לב כמה הדוגמה פשוטה ברגע שמזהים איזה תנאי הושמט מהסעיף הקודם ("בדיוק שניים").'
      },
      {
        id: 'pe-t23sim-6a',
        exam: 'טכניון • סימולציה 2023',
        examRef: 'שאלה 6א (10 נק׳)',
        topic: 'סכומים ומכפלות (סנדוויץ׳ / ברנולי)',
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
        exam: 'טכניון • סימולציה 2023',
        examRef: 'שאלה 6ב (10 נק׳)',
        topic: 'המספר e, מבחן מנה/שורש ופיצה',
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
        graderNote: String.raw`אפשר גם להראות שלכל $M > 0$ מתקיים $\frac{M^n}{n!} \to 0$ (מבחן המנה), לכן בזנב $n! > M^n \implies \sqrt[n]{n!} > M$.`
      },

      // --- טכניון אביב 2023 ---
      {
        id: 'pe-t23s-5a',
        exam: 'טכניון • אביב 2023',
        examRef: 'שאלה 5א (15 נק׳)',
        topic: 'הוכחת גבול לפי הגדרה',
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
        exam: 'טכניון • אביב 2023',
        examRef: 'שאלה 6א (10 נק׳)',
        topic: 'המספר e, מבחן מנה/שורש ופיצה',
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
        exam: 'טכניון • אביב 2023',
        examRef: 'שאלה 6ב (10 נק׳)',
        topic: 'תתי-סדרות, BW והוכח/הפרך',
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
        exam: 'ת״א (יוחאי) • חורף 2026',
        examRef: 'שאלה 3א (20 נק׳)',
        topic: 'המספר e, מבחן מנה/שורש ופיצה',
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
        exam: 'ת״א (יוחאי) • חורף 2026',
        examRef: 'שאלה 3ב (20 נק׳)',
        topic: 'סכומים ומכפלות (סנדוויץ׳ / ברנולי)',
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
        exam: 'ת״א (יוחאי) • חורף 2026',
        examRef: 'שאלה 4א (20 נק׳)',
        topic: 'הוכחת גבול לפי הגדרה',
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
        exam: 'ת״א (יוחאי) • חורף 2026',
        examRef: 'שאלה 4ב (20 נק׳)',
        topic: 'תתי-סדרות, BW והוכח/הפרך',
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
        exam: 'ת״א • חורף 2023',
        examRef: 'שאלה 1 (20 נק׳)',
        topic: 'הוכחת גבול לפי הגדרה',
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
        exam: 'ת״א • חורף 2023',
        examRef: 'שאלה 2 (20 נק׳)',
        topic: 'המספר e, מבחן מנה/שורש ופיצה',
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
        exam: 'ת״א • חורף 2023',
        examRef: 'שאלה 3 (35 נק׳!)',
        topic: 'סדרות רקורסיביות ומונוטוניות',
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
        exam: 'ת״א • חורף 2023',
        examRef: 'שאלה 4א (15 נק׳)',
        topic: 'תתי-סדרות, BW והוכח/הפרך',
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
        exam: 'ת״א • חורף 2023',
        examRef: 'שאלה 4ב (15 נק׳)',
        topic: 'תתי-סדרות, BW והוכח/הפרך',
        skills: ['תתי-סדרות ובולצאנו-ויירשטראס'],
        relatedTheorem: 'סדרה לא חסומה ← תת-סדרה השואפת לאינסוף',
        shortTitle: String.raw`הוכח/הפרך: $(a_n)$ לא חסומה $\implies$ ל-$\frac{1}{1+a_n^2}$ תת-סדרה ל-0`,
        question: String.raw`קבעו האם הטענה נכונה או לא נכונה ונמקו היטב: אם הסדרה $(a_n)$ אינה חסומה, אז בהכרח לסדרה $\frac{1}{1 + a_n^2}$ יש תת-סדרה המתכנסת ל-$0$.`,
        hint1: String.raw`מה מבטיח משפט מהרצאה 6 לגבי סדרה שאינה חסומה?`,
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
        exam: 'השלמות גיליונות / הרצאות',
        examRef: 'גיליון 2 שאלה 2א',
        topic: 'sup/inf ותנאי קושי',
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
        exam: 'השלמות גיליונות / הרצאות',
        examRef: 'גיליון 3 שאלה 5',
        topic: 'סכומים ומכפלות (סנדוויץ׳ / ברנולי)',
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
        exam: 'השלמות גיליונות / הרצאות',
        examRef: 'הרצאה 7 (תנאי קושי)',
        topic: 'sup/inf ותנאי קושי',
        skills: ['אפיון sup/inf ותנאי קושי'],
        relatedTheorem: 'תנאי קושי להתכנסות סדרות (הרצאה 7)',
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
      }
    ];

    const MODE2_CARDS = [
      {
        id: 'bug-1',
        exam: 'ת״א • חורף 2023',
        topic: 'סדרות רקורסיביות ומונוטוניות',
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
        exam: 'ת״א (יוחאי) • חורף 2026',
        topic: 'הוכחת גבול לפי הגדרה',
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
        exam: 'טכניון • אביב 2023',
        topic: 'המספר e, מבחן מנה/שורש ופיצה',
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
        exam: 'טכניון • חורף 2026',
        topic: 'סכומים ומכפלות (סנדוויץ׳ / ברנולי)',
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
        exam: 'טכניון • סימולציה 2023',
        topic: 'תתי-סדרות, BW והוכח/הפרך',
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
        exam: 'טכניון • אביב 2023',
        topic: 'המספר e, מבחן מנה/שורש ופיצה',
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
      }
    ];



  window.CalcData.modB = {
    EXAMS, TOPICS, MODE1_CARDS, MODE2_CARDS
  };
})();
