// Unified data module for Module A: Theorems (44) + Toolbox (12) + Counterexamples (8)
(function () {
  'use strict';
  window.CalcData = window.CalcData || {};

  const TOPICS = window.CalcTopics ? window.CalcTopics.CANONICAL_TOPICS.slice() : [
    'חסמים ו-sup/inf',
    'גבולות, הגדרה ואריתמטיקה',
    'e, חזקות ומבחני מנה/שורש',
    'מונוטוניות, רקורסיה וקנטור',
    'תתי-סדרות ובולצאנו-ויירשטראס',
    'limsup/liminf ותנאי קושי'
  ];

  const MODE1_CARDS = [
    // --- Topic 1: יסודות, אי-שוויונות ו-sup/inf (12 cards) ---
    {
      id: 'm1-1',
      topic: 'חסמים ו-sup/inf',
      title: 'תכונות הערך המוחלט',
      lead: String.raw`לכל $x, y \in \mathbb{R}$ מתקיים:`,
      items: [
        {
          label: 'חיוביות בהחלט',
          text: String.raw`$\lvert x \rvert \ge 0$, ויש שוויון $\lvert x \rvert = 0 \iff x = 0$.`,
          keywords: ['חיוביות', 'אי שלילי', '|x|>=0', 'גדול שווה אפס', 'שווה אפס']
        },
        {
          label: 'חסם דו-צדדי',
          eq: String.raw`-\lvert x \rvert \le x \le \lvert x \rvert`,
          keywords: ['חסם דו צדדי', 'דו צדדי', '-|x|<=x<=|x|', '|x|>=x']
        },
        {
          label: 'כפליות',
          text: String.raw`$\lvert xy \rvert = \lvert x \rvert \lvert y \rvert$, ובפרט $\lvert -x \rvert = \lvert x \rvert$.`,
          keywords: ['כפליות', 'כפל', '|xy|', '|-x|=|x|', 'סימטריה']
        },
        {
          label: String.raw`פתיחת ערך מוחלט ($a > 0$)`,
          text: String.raw`$\lvert x \rvert < a \iff -a < x < a$ (ובאופן דומה עבור $a \ge 0$: $\lvert x \rvert \le a \iff -a \le x \le a$).`,
          keywords: ['פתיחת ערך מוחלט', 'פתיחה', '|x|<a', '-a<x<a', '|x|<=a']
        }
      ],
      trigger: String.raw`פתיחת $\lvert a_n - L \rvert < \varepsilon$ לסביבה $(L-\varepsilon, L+\varepsilon)$ או הוצאת גורם חיובי מערך מוחלט.`
    },
    {
      id: 'm1-1b',
      topic: 'חסמים ו-sup/inf',
      title: 'אי-שוויון המשולש (רגיל והפוך)',
      lead: String.raw`לכל $x, y \in \mathbb{R}$ מתקיים:`,
      items: [
        {
          label: 'אי-שוויון המשולש',
          eq: String.raw`\lvert x \pm y \rvert \le \lvert x \rvert + \lvert y \rvert`,
          keywords: ['אי שוויון המשולש', 'משולש', '|x+y|<=|x|+|y|', '|x-y|<=|x|+|y|']
        },
        {
          label: 'אי-שוויון המשולש ההפוך',
          eq: String.raw`\lvert x \pm y \rvert \ge \bigl\lvert \lvert x \rvert - \lvert y \rvert \bigr\rvert`,
          note: String.raw`ובפרט $\lvert x - y \rvert \ge \lvert x \rvert - \lvert y \rvert$.`,
          keywords: ['המשולש ההפוך', 'משולש הפוך', 'הפוך', '|x-y|>=|x|-|y|']
        }
      ],
      openReq: String.raw`בהוכחות גבול לפי הגדרה עם מכנה, משתמשים במשולש ההפוך כדי לחסום את המכנה מלמטה (להרחיק מאפס).`,
      trigger: String.raw`פירוק מרחק $\lvert a_n - L \rvert$ או חסימת סכום והפרש בתוך ערך מוחלט.`
    },
    {
      id: 'm1-2',
      topic: 'חסמים ו-sup/inf',
      title: 'תכונת ארכימדס',
      items: [
        {
          label: 'ניסוח התכונה',
          text: String.raw`לכל מספר ממשי $x \in \mathbb{R}$ קיים מספר טבעי $n \in \mathbb{N}$ כך ש-$n > x$.`,
          note: String.raw`מסקנה שימושית: לכל $\varepsilon > 0$ קיים $n \in \mathbb{N}$ כך ש-$\frac{1}{n} < \varepsilon$.`,
          keywords: ['ארכימדס', 'archimedes', 'טבעי גדול', 'n>x', '1/n<eps']
        }
      ],
      trigger: String.raw`בחירת $N$ בהוכחת גבול לפי הגדרה, או שלב ב׳ באפיון $\varepsilon$ של $\sup/\inf$.`
    },
    {
      id: 'm1-2b',
      topic: 'חסמים ו-sup/inf',
      title: String.raw`צפיפות $\mathbb{Q}$ ו-$\mathbb{R}\setminus\mathbb{Q}$ ב-$\mathbb{R}$`,
      items: [
        {
          label: String.raw`צפיפות ב-$\mathbb{R}$`,
          text: String.raw`לכל שני מספרים ממשיים $a < b$, יש בין $a$ ל-$b$ מספר רציונלי $q \in \mathbb{Q}$ ומספר אי-רציונלי $r \in \mathbb{R}\setminus\mathbb{Q}$ ($a < q < b$ ו-$a < r < b$).`,
          note: 'מסקנה: בכל קטע פתוח יש אינסוף רציונלים ואינסוף אי-רציונלים.',
          keywords: ['צפיפות', 'רציונל', 'אי רציונל', 'density', 'a<q<b']
        }
      ],
      trigger: String.raw`מציאת איבר רציונלי או אי-רציונלי בקטע $(M-\varepsilon, M)$ בשלב ב׳ של אפיון $\varepsilon$.`
    },
    {
      id: 'm1-2c',
      topic: 'חסמים ו-sup/inf',
      title: 'עיקרון הסדר הטוב',
      items: [
        {
          label: 'ניסוח העיקרון',
          text: String.raw`לכל תת-קבוצה לא ריקה של המספרים הטבעיים ($\emptyset \neq A \subseteq \mathbb{N}$) קיים מינימום.`,
          keywords: ['סדר הטוב', 'סדר טוב', 'מינימום+טבעיים', 'well ordering']
        }
      ],
      trap: String.raw`עיקרון הסדר הטוב נכון רק לתת-קבוצה לא ריקה של $\mathbb{N}$ — לא של $\mathbb{R}$ ולא של $\mathbb{Q}_+$.`,
      trigger: String.raw`הוכחת קיום מספר טבעי מינימלי המקיים תכונה (כמו בבניית אינדקס ראשון או הוכחת אינדוקציה).`
    },
    {
      id: 'm1-3',
      topic: 'חסמים ו-sup/inf',
      title: 'אי-שוויון ברנולי',
      lead: String.raw`לכל מספר ממשי $x > -1$ ולכל $n \in \mathbb{N}$:`,
      items: [
        {
          label: 'האי-שוויון',
          eq: String.raw`(1 + x)^n \ge 1 + nx`,
          keywords: ['(1+x)^n>=1+nx', '(1+x)^n', '1+nx', '>=1+nx', 'ברנולי', 'bernoulli']
        },
        {
          label: 'תנאי הסף',
          text: String.raw`$x > -1$ (ממשי) ו-$n \in \mathbb{N}$ (טבעי).`,
          keywords: ['x>-1', 'גדול מ-1', 'גדול ממינוס 1', 'טבעי']
        }
      ],
      openReq: String.raw`חובה לבדוק ולציין במפורש ש-$x > -1$ ו-$n \in \mathbb{N}$ לפני ההפעלה.`,
      trap: String.raw`עובד גם עבור $x$ שלילי כל עוד $x > -1$ — למשל $x = -\frac{1}{n^2+1}$.`,
      trigger: String.raw`חסימה מלמטה של ביטוי מהצורה $(1 \pm c_n)^n$ לפני כלל הסנדוויץ׳.`
    },
    {
      id: 'm1-4',
      topic: 'חסמים ו-sup/inf',
      title: 'אי-שוויון הממוצעים (AM-GM)',
      lead: String.raw`לכל $n$ מספרים אי-שליליים $x_1, \dots, x_n \ge 0$:`,
      items: [
        {
          label: 'ממוצע חשבוני מול הנדסי',
          eq: String.raw`\frac{x_1 + x_2 + \dots + x_n}{n} \ge \sqrt[n]{x_1 x_2 \cdots x_n}`,
          keywords: ['ממוצעים', 'חשבוני', 'הנדסי', 'am-gm', 'amgm', 'שורש n', 'חשבוני>=הנדסי']
        },
        {
          label: 'תנאי הסף',
          text: String.raw`כל האיברים אי-שליליים ($x_i \ge 0$ לכל $i$).`,
          keywords: ['אי שלילי', 'חיובי', 'x_i>=0', 'x>=0', 'גדול שווה אפס']
        }
      ],
      openReq: String.raw`חובה לציין שכל האיברים אי-שליליים ($x_i \ge 0$).`,
      trigger: String.raw`מעבר בין סכום למכפלה, או הוכחת מונוטוניות של $\left(1+\frac{1}{n}\right)^n$ עם $n+1$ איברים.`
    },
    {
      id: 'm1-5',
      topic: 'חסמים ו-sup/inf',
      title: 'מקסימום ומינימום של קבוצה',
      lead: String.raw`תהי $A \subseteq \mathbb{R}$ קבוצה לא ריקה:`,
      items: [
        {
          dual: true,
          right: {
            label: String.raw`מקסימום ($M = \max A$)`,
            text: String.raw`מספר $M \in A$ (שייך לקבוצה) כך שלכל $a \in A$ מתקיים <span class="dual-diff">$a \le M$</span>.`,
            note: 'יחיד אם קיים.',
            keywords: [
              'מקסימום', 'מקסימלי', 'max',
              'a<=m', 'm>=a', 'a<m', 'm>a', '<=m', '<m', 'm>=', 'm>',
              'קטנים ממנו', 'קטן ממנו', 'קטנים שווים', 'קטן שווה ממנו', 'קטן או שווה ממנו',
              'הגדול ביותר', 'הכי גדול', 'גדול מכל', 'גדול שווה לכל', 'גדול או שווה לכל',
              'חסם מלעיל+שייך', 'מלעיל+חלק מהקבוצה', 'סופרמום+שייך', 'sup+שייך'
            ]
          },
          left: {
            label: String.raw`מינימום ($m = \min A$)`,
            text: String.raw`מספר $m \in A$ (שייך לקבוצה) כך שלכל $a \in A$ מתקיים <span class="dual-diff">$a \ge m$</span>.`,
            note: 'יחיד אם קיים.',
            keywords: [
              'מינימום', 'מינימלי', 'min',
              'a>=m', 'm<=a', 'a>m', 'm<a', '>=m', '>m', 'm<=', 'm<',
              'גדולים ממנו', 'גדול ממנו', 'גדולים שווים', 'גדול שווה ממנו', 'גדול או שווה ממנו',
              'הקטן ביותר', 'הכי קטן', 'קטן מכל', 'קטן שווה לכל', 'קטן או שווה לכל',
              'חסם מלרע+שייך', 'מלרע+חלק מהקבוצה', 'אינפימום+שייך', 'inf+שייך'
            ]
          }
        }
      ],
      trap: String.raw`מקסימום ומינימום חייבים להיות שייכים לקבוצה $A$; בקטע פתוח $(a,b)$ אין מקסימום ואין מינימום.`,
      trigger: String.raw`בדיקה מהירה אם הערך הקיצוני שייך לקבוצה (ואז $\sup A = \max A$ או $\inf A = \min A$).`
    },
    {
      id: 'm1-5b',
      topic: 'חסמים ו-sup/inf',
      title: 'קבוצה חסומה ואפיון חסימות',
      lead: String.raw`תהי $A \subseteq \mathbb{R}$ קבוצה לא ריקה:`,
      items: [
        {
          dual: true,
          right: {
            label: 'חסומה מלעיל',
            text: String.raw`קיים $M \in \mathbb{R}$ כך שלכל $a \in A$ מתקיים <span class="dual-diff">$a \le M$</span> ($M$ נקרא <span class="dual-diff">חסם מלעיל</span>).`,
            keywords: ['חסומה מלעיל', 'חסם מלעיל', 'מלעיל', 'מלמעלה']
          },
          left: {
            label: 'חסומה מלרע',
            text: String.raw`קיים $m \in \mathbb{R}$ כך שלכל $a \in A$ מתקיים <span class="dual-diff">$a \ge m$</span> ($m$ נקרא <span class="dual-diff">חסם מלרע</span>).`,
            keywords: ['חסומה מלרע', 'חסם מלרע', 'מלרע', 'מלמטה']
          }
        },
        {
          label: 'אפיון קבוצה חסומה (מלעיל ומלרע)',
          text: String.raw`$A$ חסומה $\iff$ קיים $K \ge 0$ כך שלכל $x \in A$ מתקיים $\lvert x \rvert \le K$.`,
          keywords: ['אפיון חסימות', 'חסומה', '|x|<=k', 'ערך מוחלט', 'מלעיל ומלרע']
        }
      ],
      trap: String.raw`חסם מלעיל אינו יחיד (יש אינסוף); אסור לקרוא לחסם מלעיל "חסם עליון".`,
      trigger: String.raw`הוכחת חסימות של קבוצה או סדרה באי-שוויון אחד עם ערך מוחלט.`
    },
    {
      id: 'm1-6',
      topic: 'חסמים ו-sup/inf',
      title: String.raw`הגדרת $\sup A$ ו-$\inf A$ והקשר למקסימום ומינימום`,
      lead: String.raw`תהי $A \subseteq \mathbb{R}$ קבוצה לא ריקה (חסומה מלעיל עבור $\sup$, חסומה מלרע עבור $\inf$):`,
      items: [
        {
          dual: true,
          right: {
            label: String.raw`$\sup A = M$ — תנאי 1 (חסם מלעיל)`,
            text: String.raw`$M$ הוא <span class="dual-diff">חסם מלעיל</span> של $A$: לכל $a \in A$ מתקיים <span class="dual-diff">$a \le M$</span>.`,
            keywords: ['חסם מלעיל', 'תנאי 1+sup', 'a<=m', 'מלעיל']
          },
          left: {
            label: String.raw`$\inf A = m$ — תנאי 1 (חסם מלרע)`,
            text: String.raw`$m$ הוא <span class="dual-diff">חסם מלרע</span> של $A$: לכל $a \in A$ מתקיים <span class="dual-diff">$a \ge m$</span>.`,
            keywords: ['חסם מלרע', 'תנאי 1+inf', 'a>=m', 'מלרע']
          }
        },
        {
          dual: true,
          right: {
            label: String.raw`$\sup A = M$ — תנאי 2 (הקטן ביותר)`,
            text: String.raw`לכל חסם מלעיל $M'$ של $A$ מתקיים <span class="dual-diff">$M' \ge M$</span>.`,
            note: String.raw`<strong>ניסוח שקול (נגדי):</strong> לכל <span class="dual-diff">$M' < M$</span> קיים $a \in A$ כך ש-<span class="dual-diff">$a > M'$</span> (כלומר אף מספר קטן מ-$M$ אינו חסם מלעיל).`,
            keywords: ['הקטן ביותר', 'קטן ביותר', 'm\'<m', 'a>m\'', 'm\'>=m', 'תנאי 2+sup']
          },
          left: {
            label: String.raw`$\inf A = m$ — תנאי 2 (הגדול ביותר)`,
            text: String.raw`לכל חסם מלרע $m'$ של $A$ מתקיים <span class="dual-diff">$m' \le m$</span>.`,
            note: String.raw`<strong>ניסוח שקול (נגדי):</strong> לכל <span class="dual-diff">$m' > m$</span> קיים $a \in A$ כך ש-<span class="dual-diff">$a < m'$</span> (כלומר אף מספר גדול מ-$m$ אינו חסם מלרע).`,
            keywords: ['הגדול ביותר', 'גדול ביותר', 'm\'>m', 'a<m\'', 'm\'<=m', 'תנאי 2+inf']
          }
        },
        {
          dual: true,
          right: {
            label: 'הקשר למקסימום',
            text: String.raw`ל-$A$ קיים <span class="dual-diff">מקסימום</span> $\iff$ <span class="dual-diff">$\sup A \in A$</span>, ואז <span class="dual-diff">$\max A = \sup A$</span>.`,
            note: 'החסם העליון יחיד אם קיים.',
            keywords: ['קשר למקסימום', 'מקסימום', 'sup in a', 'max=sup']
          },
          left: {
            label: 'הקשר למינימום',
            text: String.raw`ל-$A$ קיים <span class="dual-diff">מינימום</span> $\iff$ <span class="dual-diff">$\inf A \in A$</span>, ואז <span class="dual-diff">$\min A = \inf A$</span>.`,
            note: 'החסם התחתון יחיד אם קיים.',
            keywords: ['קשר למינימום', 'מינימום', 'inf in a', 'min=inf']
          }
        }
      ],
      openReq: String.raw`כדי להוכיח ש-$\sup A$ אינו מתקבל, מספיק להראות $a < \sup A$ (חזק) לכל $a \in A$ (וכנ״ל $a > \inf A$ עבור אינפימום).`,
      trigger: String.raw`שאלות "מצאו $\sup/\inf$ וקבעו האם הם מתקבלים".`
    },
    {
      id: 'm1-7',
      topic: 'חסמים ו-sup/inf',
      title: String.raw`אפיון $\varepsilon$ של $\sup$ ו-$\inf$`,
      items: [
        {
          dual: true,
          right: {
            label: String.raw`אפיון $\varepsilon$ ל-$\sup A = M$`,
            text: String.raw`(א) לכל $a \in A$ מתקיים <span class="dual-diff">$a \le M$</span>.<br>(ב) לכל $\varepsilon > 0$ קיים $a \in A$ כך ש-<span class="dual-diff">$a > M - \varepsilon$</span>.`,
            keywords: ['אפיון אפסילון+sup', 'a>m-eps', 'm-eps', 'סופרימום', 'sup']
          },
          left: {
            label: String.raw`אפיון $\varepsilon$ ל-$\inf A = m$`,
            text: String.raw`(א) לכל $a \in A$ מתקיים <span class="dual-diff">$a \ge m$</span>.<br>(ב) לכל $\varepsilon > 0$ קיים $a \in A$ כך ש-<span class="dual-diff">$a < m + \varepsilon$</span>.`,
            keywords: ['אפיון אפסילון+inf', 'a<m+eps', 'm+eps', 'אינפימום', 'inf']
          }
        }
      ],
      trap: String.raw`אם לכל $a \in A$ קיים $b \in B$ כך ש-$a < b$, נובע רק $\sup A \le \sup B$ (לא בהכרח $<$).`,
      trigger: String.raw`הוכחה ישירה שמספר $M$ הוא $\sup A$ (בלי שלילה).`
    },
    {
      id: 'm1-7b',
      topic: 'חסמים ו-sup/inf',
      title: 'אקסיומת השלמות',
      items: [
        {
          dual: true,
          right: {
            label: String.raw`אקסיומת השלמות ($\sup$)`,
            text: String.raw`לכל קבוצה $A \subseteq \mathbb{R}$ לא ריקה וחסומה <span class="dual-diff">מלעיל</span> קיים <span class="dual-diff">חסם עליון ($\sup A$)</span>.`,
            keywords: ['שלמות+מלעיל', 'אקסיומת השלמות', 'שלמות+sup']
          },
          left: {
            label: String.raw`אקסיומת השלמות ($\inf$)`,
            text: String.raw`לכל קבוצה $A \subseteq \mathbb{R}$ לא ריקה וחסומה <span class="dual-diff">מלרע</span> קיים <span class="dual-diff">חסם תחתון ($\inf A$)</span>.`,
            keywords: ['שלמות+מלרע', 'שלמות+inf', 'חסם תחתון']
          }
        }
      ],
      openReq: String.raw`לפני הפעלת אקסיומת השלמות חובה לציין: $A \neq \emptyset$ ו-$A$ חסומה מלעיל/מלרע.`,
      trigger: String.raw`הוכחת קיום של $\sup A$ או $\inf A$ (כמו בהוכחת משפט ההתכנסות המונוטונית).`
    },

    // --- Topic 2: גבול סופי, סדר ואריתמטיקה (11 cards) ---
    {
      id: 'm1-8',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'הגדרת הגבול ושלילתה',
      items: [
        {
          label: String.raw`הגדרת הגבול ($\lim_{n\to\infty} a_n = L$)`,
          text: String.raw`לכל $\varepsilon > 0$ קיים $N \in \mathbb{N}$ כך שלכל $n > N$ מתקיים $\lvert a_n - L \rvert < \varepsilon$.`,
          keywords: ['הגדרת גבול', 'הגדרה', '|a_n-l|<eps', 'לכל אפסילון']
        },
        {
          label: String.raw`שלילת הגדרת הגבול (עבור $L$ נתון)`,
          text: String.raw`קיים $\varepsilon > 0$ כך שלכל $N \in \mathbb{N}$ קיים $n > N$ עבורו $\lvert a_n - L \rvert \ge \varepsilon$.`,
          keywords: ['שלילה', 'שלילת גבול', '|a_n-l|>=eps', 'קיים אפסילון']
        }
      ],
      openReq: String.raw`הקפד על סדר הכמתים ("לכל $\varepsilon$ קיים $N$ לכל $n > N$"); בשלילה הופכים "לכל" ל"קיים" (ולהפך) והופכים $<$ ל-$\ge$.`,
      trap: String.raw`שינוי, הוספה או השמטה של מספר סופי של איברים אינם משנים התכנסות או גבול.`,
      trigger: String.raw`שאלות "רשמו את הגדרת הגבול והוכיחו לפי ההגדרה".`
    },
    {
      id: 'm1-8b',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'יחידות הגבול',
      items: [
        {
          label: 'יחידות הגבול',
          text: String.raw`אם $a_n \to L_1$ וגם $a_n \to L_2$, אז $L_1 = L_2$.`,
          note: String.raw`נכון גם במובן הרחב (כולל $\pm\infty$).`,
          keywords: ['יחידות', 'גבול יחיד', 'l1=l2']
        }
      ],
      trigger: String.raw`הסקת שוויון בין שני ביטויים של גבול אותה סדרה, או שלילת קיום גבול כשיש שתי שאיפות שונות.`
    },
    {
      id: 'm1-9',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'כל סדרה מתכנסת היא חסומה',
      items: [
        {
          label: 'ניסוח המשפט',
          text: String.raw`אם הסדרה $(a_n)$ מתכנסת לגבול סופי $L \in \mathbb{R}$, אז היא חסומה — כלומר קיים $K \ge 0$ כך שלכל $n \in \mathbb{N}$ מתקיים $\lvert a_n \rvert \le K$.`,
          keywords: ['מתכנסת+חסומה', 'חסומה', '|a_n|<=k']
        }
      ],
      trap: String.raw`רק כיוון אחד נכון! דוגמה נגדית להפוך: $a_n = (-1)^n$ חסומה אך אינה מתכנסת. סדרה השואפת ל-$\infty$ אינה מתכנסת ואינה חסומה.`,
      trigger: String.raw`הוכחה שסדרה לא מתכנסת (ע"י אי-חסימות), או שימוש בחסימות בתוך "אפס כפול חסומה".`
    },
    {
      id: 'm1-10',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'תכונות סדר של גבולות של סדרות',
      lead: String.raw`נניח ששתי הסדרות מתכנסות לגבולות סופיים: $a_n \to a$ ו-$b_n \to b$:`,
      items: [
        {
          label: 'מעבר מהגבול לסדרה החל ממקום מסוים (אי-שוויון חזק)',
          text: String.raw`אם $a < b$, אז קיים $N \in \mathbb{N}$ כך שלכל $n > N$ מתקיים $a_n < b_n$ (כלומר החל ממקום מסוים).`,
          keywords: ['מהגבול לסדרה', 'החל ממקום מסוים', 'a<b', 'a_n<b_n', 'אי שוויון חזק']
        },
        {
          label: 'מעבר מהסדרה לגבול (אי-שוויון חלש)',
          text: String.raw`אם מתקיים $a_n \le b_n$ החל ממקום מסוים (קיים $N$ שלכל $n > N$), אז $a \le b$.`,
          keywords: ['מהסדרה לגבול', 'סדרה לגבול', 'a_n<=b_n', 'a<=b', 'אי שוויון חלש']
        }
      ],
      openReq: String.raw`חובה לדעת ולציין מראש ששתי הסדרות מתכנסות.`,
      trap: String.raw`אי-שוויון חזק נהיה חלש בגבול: $a_n < b_n$ גורר רק $a \le b$ (דוגמה נגדית: $0 < \frac{1}{n}$ אך הגבולות $0 = 0$).`,
      trigger: String.raw`קישור בין אי-שוויון על איברים לגבול, וסתירות בסדרות רקורסיביות.`
    },
    {
      id: 'm1-11',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: String.raw`מסקנות סדר: קבוע $K$ וסימן הגבול $L \neq 0$`,
      lead: String.raw`נניח $a_n \to L \in \mathbb{R}$:`,
      items: [
        {
          dual: true,
          right: {
            label: 'חסם מלעיל החל ממקום מסוים',
            text: String.raw`אם החל ממקום מסוים <span class="dual-diff">$a_n \le K$</span>, אז <span class="dual-diff">$L \le K$</span>.`,
            keywords: ['a_n<=k', 'l<=k', 'חסם מלעיל']
          },
          left: {
            label: 'חסם מלרע החל ממקום מסוים',
            text: String.raw`אם החל ממקום מסוים <span class="dual-diff">$a_n \ge K$</span>, אז <span class="dual-diff">$L \ge K$</span>.`,
            keywords: ['a_n>=k', 'l>=k', 'חסם מלרע']
          }
        },
        {
          dual: true,
          right: {
            label: 'גבול קטן מקבוע',
            text: String.raw`אם <span class="dual-diff">$L < K$</span>, אז החל ממקום מסוים <span class="dual-diff">$a_n < K$</span>.`,
            keywords: ['l<k', 'a_n<k', 'קטן מקבוע']
          },
          left: {
            label: 'גבול גדול מקבוע',
            text: String.raw`אם <span class="dual-diff">$L > K$</span>, אז החל ממקום מסוים <span class="dual-diff">$a_n > K$</span>.`,
            keywords: ['l>k', 'a_n>k', 'גדול מקבוע']
          }
        },
        {
          dual: true,
          right: {
            label: String.raw`שמירת סימן חיובי ($L > 0$)`,
            text: String.raw`אם <span class="dual-diff">$L > 0$</span>, אז החל ממקום מסוים <span class="dual-diff">$a_n > 0$</span>.`,
            note: String.raw`ובפרט $L \neq 0$ גורר $a_n \neq 0$ החל ממקום מסוים.`,
            keywords: ['l>0', 'a_n>0', 'חיובי', 'שמירת סימן']
          },
          left: {
            label: String.raw`שמירת סימן שלילי ($L < 0$)`,
            text: String.raw`אם <span class="dual-diff">$L < 0$</span>, אז החל ממקום מסוים <span class="dual-diff">$a_n < 0$</span>.`,
            note: String.raw`ובפרט $L \neq 0$ גורר $a_n \neq 0$ החל ממקום מסוים.`,
            keywords: ['l<0', 'a_n<0', 'שלילי']
          }
        }
      ],
      trap: String.raw`אם $L = 0$, אי אפשר לדעת כלום על סימן איברי הסדרה (דוגמה: $\frac{(-1)^n}{n}$).`,
      trigger: String.raw`הצדקת חלוקה ב-$a_n$, הוצאת שורש, או פסילת מועמד שלילי לגבול בנסיגה.`
    },
    {
      id: 'm1-12',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'אריתמטיקה של גבולות סופיים',
      lead: String.raw`אם $a_n \to a$ ו-$b_n \to b$ ($a, b \in \mathbb{R}$):`,
      items: [
        {
          label: 'חיבור וחיסור',
          eq: String.raw`a_n \pm b_n \to a \pm b`,
          keywords: ['חיבור', 'חיסור', 'a_n+b_n', 'a_n-b_n']
        },
        {
          label: 'כפל',
          eq: String.raw`a_n b_n \to ab`,
          keywords: ['כפל', 'מכפלה', 'a_nb_n']
        },
        {
          label: String.raw`מנה (כאשר $b \neq 0$)`,
          eq: String.raw`\frac{a_n}{b_n} \to \frac{a}{b}`,
          note: String.raw`בגלל $b \neq 0$, המכנה שונה מאפס החל ממקום מסוים ולכן המנה מוגדרת היטב לכל $n \ge N$.`,
          keywords: ['מנה', 'חילוק', 'חלוקה', 'b!=0', 'a_n/b_n']
        }
      ],
      openReq: String.raw`במנה חובה לציין $b \neq 0$. אסור להפעיל אריתמטיקה על סכום שמספר מחובריו תלוי ב-$n$!`,
      trap: String.raw`הכיוון ההפוך שקרי: $a_n + b_n$ יכולה להתכנס כש-$a_n, b_n$ מתבדרות (למשל $(-1)^n$ ו-$-(-1)^n$).`,
      trigger: String.raw`בידוד סדרה כמו $b_n = (a_n + b_n) - a_n$.`
    },
    {
      id: 'm1-13',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: String.raw`גבול של ערך מוחלט ($\lvert a_n \rvert \to \lvert L \rvert$ לעומת $L = 0$)`,
      items: [
        {
          label: 'גבול ערך מוחלט (כיוון אחד)',
          text: String.raw`אם $a_n \to L$, אז $\lvert a_n \rvert \to \lvert L \rvert$.`,
          keywords: ['ערך מוחלט', '|a_n|->|l|', 'כיוון אחד']
        },
        {
          label: 'אפיון שקול לגבול',
          text: String.raw`$a_n \to L \iff \lvert a_n - L \rvert \to 0$.`,
          keywords: ['אפיון שקול', '|a_n-l|->0', 'מרחק לאפס']
        },
        {
          label: String.raw`מקרה פרטי קריטי ($L = 0$)`,
          text: String.raw`$a_n \to 0 \iff \lvert a_n \rvert \to 0$ (כאן שני הכיוונים נכונים!).`,
          keywords: ['l=0', 'אפס', '|a_n|->0', 'שני כיוונים']
        }
      ],
      trap: String.raw`עבור $L \neq 0$ הכיוון ההפוך שקרי! דוגמה נגדית: $a_n = (-1)^n$ מקיימת $\lvert a_n \rvert \equiv 1 \to 1$, אך $a_n$ מתבדרת.`,
      trigger: String.raw`מעבר מ-$(a_n - b_n)^2 \to 0$ דרך שורש ל-$\lvert a_n - b_n \rvert \to 0$ ומשם ל-$a_n - b_n \to 0$.`
    },
    {
      id: 'm1-14',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'כלל הסנדוויץ׳',
      items: [
        {
          label: 'כלל הסנדוויץ׳',
          text: String.raw`אם החל ממקום מסוים מתקיים $a_n \le b_n \le c_n$, וגם שתי הסדרות החוסמות שואפות לאותו גבול $L$ ($a_n \to L$ ו-$c_n \to L$), אז גם $b_n \to L$.`,
          keywords: ['סנדוויץ', 'סנדויץ', 'a_n<=b_n<=c_n', 'אותו גבול']
        }
      ],
      trap: String.raw`אם $a_n \to 0$ ו-$c_n \to 1$ (גבולות שונים), אין שום מסקנה על $b_n$.`,
      trigger: String.raw`סכום של $n$ מחוברים או $\sqrt[n]{3^n + 4^n}$.`
    },
    {
      id: 'm1-14b',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'חסומה כפול שואפת לאפס',
      items: [
        {
          label: 'ניסוח המשפט',
          text: String.raw`אם $a_n \to 0$ והסדרה $(b_n)$ חסומה (לא חייבת להתכנס), אז $a_n b_n \to 0$.`,
          keywords: ['חסומה כפול', 'אפס כפול חסומה', 'שואפת לאפס', 'a_nb_n->0']
        }
      ],
      openReq: String.raw`חובה להצדיק ש-$(b_n)$ חסומה (למשל $\lvert \sin n \rvert \le 1$) וש-$a_n \to 0$.`,
      trigger: String.raw`מכפלה של $\sin(n)$, $\cos(n)$ או $(-1)^n$ בסדרה ששואפת לאפס.`
    },
    {
      id: 'm1-15',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: String.raw`גבול של סדרה הנדסית ($aq^n$)`,
      lead: String.raw`תהי סדרה הנדסית $aq^n$ ($a \neq 0$):`,
      items: [
        {
          label: String.raw`עבור $\lvert q \rvert < 1$`,
          eq: String.raw`aq^n \to 0`,
          note: 'הסדרה מתכנסת לאפס.',
          keywords: ['|q|<1', 'q<1', 'aq^n->0', 'מתכנסת לאפס', 'אפס']
        },
        {
          label: String.raw`עבור $q = 1$`,
          eq: String.raw`aq^n \to a`,
          note: String.raw`הסדרה קבועה ומתכנסת ל-$a$.`,
          keywords: ['q=1', 'aq^n->a', 'מתכנסת ל-a', 'קבועה']
        },
        {
          label: String.raw`עבור $q = -1$ או $\lvert q \rvert > 1$`,
          text: String.raw`הסדרה מתבדרת (ועבור $q > 1$ עם $a > 0$ שואפת ל-$\infty$).`,
          keywords: ['q=-1', '|q|>1', 'q>1', 'מתבדרת', 'הנדסית', 'מנה']
        }
      ],
      trap: String.raw`עבור $q = -1$ הסדרה מתבדרת (לא מתכנסת), ועבור $q > 1$ (עם $a > 0$) היא שואפת ל-$\infty$ ואינה מתכנסת לגבול סופי.`,
      trigger: String.raw`חישוב גבולות עם חזקות $q^n$ או חסימות בעזרת טור הנדסי.`
    },
    {
      id: 'm1-15a',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'סכום סדרה חשבונית והנדסית',
      items: [
        {
          dual: true,
          right: {
            label: 'סכום סדרה חשבונית',
            text: String.raw`$$S_n = \frac{n(a_1 + a_n)}{2} = \frac{n\bigl(2a_1 + (n-1)d\bigr)}{2}$$ובפרט: $\sum_{k=1}^n k = \frac{n(n+1)}{2}$.`,
            keywords: [
              'חשבונית', 'סדרה חשבונית', 'סכום חשבונית',
              'n(n+1)/2', 'n(a_1+a_n)/2', 'n(2a_1+(n-1)d)/2', '(a_1+a_n)', 'הפרש קבוע'
            ]
          },
          left: {
            label: 'סכום סדרה הנדסית (וטור אינסופי)',
            text: String.raw`עבור $q \neq 1$: $$\sum_{k=0}^{n-1} a_1 q^k = a_1 \frac{q^n - 1}{q - 1}$$ ועבור $q = 1$: $n a_1$.<br>סכום אינסופי (כאשר $\lvert q \rvert < 1$): $\sum_{k=0}^{\infty} a_1 q^k = \frac{a_1}{1 - q}$.`,
            keywords: [
              'הנדסית', 'סדרה הנדסית', 'טור הנדסי', 'סכום הנדסית', 'גאומטרית',
              '(q^n-1)/(q-1)', '(1-q^n)/(1-q)', 'q^n-1', '1-q^n', 'a_1/(1-q)', 'a/(1-q)', '1/(1-q)'
            ]
          }
        }
      ],
      trap: String.raw`שים לב למספר האיברים (למשל $\sum_{k=0}^n q^k$ הוא סכום של $n+1$ איברים, לא $n$). בנוסף, בנוסחת המנה חובה לוודא $q \neq 1$, ובסכום האינסופי $\frac{a_1}{1-q}$ חובה שיתקיים $\lvert q \rvert < 1$.`,
      trigger: String.raw`הפיכת סכום עם $n$ מחוברים לנוסחה סגורה או חסימת טור ע״י טור הנדסי.`
    },
    {
      id: 'm1-15b',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: String.raw`הגבול המיוחד הראשון ($\sqrt[n]{n}$ ו-$\sqrt[n]{a}$)`,
      items: [
        {
          label: 'הגבול המיוחד הראשון',
          eq: String.raw`\lim_{n\to\infty} \sqrt[n]{n} = 1`,
          keywords: ['שורש n של n', 'rootn(n)', 'גבול מיוחד', 'שורש n']
        },
        {
          label: String.raw`שורש $n$-י של קבוע חיובי ($a > 0$)`,
          eq: String.raw`\lim_{n\to\infty} \sqrt[n]{a} = 1`,
          keywords: ['שורש n של קבוע', 'שורש קבוע', 'rootn(a)', 'a>0']
        }
      ],
      openReq: String.raw`לפני שימוש ב-$\sqrt[n]{a} \to 1$, ציין שהקבוע $a > 0$.`,
      trap: String.raw`גם עבור $0 < a < 1$ (כמו $a = 0.001$), הגבול של $\sqrt[n]{a}$ הוא $1$ ולא $0$.`,
      trigger: String.raw`שורש $n$-י של פולינום כמו $\sqrt[n]{6n^2 - 5n + 8}$.`
    },

    // --- Topic 3: אינסוף, חזקות, מבחנים ו-e (8 cards) ---
    {
      id: 'm1-16',
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: 'גבול אינסופי והתכנסות במובן הרחב',
      items: [
        {
          dual: true,
          right: {
            label: String.raw`שאיפה ל-$\infty$`,
            text: String.raw`לכל $M \in \mathbb{R}$ קיים $N \in \mathbb{N}$ כך שלכל $n > N$ מתקיים <span class="dual-diff">$a_n > M$</span>.`,
            keywords: ['שאיפה לאינסוף', 'a_n>m', '+inf', 'אינסוף']
          },
          left: {
            label: String.raw`שאיפה ל-$-\infty$`,
            text: String.raw`לכל $M \in \mathbb{R}$ קיים $N \in \mathbb{N}$ כך שלכל $n > N$ מתקיים <span class="dual-diff">$a_n < M$</span>.`,
            keywords: ['מינוס אינסוף', 'a_n<m', '-inf']
          }
        },
        {
          label: 'התכנסות במובן הרחב',
          text: String.raw`הסדרה $(a_n)$ מתכנסת לגבול סופי $L \in \mathbb{R}$, או שואפת ל-$\infty$, או שואפת ל-$-\infty$.`,
          keywords: ['מובן רחב', 'במובן הרחב', 'סופי או אינסוף']
        },
        {
          label: 'קשר לערך מוחלט',
          text: String.raw`אם $a_n \to \infty$ או $a_n \to -\infty$, אז $\lvert a_n \rvert \to \infty$.`,
          keywords: ['ערך מוחלט', '|a_n|->inf']
        }
      ],
      openReq: String.raw`אומרים "שואפת לאינסוף" ולא "מתכנסת לאינסוף" — סדרה השואפת ל-$\infty$ היא מתבדרת.`,
      trap: String.raw`סדרה לא חסומה אינה בהכרח שואפת ל-$\pm\infty$! דוגמאות: $(-1)^n n$ או $1,0,2,0,3,0,\dots$.`,
      trigger: String.raw`שאלות "בדקו אם הגבול קיים במובן הרחב".`
    },
    {
      id: 'm1-17',
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: String.raw`אריתמטיקה עם גבול אינסופי והופכי $\frac{1}{a_n}$`,
      items: [
        {
          dual: true,
          right: {
            label: String.raw`חיבור וכפל עם $+\infty$`,
            text: String.raw`<span class="dual-diff">$\infty + L = \infty$</span>, <span class="dual-diff">$\infty + \infty = \infty$</span>.<br>בכפל: $(L > 0)\cdot\infty =$ <span class="dual-diff">$\infty$</span>, $(L < 0)\cdot\infty =$ <span class="dual-diff">$-\infty$</span> (כולל $L = \pm\infty$).`,
            keywords: ['חיבור+אינסוף', 'כפל+אינסוף', 'inf+l']
          },
          left: {
            label: String.raw`חיבור וכפל עם $-\infty$`,
            text: String.raw`<span class="dual-diff">$-\infty + L = -\infty$</span>, <span class="dual-diff">$-\infty - \infty = -\infty$</span>.<br>בכפל: $(L > 0)\cdot(-\infty) =$ <span class="dual-diff">$-\infty$</span>, $(L < 0)\cdot(-\infty) =$ <span class="dual-diff">$\infty$</span> (כולל $L = \pm\infty$).`,
            keywords: ['מינוס אינסוף', '-inf+l', 'כפל+מינוס אינסוף']
          }
        },
        {
          label: 'הופכי של אינסוף',
          text: String.raw`אם $a_n \to \infty$ או $a_n \to -\infty$, אז $\frac{1}{a_n} \to 0$.`,
          keywords: ['הופכי של אינסוף', '1/a_n->0', '1/inf']
        },
        {
          dual: true,
          right: {
            label: String.raw`הופכי של אפס חיובי ($a_n > 0$)`,
            text: String.raw`אם $a_n \to 0$ וגם החל ממקום מסוים <span class="dual-diff">$a_n > 0$</span>, אז <span class="dual-diff">$\frac{1}{a_n} \to \infty$</span>.`,
            keywords: ['הופכי של אפס', 'a_n>0', '1/a_n->inf', 'אפס חיובי']
          },
          left: {
            label: String.raw`הופכי של אפס שלילי ($a_n < 0$)`,
            text: String.raw`אם $a_n \to 0$ וגם החל ממקום מסוים <span class="dual-diff">$a_n < 0$</span>, אז <span class="dual-diff">$\frac{1}{a_n} \to -\infty$</span>.`,
            keywords: ['a_n<0', '1/a_n->-inf', 'אפס שלילי']
          }
        }
      ],
      openReq: String.raw`ב-$\frac{1}{a_n}$ כש-$a_n \to 0$, חובה להצדיק את סימן $a_n$ החל ממקום מסוים!`,
      trap: String.raw`צורות ללא כלל: $\infty - \infty$, $0 \cdot \infty$, $\frac{\infty}{\infty}$, $\frac{0}{0}$. דוגמה להופכי בלי סימן: $\frac{(-1)^n}{n} \to 0$.`,
      trigger: String.raw`מעבר בין $a_n \to 0$ ל-$\frac{1}{a_n} \to \infty$.`
    },
    {
      id: 'm1-18',
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: String.raw`אריתמטיקת חזקות $a_n^{b_n}$ — מקרים סופיים`,
      lead: String.raw`נניח $a_n \to a \in \mathbb{R}$ ו-$b_n \to b \in \mathbb{R}$. אז $a_n^{b_n} \to a^b$ כאשר:`,
      items: [
        {
          label: 'מקרה 1 (בסיס חיובי)',
          text: String.raw`הבסיס חיובי ממש ($a > 0$) והמעריך כל מספר ממשי ($b \in \mathbb{R}$).`,
          keywords: ['בסיס חיובי', 'a>0']
        },
        {
          label: 'מקרה 2 (בסיס שואף ל-0, אי-שלילי החל ממקום מסוים)',
          text: String.raw`$a = 0$, איברי הבסיס אי-שליליים החל ממקום מסוים ($a_n \ge 0$), והמעריך חיובי ממש ($b > 0$).`,
          note: String.raw`מספיק $a_n \ge 0$ החל ממקום מסוים (גם אם בחלק מהנוסחים מופיע $a_n > 0$).`,
          keywords: ['a=0', 'a_n>=0', 'b>0', 'בסיס אפס']
        },
        {
          label: 'מקרים אלמנטריים (מעריך שלם/טבעי)',
          text: String.raw`או ש-$a \neq 0$ ו-$b \in \mathbb{Z}$ (שלם), או ש-$a = 0$ ו-$b \in \mathbb{N}$ (טבעי).`,
          keywords: ['אלמנטרי', 'שלם', 'טבעי', 'a!=0']
        }
      ],
      trap: String.raw`$0^0$ היא צורת אי-ודאות! (דוגמאות: $0^{1/n} = 0$ לעומת $(1/n)^0 = 1$).`,
      trigger: String.raw`הוצאת שורש מגבול או חישוב $a_n^{b_n}$ עם גבולות סופיים.`
    },
    {
      id: 'm1-19',
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: String.raw`אריתמטיקת חזקות $a_n^{b_n}$ — מקרים במובן הרחב`,
      lead: String.raw`נניח $a_n \to a$ ו-$b_n \to b$ במובן הרחב:`,
      items: [
        {
          label: String.raw`בסיס שואף לאינסוף ($a = \infty$)`,
          text: String.raw`אם $b > 0$ (כולל $b = \infty$), אז הגבול הוא $\infty$.<br>אם $b < 0$ (כולל $b = -\infty$), אז הגבול הוא $0$.`,
          keywords: ['a=inf', 'בסיס אינסוף']
        },
        {
          dual: true,
          right: {
            label: String.raw`מעריך $b = +\infty$`,
            text: String.raw`אם $0 < a < 1$, אז הגבול הוא <span class="dual-diff">$0$</span>.<br>אם $a > 1$ (כולל $a = \infty$), אז הגבול הוא <span class="dual-diff">$\infty$</span>.`,
            keywords: ['b=inf', 'מעריך אינסוף', '0<a<1', 'a>1']
          },
          left: {
            label: String.raw`מעריך $b = -\infty$`,
            text: String.raw`אם $0 < a < 1$, אז הגבול הוא <span class="dual-diff">$\infty$</span>.<br>אם $a > 1$ (כולל $a = \infty$), אז הגבול הוא <span class="dual-diff">$0$</span>.`,
            keywords: ['b=-inf', 'מעריך מינוס אינסוף']
          }
        },
        {
          label: String.raw`בסיס שואף לאפס ($a = 0$)`,
          text: String.raw`אם החל ממקום מסוים $a_n \ge 0$ ומתקיים $b > 0$ (כולל $b = \infty$), אז הגבול הוא $0$.<br>אם החל ממקום מסוים $a_n > 0$ ומתקיים $b < 0$ (כולל $b = -\infty$), אז הגבול הוא $\infty$.`,
          keywords: ['a=0', 'בסיס אפס']
        }
      ],
      trap: String.raw`3 צורות אי-ודאות ללא כלל: $1^\infty$, $0^0$, $\infty^0$. ב-$1^\infty$ עוברים מיד לכלים של $e$!`,
      trigger: String.raw`הבחנה בין מקרים מיידיים כמו $\left(\frac{n+1}{2n}\right)^n \to 0$ לבין צורת $1^\infty$.`
    },
    {
      id: 'm1-20',
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: 'כלל הפיצה (השוואה לגבולות אינסופיים)',
      items: [
        {
          dual: true,
          right: {
            label: String.raw`שאיפה ל-$+\infty$`,
            text: String.raw`אם החל ממקום מסוים <span class="dual-diff">$b_n \ge a_n$</span> וגם <span class="dual-diff">$a_n \to \infty$</span>, אז <span class="dual-diff">$b_n \to \infty$</span>.`,
            keywords: ['פיצה', 'b_n>=a_n', 'אינסוף', '+inf', 'שואפת לאינסוף']
          },
          left: {
            label: String.raw`שאיפה ל-$-\infty$`,
            text: String.raw`אם החל ממקום מסוים <span class="dual-diff">$b_n \le a_n$</span> וגם <span class="dual-diff">$a_n \to -\infty$</span>, אז <span class="dual-diff">$b_n \to -\infty$</span>.`,
            keywords: ['b_n<=a_n', 'מינוס אינסוף', '-inf']
          }
        }
      ],
      openReq: String.raw`מספיק שהאי-שוויון יתקיים החל ממקום מסוים (וצד אחד בלבד, לא שניים כמו בסנדוויץ׳).`,
      trigger: String.raw`הוכחה מהירה שסדרה שואפת ל-$\pm\infty$, כמו $n + \sin n \ge n - 1 \to \infty$.`
    },
    {
      id: 'm1-21',
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: 'מבחן השורש לסדרות',
      lead: String.raw`תהי $(a_n)$ אי-שלילית ($a_n \ge 0$), ונניח $q = \lim_{n\to\infty} \sqrt[n]{a_n}$ קיים במובן הרחב:`,
      items: [
        {
          dual: true,
          right: {
            label: String.raw`שאיפה לאפס ($q < 1$)`,
            text: String.raw`אם <span class="dual-diff">$q < 1$</span>, אז <span class="dual-diff">$a_n \to 0$</span>.`,
            keywords: ['q<1', 'a_n->0', 'שואפת לאפס', 'אפס']
          },
          left: {
            label: String.raw`שאיפה לאינסוף ($q > 1$)`,
            text: String.raw`אם <span class="dual-diff">$q > 1$</span> (כולל $q = \infty$), אז <span class="dual-diff">$a_n \to \infty$</span>.`,
            keywords: ['q>1', 'a_n->inf', 'אינסוף']
          }
        },
        {
          label: 'תנאי סף ומקרה הכישלון',
          text: String.raw`חובה $a_n \ge 0$ (אי-שלילית). עבור $q = 1$ (או כשהגבול לא קיים) — המבחן נכשל.`,
          keywords: ['a_n>=0', 'אי שלילי', 'q=1', 'נכשל']
        }
      ],
      openReq: String.raw`חובה לציין במפורש $a_n \ge 0$ לפני הפעלת המבחן.`,
      trap: String.raw`עבור $q = 1$ או כשהגבול לא קיים — המבחן נכשל! (דוגמאות: $a_n = n \to \infty$ ו-$b_n = \frac{1}{n} \to 0$).`,
      trigger: String.raw`סדרה אי-שלילית בחזקת $n$, כמו $\frac{5^n}{n}$.`
    },
    {
      id: 'm1-22',
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: 'מבחן המנה לסדרות',
      lead: String.raw`תהי $(a_n)$ חיובית ממש ($a_n > 0$), ונניח $q = \lim_{n\to\infty} \frac{a_{n+1}}{a_n}$ קיים במובן הרחב:`,
      items: [
        {
          dual: true,
          right: {
            label: String.raw`שאיפה לאפס ($q < 1$)`,
            text: String.raw`אם <span class="dual-diff">$q < 1$</span>, אז <span class="dual-diff">$a_n \to 0$</span>.`,
            keywords: ['q<1', 'a_n->0', 'שואפת לאפס', 'אפס']
          },
          left: {
            label: String.raw`שאיפה לאינסוף ($q > 1$)`,
            text: String.raw`אם <span class="dual-diff">$q > 1$</span> (כולל $q = \infty$), אז <span class="dual-diff">$a_n \to \infty$</span>.`,
            keywords: ['q>1', 'a_n->inf', 'אינסוף']
          }
        },
        {
          label: 'תנאי סף ומקרה הכישלון',
          text: String.raw`חובה $a_n > 0$ ממש (למניעת חלוקה באפס). עבור $q = 1$ — המבחן נכשל.`,
          keywords: ['a_n>0', 'חיובי', 'q=1', 'נכשל']
        }
      ],
      openReq: String.raw`חובה לציין במפורש $a_n > 0$ ממש (למניעת חלוקה באפס).`,
      trap: String.raw`עבור $q = 1$ המבחן נכשל. התכנסות $a_n$ אינה גוררת קיום $\lim \bigl\lvert \frac{a_{n+1}}{a_n} \bigr\rvert$.`,
      trigger: String.raw`סדרות עם עצרות ($n!$), מכפלות משתנות או $n^n$.`
    },
    {
      id: 'm1-23',
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: String.raw`מספר אוילר $e$, חסם הסדרה וההכללה`,
      items: [
        {
          label: 'הגדרה',
          eq: String.raw`e = \lim_{n\to\infty} \left(1 + \frac{1}{n}\right)^n`,
          note: 'הסדרה עולה וחסומה מלעיל ולכן מתכנסת.',
          keywords: ['(1+1/n)^n', '1+1/n', 'הגדרה', 'אוילר', 'e=']
        },
        {
          label: 'חסם שימושי',
          eq: String.raw`2 \le \left(1 + \frac{1}{n}\right)^n \le 3`,
          note: String.raw`מתקיים לכל $n \in \mathbb{N}$, ובפרט $2 \le e \le 3$.`,
          keywords: ['חסם', '2<=', '<=3', 'בין 2 ל3', 'בין 2 ל-3']
        },
        {
          label: 'הכללה',
          text: String.raw`אם $a_n \to \infty$ או $a_n \to -\infty$, אז:`,
          eq: String.raw`\lim_{n\to\infty} \left(1 + \frac{1}{a_n}\right)^{a_n} = e`,
          keywords: ['הכללה', '1+1/a_n', 'a_n->+-inf', 'שואפת לאינסוף']
        }
      ],
      openReq: String.raw`לפני הפעלת ההכללה חובה להוכיח ולציין ש-$a_n \to \infty$ או $a_n \to -\infty$.`,
      trigger: String.raw`כל גבול בצורת $1^\infty$, והחסם $\left(1+\frac{1}{n}\right)^n \ge 2$ בתרגילי חסמים.`
    },

    // --- Topic 4: מונוטוניות וקנטור (4 cards) ---
    {
      id: 'm1-24',
      topic: 'מונוטוניות, רקורסיה וקנטור',
      title: 'הגדרות סדרה מונוטונית',
      lead: String.raw`תהי $(a_n)$ סדרה (לכל $n \in \mathbb{N}$):`,
      items: [
        {
          dual: true,
          right: {
            label: 'מונוטונית עולה (לא יורדת)',
            text: String.raw`לכל $n$ מתקיים <span class="dual-diff">$a_{n+1} \ge a_n$</span>.`,
            keywords: ['עולה', 'לא יורדת', 'a_{n+1}>=a_n', 'a_n+1>=a_n']
          },
          left: {
            label: 'מונוטונית יורדת (לא עולה)',
            text: String.raw`לכל $n$ מתקיים <span class="dual-diff">$a_{n+1} \le a_n$</span>.`,
            keywords: ['יורדת', 'לא עולה', 'a_{n+1}<=a_n', 'a_n+1<=a_n']
          }
        },
        {
          dual: true,
          right: {
            label: 'עולה ממש',
            text: String.raw`לכל $n$ מתקיים <span class="dual-diff">$a_{n+1} > a_n$</span>.`,
            keywords: ['עולה ממש', 'a_{n+1}>a_n']
          },
          left: {
            label: 'יורדת ממש',
            text: String.raw`לכל $n$ מתקיים <span class="dual-diff">$a_{n+1} < a_n$</span>.`,
            keywords: ['יורדת ממש', 'a_{n+1}<a_n']
          }
        }
      ],
      openReq: String.raw`בודקים ע"י הפרש $a_{n+1}-a_n \ge 0$, מנה $\frac{a_{n+1}}{a_n} \ge 1$ (רק אחרי $a_n > 0$), או אינדוקציה (בסיס, הנחה, צעד).`,
      trigger: String.raw`סדרות רקורסיביות וסכומים חלקיים של איברים אי-שליליים.`
    },
    {
      id: 'm1-25',
      topic: 'מונוטוניות, רקורסיה וקנטור',
      title: 'משפט ההתכנסות המונוטונית',
      items: [
        {
          dual: true,
          right: {
            label: 'עולה וחסומה מלעיל',
            text: String.raw`אם $(a_n)$ <span class="dual-diff">עולה וחסומה מלעיל</span>, היא מתכנסת לגבול סופי:`,
            eq: String.raw`\lim_{n\to\infty} a_n = \sup \{a_n \mid n \in \mathbb{N}\}`,
            keywords: ['עולה+חסומ', 'עולה+מלעיל', 'sup']
          },
          left: {
            label: 'יורדת וחסומה מלרע',
            text: String.raw`אם $(a_n)$ <span class="dual-diff">יורדת וחסומה מלרע</span>, היא מתכנסת לגבול סופי:`,
            eq: String.raw`\lim_{n\to\infty} a_n = \inf \{a_n \mid n \in \mathbb{N}\}`,
            keywords: ['יורדת+חסומ', 'יורדת+מלרע', 'inf']
          }
        },
        {
          dual: true,
          right: {
            label: 'מסקנה: עולה ולא חסומה מלעיל',
            text: String.raw`אם $(a_n)$ <span class="dual-diff">עולה ואינה חסומה מלעיל</span>, אז <span class="dual-diff">$a_n \to \infty$</span>.`,
            keywords: ['עולה+לא חסומ', 'עולה+אינסוף', 'מובן רחב']
          },
          left: {
            label: 'מסקנה: יורדת ולא חסומה מלרע',
            text: String.raw`אם $(a_n)$ <span class="dual-diff">יורדת ואינה חסומה מלרע</span>, אז <span class="dual-diff">$a_n \to -\infty$</span>.`,
            keywords: ['יורדת+לא חסומ', 'יורדת+מינוס אינסוף']
          }
        }
      ],
      openReq: String.raw`אסור לסמן $\lim a_n = L$ לפני הוכחת מונוטוניות וחסימות! לניחוש הערכים המועמדים לגבול נסח: "אם $a_n \to L \in \mathbb{R}$, אז...".`,
      trigger: String.raw`סדרות רקורסיביות וסכומים חלקיים חיוביים שאין להם נוסחה סגורה.`
    },
    {
      id: 'm1-26',
      topic: 'מונוטוניות, רקורסיה וקנטור',
      title: 'הלמה של קנטור — ניסוח קטעים סגורים',
      lead: String.raw`תהי $(I_n)_{n=1}^\infty$ סדרה של קטעים סגורים וחסומים $I_n = [a_n, b_n]$ המקיימים הכלה ($I_{n+1} \subseteq I_n$ לכל $n$):`,
      items: [
        {
          label: 'חיתוך לא ריק',
          text: String.raw`קיימת לפחות נקודה אחת השייכת לכל הקטעים: $\bigcap_{n=1}^\infty I_n \neq \emptyset$.`,
          keywords: ['חיתוך לא ריק', 'לא ריק', 'נקודה משותפת']
        },
        {
          label: 'יחידות הנקודה',
          text: String.raw`אם בנוסף אורכי הקטעים שואפים לאפס ($b_n - a_n \to 0$), אז בחיתוך $\bigcap_{n=1}^\infty I_n$ יש נקודה אחת בדיוק.`,
          keywords: ['יחידות', 'נקודה יחידה', 'נקודה אחת', 'אורך לאפס', 'b_n-a_n->0']
        }
      ],
      openReq: String.raw`חובה לציין שהקטעים סגורים, חסומים ומקוננים ($I_{n+1} \subseteq I_n$).`,
      trap: String.raw`דוגמאות נגדיות כשהתנאים מופרים: $(0, \frac{1}{n})$ לא סגורים, $[n, \infty)$ לא חסומים — בשניהם החיתוך ריק!`,
      trigger: String.raw`בניית נקודה משותפת (בסיס ההוכחה של בולצאנו-ויירשטראס).`
    },
    {
      id: 'm1-27',
      topic: 'מונוטוניות, רקורסיה וקנטור',
      title: 'הלמה של קנטור — ניסוח הסדרות',
      lead: String.raw`נניח שלכל $n$ מתקיים $a_n \le b_n$, הסדרה $(a_n)$ עולה ו-$(b_n)$ יורדת:`,
      items: [
        {
          label: 'התכנסות ושמירת סדר',
          text: String.raw`שתי הסדרות מתכנסות לגבולות סופיים, ומתקיים $\lim_{n\to\infty} a_n \le \lim_{n\to\infty} b_n$.`,
          keywords: ['התכנסות', 'מתכנסות', 'lim a_n<=lim b_n']
        },
        {
          label: 'שוויון גבולות',
          text: String.raw`אם בנוסף $b_n - a_n \to 0$, אז שתי הסדרות מתכנסות לאותו גבול: $\lim_{n\to\infty} a_n = \lim_{n\to\infty} b_n$.`,
          keywords: ['שוויון גבולות', 'אותו גבול', 'b_n-a_n->0']
        }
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
        {
          label: 'הגדרת תת-סדרה',
          text: String.raw`סדרה מהצורה $(a_{n_k})_{k=1}^\infty$ שבה האינדקסים טבעיים ועולים ממש: $1 \le n_1 < n_2 < n_3 < \dots$ (ובפרט $n_k \ge k$).`,
          keywords: ['הגדרה', 'אינדקסים עולים', 'n_1<n_2', 'a_{n_k}', 'n_k>=k']
        },
        {
          label: 'תת-סדרה של סדרה מתכנסת',
          text: String.raw`אם $(a_n)$ מתכנסת לגבול $L$ (כולל במובן הרחב $\pm\infty$), אז כל תת-סדרה $(a_{n_k})$ שלה מתכנסת לאותו גבול $L$.`,
          keywords: ['כל תת סדרה', 'אותו גבול', 'a_{n_k}->l']
        }
      ],
      openReq: String.raw`להפרכת התכנסות, הצג שתי תתי-סדרות מפורשות המתכנסות לגבולות שונים במובן הרחב.`,
      trigger: String.raw`סדרות עם $\sin(\frac{n\pi}{2})$ או $(-1)^n$, או סנכרון אינדקסים של $a_n + b_n$ כש-$a_n$ מתכנסת.`
    },
    {
      id: 'm1-29',
      topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
      title: 'גבול חלקי ואפיון הסביבות',
      items: [
        {
          label: 'הגדרת גבול חלקי',
          text: String.raw`$L$ (במובן הרחב: $L \in \mathbb{R} \cup \{\pm\infty\}$) הוא גבול חלקי של $(a_n)$ אם קיימת תת-סדרה $(a_{n_k})$ המתכנסת ל-$L$.`,
          keywords: ['הגדרה', 'קיימת תת סדרה', 'a_{n_k}->l']
        },
        {
          label: String.raw`אפיון הסביבות ($L \in \mathbb{R}$)`,
          text: String.raw`$L \in \mathbb{R}$ הוא גבול חלקי $\iff$ לכל $\varepsilon > 0$ יש אינסוף אינדקסים $n \in \mathbb{N}$ עבורם $a_n \in (L-\varepsilon, L+\varepsilon)$.`,
          note: String.raw`ובמובן הרחב: $\infty$ גבול חלקי אמ״ם לכל $M$ יש אינסוף $n$-ים עם $a_n > M$ (וכנ״ל $-\infty$ עם $a_n < M$).`,
          keywords: ['אפיון סביבות', 'סביבות', 'אינסוף אינדקסים', 'l-eps']
        }
      ],
      trap: String.raw`מדובר באינסוף אינדקסים $n$, לא בהכרח אינסוף ערכים שונים (לסדרה קבועה $1,1,1,\dots$ יש ערך אחד אך אינסוף $n$-ים).`,
      trigger: String.raw`הוכחה ש-$L$ הוא גבול חלקי בלי לבנות נוסחה לתת-סדרה (למשל ברציונלים).`
    },
    {
      id: 'm1-30',
      topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
      title: 'משפט הפירוק למספר סופי של תתי-סדרות מתכנסות',
      items: [
        {
          label: 'ניסוח המשפט',
          text: String.raw`אם $(a_n)$ מתפרקת למספר <strong>סופי</strong> ($m$) של תתי-סדרות מתכנסות המכסות את כל איברי הסדרה (למעט אולי מספר סופי), וגבולותיהן $L_1, \dots, L_m$, אז קבוצת כל הגבולות החלקיים היא בדיוק:`,
          eq: String.raw`\mathcal{L} = \{L_1, L_2, \dots, L_m\}`,
          keywords: ['פירוק', 'מספר סופי', 'מכסה', 'קבוצת הגבולות החלקיים']
        }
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
        {
          dual: true,
          right: {
            label: 'לא חסומה מלעיל',
            text: String.raw`אם $(a_n)$ <span class="dual-diff">אינה חסומה מלעיל</span>, קיימת לה תת-סדרה השואפת ל-<span class="dual-diff">$\infty$</span> ($a_{n_k} \to \infty$).`,
            keywords: ['לא חסומה מלעיל', 'מלעיל', '+inf', 'אינסוף']
          },
          left: {
            label: 'לא חסומה מלרע',
            text: String.raw`אם $(a_n)$ <span class="dual-diff">אינה חסומה מלרע</span>, קיימת לה תת-סדרה השואפת ל-<span class="dual-diff">$-\infty$</span> ($a_{n_k} \to -\infty$).`,
            keywords: ['לא חסומה מלרע', 'מלרע', '-inf', 'מינוס אינסוף']
          }
        }
      ],
      trap: String.raw`רק קיימת תת-סדרה כזו — הסדרה עצמה לא חייבת לשאוף ל-$\pm\infty$.`,
      trigger: String.raw`טענות על סדרה לא חסומה כמו "ל-$\frac{1}{1+a_n^2}$ יש תת-סדרה השואפת ל-0".`
    },
    {
      id: 'm1-32',
      topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
      title: 'משפט בולצאנו-ויירשטראס (BW) ומסקנותיו',
      items: [
        {
          label: 'משפט BW',
          text: 'לכל סדרה חסומה יש תת-סדרה מתכנסת (לגבול סופי).',
          keywords: ['בולצאנו', 'bw', 'חסומה+תת סדרה', 'תת סדרה מתכנסת']
        },
        {
          label: 'מסקנה 1 (גבול חלקי סופי)',
          text: String.raw`לכל סדרה חסומה יש לפחות גבול חלקי סופי אחד ($\mathcal{L} \neq \emptyset$).`,
          keywords: ['גבול חלקי סופי', 'לא ריקה', 'מסקנה 1']
        },
        {
          label: 'מסקנה 2 (במובן הרחב)',
          text: 'לכל סדרה (גם לא חסומה) יש תת-סדרה המתכנסת במובן הרחב.',
          keywords: ['מובן רחב', 'לא חסומה', 'מסקנה 2']
        }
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
        {
          label: 'סדרה חסומה (גבול סופי)',
          text: String.raw`סדרה חסומה מתכנסת לגבול סופי $\iff$ יש לה גבול חלקי סופי יחיד.`,
          keywords: ['חסומה', 'גבול חלקי סופי יחיד', 'סופי']
        },
        {
          label: 'סדרה כלשהי (במובן הרחב)',
          text: String.raw`כל סדרה מתכנסת במובן הרחב $\iff$ יש לה גבול חלקי יחיד במובן הרחב.`,
          keywords: ['מובן רחב', 'כל סדרה', 'גבול חלקי יחיד']
        }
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
        {
          dual: true,
          right: {
            label: String.raw`סדרה חסומה — $\limsup$`,
            text: String.raw`הגבול החלקי <span class="dual-diff">הגדול ביותר</span>: <span class="dual-diff">$\limsup_{n\to\infty} a_n = \sup \mathcal{L}$</span> (והוא עצמו גבול חלקי).`,
            keywords: ['limsup', 'גבול עליון', 'sup l', 'גדול ביותר']
          },
          left: {
            label: String.raw`סדרה חסומה — $\liminf$`,
            text: String.raw`הגבול החלקי <span class="dual-diff">הקטן ביותר</span>: <span class="dual-diff">$\liminf_{n\to\infty} a_n = \inf \mathcal{L}$</span> (והוא עצמו גבול חלקי).`,
            keywords: ['liminf', 'גבול תחתון', 'inf l', 'קטן ביותר']
          }
        },
        {
          dual: true,
          right: {
            label: 'לא חסומה מלעיל',
            text: String.raw`<span class="dual-diff">$\limsup_{n\to\infty} a_n = \infty$</span>.`,
            note: String.raw`ואם $a_n \to \infty$ אז גם $\liminf a_n = \infty$ (אחרת הגבול החלקי הקטן ביותר).`,
            keywords: ['לא חסומה מלעיל', 'limsup=inf', 'מלעיל']
          },
          left: {
            label: 'לא חסומה מלרע',
            text: String.raw`<span class="dual-diff">$\liminf_{n\to\infty} a_n = -\infty$</span>.`,
            note: String.raw`ואם $a_n \to -\infty$ אז גם $\limsup a_n = -\infty$ (אחרת הגבול החלקי הגדול ביותר).`,
            keywords: ['לא חסומה מלרע', 'liminf=-inf', 'מלרע']
          }
        }
      ],
      openReq: String.raw`קיימים תמיד לכל סדרה במובן הרחב (בלי להניח התכנסות), ותמיד $\liminf a_n \le \limsup a_n$.`,
      trigger: String.raw`סדרות שלא ידוע מראש אם הן מתכנסות.`
    },
    {
      id: 'm1-35',
      topic: 'limsup/liminf ותנאי קושי',
      title: String.raw`משפט השקילות ותכונות של $\limsup / \liminf$`,
      items: [
        {
          label: 'שקילות התכנסות במובן הרחב',
          text: String.raw`עבור $L \in \mathbb{R} \cup \{\pm\infty\}$: $\lim_{n\to\infty} a_n = L \iff \limsup a_n = \liminf a_n = L$.`,
          keywords: ['שקילות', 'limsup=liminf', 'שווים']
        },
        {
          label: 'שמירת חסמים',
          text: String.raw`אם $m \le a_n \le M$ (החל ממקום מסוים), אז $m \le \liminf a_n \le \limsup a_n \le M$.`,
          keywords: ['שמירת חסמים', 'חסמים', 'm<=liminf']
        },
        {
          dual: true,
          right: {
            label: String.raw`מינוס — $\limsup(-a_n)$`,
            eq: String.raw`\limsup(-a_n) = -\liminf a_n`,
            keywords: ['מינוס', 'limsup(-a_n)']
          },
          left: {
            label: String.raw`מינוס — $\liminf(-a_n)$`,
            eq: String.raw`\liminf(-a_n) = -\limsup a_n`,
            keywords: ['liminf(-a_n)']
          }
        },
        {
          label: 'חיבור (לסדרות חסומות)',
          eq: String.raw`\liminf a_n + \liminf b_n \le \liminf(a_n+b_n) \le \limsup(a_n+b_n) \le \limsup a_n + \limsup b_n`,
          keywords: ['חיבור', 'סכום', 'limsup(a_n+b_n)']
        }
      ],
      trap: String.raw`אין שוויון בחיבור או בכפל (דוגמה: $(-1)^n$ ו-$-(-1)^n$). בנוסף, $\limsup a_n < \limsup b_n$ לא גורר $a_n < b_n$ החל ממקום מסוים.`,
      trigger: String.raw`שאלות אמריקאיות על $\limsup/\liminf$, וכן $\limsup \lvert a_n - b_n \rvert = 0 \implies a_n - b_n \to 0$.`
    },
    {
      id: 'm1-36',
      topic: 'limsup/liminf ותנאי קושי',
      title: 'תנאי קושי, משפט קושי והאזהרה הקריטית',
      items: [
        {
          label: 'תנאי קושי',
          text: String.raw`לכל $\varepsilon > 0$ קיים $N \in \mathbb{N}$ כך שלכל $m, n > N$ מתקיים $\lvert a_m - a_n \rvert < \varepsilon$.`,
          keywords: ['תנאי קושי', '|a_m-a_n|<eps', 'm,n>n', 'לכל אפסילון', 'מרחק', 'קרובים']
        },
        {
          label: 'משפט קושי',
          text: String.raw`סדרה ממשית מתכנסת לגבול סופי $\iff$ היא מקיימת את תנאי קושי.`,
          keywords: ['משפט קושי', 'מתכנסת אמם קושי', 'שקילות']
        },
        {
          label: 'האזהרה הקריטית',
          text: String.raw`התנאי $a_{n+1} - a_n \to 0$ (ואפילו $a_{n+p} - a_n \to 0$ לכל $p$ קבוע) <strong>אינו מספיק</strong> להתכנסות!`,
          note: String.raw`דוגמאות נגדיות: $\sqrt{n}$, הסדרה ההרמונית $s_n = \sum_{k=1}^n \frac{1}{k}$, והסדרה המקפצת.`,
          keywords: ['אזהרה', 'a_{n+1}-a_n->0', 'לא מספיק', 'הרמונית', 'שורש n']
        }
      ],
      openReq: String.raw`חובה לציין שלכל $m, n > N$ (אחיד לשני האינדקסים). להפרכת קושי: הראה למשל $\lvert s_{2n} - s_n \rvert \ge \frac{1}{2}$.`,
      trap: String.raw`לפני שמפעילים קושי, ודא שהמרחק קטן מ-$\varepsilon$ לכל זוג $m, n > N$ (ולא רק לאיברים סמוכים $n$ ו-$n+1$).`,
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
          when: 'מצוין לסדרות רקורסיביות ולסכומים חלקיים אי-שליליים.',
          keywords: ['מונוטונ', 'עולה+חסומ', 'יורדת+חסומ', 'monoton']
        },
        {
          name: 'משפט קושי',
          formula: String.raw`לכל $\varepsilon > 0$ קיים $N$ שלכל $m,n > N$: $\lvert a_m - a_n \rvert < \varepsilon$`,
          when: String.raw`כשרואים חסם על הפרש $\lvert a_m - a_n \rvert$ או סכום טלסקופי עם סדרה הנדסית (כולל איברים מתחלפי סימן).`,
          keywords: ['קושי', 'cauchy', '|a_m-a_n|', 'תנאי קושי']
        },
        {
          name: 'חסומה + גבול חלקי יחיד',
          formula: String.raw`$(a_n)$ חסומה וכל תת-סדרה מתכנסת שואפת לאותו $L$`,
          when: 'כשקל להראות התכנסות של תתי-סדרות או לפסול גבולות חלקיים אחרים.',
          keywords: ['גבול חלקי יחיד', 'חלקי יחיד', 'בולצאנו', 'bw', 'תת סדרה+יחיד']
        },
        {
          name: String.raw`שוויון $\limsup = \liminf \in \mathbb{R}$`,
          formula: String.raw`$\liminf a_n = \limsup a_n \in \mathbb{R}$`,
          when: String.raw`כשיש אי-שוויונות שמכריחים $\limsup a_n \le \liminf a_n$.`,
          keywords: ['limsup', 'liminf', 'גבול עליון', 'גבול תחתון', 'עליון+תחתון', 'לים סופ', 'לים אינף']
        },
        {
          name: 'הלמה של קנטור (ניסוח הסדרות)',
          formula: String.raw`אם $a_n\le b_n$, $(a_n)$ עולה ו-$(b_n)$ יורדת, שתיהן מתכנסות ו-$\lim a_n\le\lim b_n$. אם גם $b_n-a_n\to0$, הגבולות שווים.`,
          when: String.raw`למשל $a_n=0$ ו-$b_n=1$ מקיימות את תנאי הסדר והמונוטוניות וגבולותיהן שונים.`,
          keywords: ['קנטור', 'cantor', 'קטעים', 'סדרות מצומדות', 'מצומדות']
        }
      ],
      pitfall: String.raw`אסור להניח שהסדרה מתכנסת לגבול $L$ ולהציב בנוסחת נסיגה כדי להוכיח שהיא מתכנסת!`
    },
    {
      id: 'm2-2',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      goalTitle: String.raw`להוכיח ש-$\lim_{n\to\infty} a_n = 0$ (בלי לעבוד עם $\varepsilon$ ו-$N$)`,
      goalHint: 'נסה לשלוף את כל 6 הכלים הישירים להוכחת שאיפה לאפס.',
      tools: [
        {
          name: 'כלל הסנדוויץ׳',
          formula: String.raw`$0 \le \lvert a_n \rvert \le c_n \to 0$`,
          when: 'הכלי הכי גמיש — במיוחד לסכומים וביטויים מסובכים.',
          keywords: ['סנדוויץ', 'סנדויץ', 'סנדביץ', 'squeeze', 'sandwich', 'כריכים']
        },
        {
          name: 'שקילות הערך המוחלט באפס',
          formula: String.raw`$\lvert a_n \rvert \to 0 \iff a_n \to 0$`,
          when: String.raw`כשיש סימנים מתחלפים או אחרי הוצאת שורש מ-$a_n^2 \to 0$.`,
          keywords: ['ערך מוחלט', '|a_n|->0', 'שקילות ערך מוחלט']
        },
        {
          name: 'אפס כפול חסומה',
          formula: String.raw`$b_n \to 0$ ו-$c_n$ חסומה $\implies b_n c_n \to 0$`,
          when: String.raw`כשמופיעים $\sin(n)$, $\cos(n)$ או $(-1)^n$ כפול ביטוי ששואף ל-0.`,
          keywords: ['אפס כפול חסומה', 'חסומה כפול אפס', '0 כפול חסומה', 'חסומה+אפס']
        },
        {
          name: String.raw`מבחן השורש או מבחן המנה ($q < 1$)`,
          formula: String.raw`$\sqrt[n]{a_n} \to q < 1$ ($a_n \ge 0$) או $\frac{a_{n+1}}{a_n} \to q < 1$ ($a_n > 0$)`,
          when: String.raw`כשיש חזקות $n$-יות, עצרת $n!$, או $n^n$.`,
          keywords: ['מבחן השורש', 'מבחן המנה', 'שורש', 'מנה', 'q<1']
        },
        {
          name: 'הופכי של גבול אינסופי',
          formula: String.raw`$b_n \to \pm\infty \implies \frac{1}{b_n} \to 0$`,
          when: 'כשקל להראות שהמכנה שואף לאינסוף (למשל ע"י פיצה).',
          keywords: ['הופכי', '1/inf', 'מכנה+אינסוף', '1/b_n']
        },
        {
          name: String.raw`סדרה הנדסית ($\lvert q \rvert < 1$)`,
          formula: String.raw`$\lvert q \rvert < 1 \implies aq^n \to 0$`,
          when: 'בסיס לחסימות ולהשוואות מהירות.',
          keywords: ['הנדסית', '|q|<1', 'q^n', 'גאומטרית']
        }
      ],
      pitfall: String.raw`ב-$a_n^2 \to 0 \implies a_n \to 0$, אל תכתוב רק "חשבון גבולות" — נמק דרך $\lvert a_n \rvert \to 0 \iff a_n \to 0$ (או ישירות עם $\varepsilon' = \varepsilon^2$).`
    },
    {
      id: 'm2-3',
      topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
      goalTitle: String.raw`לשלול גבול סופי או גבול במובן הרחב`,
      goalHint: String.raw`שלוף חמישה כלים וציין איזה גבול כל אחד שולל.`,
      tools: [
        {
          name: 'שתי תתי-סדרות לגבולות שונים',
          formula: String.raw`$a_{n_k} \to L_1 \neq L_2 \leftarrow a_{m_k}$ (במובן הרחב)`,
          when: String.raw`הכלי המרכזי בסדרות עם $\sin(\frac{n\pi}{2})$, $(-1)^n$, או פיצול לזוגי/אי-זוגי.`,
          keywords: ['שתי תתי סדרות', 'תתי סדרות', 'תת סדרות', 'גבולות שונים', 'תס+שונים']
        },
        {
          name: 'שלילת תנאי קושי (להתבדרות מגבול סופי)',
          formula: String.raw`קיים $\varepsilon > 0$ כך שלכל $N$ קיימים $m,n > N$ עם $\lvert a_m - a_n \rvert \ge \varepsilon$`,
          when: String.raw`שלילת תנאי קושי שוללת גבול סופי. למשל $a_n=n$ אינה מקיימת את תנאי קושי ושואפת ל-$+\infty$.`,
          keywords: ['קושי', 'שלילת קושי', 'cauchy']
        },
        {
          name: String.raw`לא חסומה + אינה שואפת ל-$\pm\infty$`,
          formula: String.raw`למשל תת-סדרה ל-$\infty$ ותת-סדרה חסומה או ל-$-\infty$`,
          when: String.raw`מראה שאין התכנסות סופית (כי לא חסומה) ואין שאיפה ל-$\pm\infty$.`,
          keywords: ['לא חסומה', 'אי חסימות', 'לא חסומה+אינסוף']
        },
        {
          name: 'רדוקציה באריתמטיקה לסדרה מתבדרת מוכרת',
          formula: String.raw`מניחים בשלילה ש-$a_n$ מתכנסת ומבודדים את $(-1)^n$`,
          when: String.raw`הבידוד משתמש בדרך כלל באריתמטיקה של גבולות סופיים, ולכן שולל גבול סופי. כדי לשלול גבול במובן הרחב יש לשלול גם את שתי האפשרויות $+\infty$ ו-$-\infty$.`,
          keywords: ['רדוקציה', 'אריתמטיקה', 'שלילה+אריתמטיקה', 'בידוד']
        },
        {
          name: String.raw`$\liminf a_n < \limsup a_n$`,
          formula: 'אי-שוויון חזק בין הגבול התחתון לעליון',
          when: 'הוכחה מיידית לאי-קיום גבול במובן הרחב.',
          keywords: ['limsup', 'liminf', 'גבול עליון', 'גבול תחתון', 'עליון+תחתון']
        }
      ],
      pitfall: String.raw`אם התבקשת לשלול גבול סופי, די בשלילת תנאי קושי. אם התבקשת לשלול גבול במובן הרחב, אפשר למצוא שתי תתי-סדרות שגבולותיהן שונים במובן הרחב.`
    },
    {
      id: 'm2-4',
      topic: 'e, חזקות ומבחני מנה/שורש',
      goalTitle: String.raw`להוכיח ש-$\lim_{n\to\infty} a_n = \infty$ (או $-\infty$)`,
      goalHint: 'נסה לשלוף את כל 5 הכלים לשאיפה לאינסוף.',
      tools: [
        {
          name: 'כלל הפיצה',
          formula: String.raw`$a_n \ge b_n \to \infty$ (או $a_n \le b_n \to -\infty$)`,
          when: String.raw`הכי נקי: חוסמים מלמטה בסדרה פשוטה כמו $c \cdot n$.`,
          keywords: ['פיצה', 'pizza', 'השוואה לאינסוף', 'חוסמים מלמטה']
        },
        {
          name: 'מונוטונית ולא חסומה',
          formula: String.raw`עולה ולא חסומה מלעיל $\implies \infty$ (יורדת ולא חסומה מלרע $\implies -\infty$)`,
          when: String.raw`קלאסי בסדרות רקורסיביות אחרי שמפריכים בשלילה גבול סופי $L$.`,
          keywords: ['מונוטונ', 'עולה+לא חסומ', 'יורדת+לא חסומ']
        },
        {
          name: String.raw`מבחן השורש או המנה ($q > 1$)`,
          formula: String.raw`$q > 1$ (כולל $q = \infty$) עם $a_n \ge 0$ / $a_n > 0$`,
          when: String.raw`מכריע מיד מרוצים בין $n!$, $a^n$, $n^k$.`,
          keywords: ['שורש', 'מנה', 'q>1']
        },
        {
          name: 'הופכי של סדרה השואפת ל-0 בעלת סימן קבוע',
          formula: String.raw`$b_n \to 0$ ו-$b_n > 0$ החל ממקום מסוים $\implies \frac{1}{b_n} \to \infty$`,
          when: String.raw`כשיש ביטוי חיובי במכנה ששואף ל-0 (כמו $\frac{\lvert \sin n \rvert}{n} \to 0$).`,
          keywords: ['הופכי', '1/0', 'מכנה+אפס', '1/b_n']
        },
        {
          name: 'אריתמטיקה של אינסוף וחזקות במובן הרחב',
          formula: String.raw`למשל $\infty + L = \infty$, $a > 1$ בחזקת $\infty$`,
          when: String.raw`לבדוק שאין צורת אי-ודאות ($\infty - \infty$, $0 \cdot \infty$, $1^\infty$).`,
          keywords: ['אריתמטיקה', 'חזקות', 'חשבון גבולות']
        }
      ],
      pitfall: String.raw`בהופכי של $0$, שכחת הצדקת הסימן ($b_n > 0$ החל ממקום מסוים) מורידה נקודות בחלק הפתוח!`
    },
    {
      id: 'm2-5',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      goalTitle: String.raw`להוכיח שמתקיים חסם החל ממקום מסוים (כמו $a_n > 0$ או $a_n < K$ לכל $n \ge N$)`,
      goalHint: 'נסה לשלוף את כל 4 הכלים שמעבירים מידע מהגבול אל אברי הסדרה החל ממקום מסוים.',
      tools: [
        {
          name: String.raw`תכונות סדר של גבולות ($L \neq 0$)`,
          formula: String.raw`אם $a_n \to L > 0$, אז $a_n > 0$ החל ממקום מסוים`,
          when: 'הדרך המהירה להצדיק חלוקה או הוצאת שורש/חזקה.',
          keywords: ['שמירת סימן', 'סימן הגבול', 'l>0', 'l!=0', 'תכונות סדר+סימן']
        },
        {
          name: String.raw`תכונות סדר עם קבוע $K$`,
          formula: String.raw`אם $a_n \to L < K$, אז $a_n < K$ החל ממקום מסוים`,
          when: 'מעבר מאי-שוויון חזק על הגבול לאי-שוויון על איברי הסדרה החל ממקום מסוים.',
          keywords: ['קבוע k', 'l<k', 'l>k', 'קבוע', 'תכונות סדר+קבוע']
        },
        {
          name: String.raw`הגדרת הגבול עם $\varepsilon_0$ נוח ("סיבוב חימום")`,
          formula: String.raw`למשל $a_n \to 2$ עם $\varepsilon_0 = 1 \implies 1 < a_n < 3$ החל ממקום מסוים`,
          when: 'חובה בהוכחות "לפי הגדרת הגבול" כשצריך לחסום מכנה או גורם עזר.',
          keywords: ['הגדרת גבול', 'אפסילון', 'סיבוב חימום', 'בחירת אפסילון', 'eps']
        },
        {
          name: String.raw`מעבר מגבול $a < b$ לאי-שוויון החל ממקום מסוים`,
          formula: String.raw`אם $a_n \to a$, $b_n \to b$ ו-$a < b$, אז $a_n < b_n$ החל ממקום מסוים`,
          when: 'השוואה בין שתי סדרות מתכנסות.',
          keywords: ['a<b', 'שתי סדרות', 'השוואה בין שתי סדרות', 'a_n<b_n']
        }
      ],
      pitfall: String.raw`מהנתון $a_n\to K$ לבדו אי אפשר לקבוע שהאיברים נמצאים החל ממקום מסוים מצד אחד של $K$. למשל $a_n=K+\frac{(-1)^n}{n}$ מתכנסת ל-$K$ ויש בה אינסוף איברים מכל צד.`
    },
    {
      id: 'm2-6',
      topic: 'e, חזקות ומבחני מנה/שורש',
      goalTitle: String.raw`לחשב גבול עם חזקה מהצורה $a_n^{b_n}$ (במיוחד צורת $1^\infty$)`,
      goalHint: 'נסה לשלוף את כל 4 הכלים לטיפול בחזקות.',
      tools: [
        {
          name: String.raw`הכללת המספר $e$`,
          formula: String.raw`$\lim \left(1 + \frac{1}{c_n}\right)^{c_n} = e$ כש-$c_n \to \pm\infty$`,
          when: String.raw`לצורת $1^\infty$: משכתבים $a_n = 1 + \frac{1}{c_n}$, מוודאים $c_n \to \pm\infty$, ומעלים בחזקת $\frac{b_n}{c_n}$.`,
          keywords: ['אוילר', 'הכללת e', 'מספר e', '1^inf', '1+1/c_n', 'e']
        },
        {
          name: 'אריתמטיקת חזקות (סופי או מורחב)',
          formula: String.raw`$a > 0$ או מקרי $\pm\infty$ שאין בהם אי-ודאות`,
          when: String.raw`כשהגבול אינו $1^\infty$, $0^0$ או $\infty^0$ — חוסך המון עבודה!`,
          keywords: ['אריתמטיקת חזקות', 'אריתמטיקה', 'חשבון גבולות', 'חזקות']
        },
        {
          name: String.raw`כלל הסנדוויץ׳ + $\sqrt[n]{n} \to 1$ ו-$\sqrt[n]{a} \to 1$`,
          formula: String.raw`לצורת $\infty^0$ כמו $\sqrt[n]{6n^2-5n+8}$ או $\sqrt[n]{3^n+4^n}$`,
          when: 'מוציאים את הגורם הדומיננטי החוצה מהשורש ה-$n$-י.',
          keywords: ['סנדוויץ', 'סנדויץ', 'שורש n', 'rootn(n)', 'גורם דומיננטי']
        },
        {
          name: 'מבחן השורש',
          formula: String.raw`כשיש חזקה $n$-ית (או $n^2$) ורוצים לבדוק שאיפה ל-0 או $\infty$`,
          when: 'השורש ה-$n$-י מבטל את המעריך $n$.',
          keywords: ['מבחן השורש', 'שורש']
        }
      ],
      pitfall: String.raw`לעולם אל תסיק ש-$1^\infty = 1$! ובשימוש בהכללת $e$, חובה לנמק במפורש שהביטוי במכנה שואף ל-$\pm\infty$.`
    },
    {
      id: 'm2-7',
      topic: 'גבולות, הגדרה ואריתמטיקה',
      goalTitle: String.raw`לחקור גבול של סכום עם $n$ מחוברים (כמו $\sum_{k=1}^n a_k$ או $\sum_{k=1}^n c_{n,k}$)`,
      goalHint: 'נסה לשלוף את כל 3 הכלים לסכומים שמספר מחובריהם שואף לאינסוף.',
      tools: [
        {
          name: 'כלל הסנדוויץ׳ (מחובר קטן ביותר וגדול ביותר)',
          formula: String.raw`$n \cdot \min_k c_{n,k} \le \sum_{k=1}^n c_{n,k} \le n \cdot \max_k c_{n,k}$`,
          when: String.raw`ב-$S_n=\sum_{k=1}^n c_{n,k}$ חפש חסמים שתלויים רק ב-$n$ ותקפים לכל $1\le k\le n$, וסכום אותם.`,
          keywords: ['סנדוויץ', 'סנדויץ', 'מחובר קטן', 'מחובר גדול', 'מינימום+מקסימום']
        },
        {
          name: 'מונוטוניות + חסימות (לסכום של איברים אי-שליליים)',
          formula: String.raw`אם $S_n=\sum_{k=1}^n a_k$ ו-$a_k\ge0$, אז $S_{n+1}-S_n=a_{n+1}\ge0$ — הסדרה עולה, ולכן מספיק לחסום מלעיל להתכנסות.`,
          when: String.raw`כשרוצים להוכיח שסכום מהצורה $a_1 + a_2 + \dots + a_n$ מתכנס (בלי לחשב את הגבול) — למשל ע״י חסימה בסכום טלסקופי או הנדסי.`,
          keywords: ['מונוטונ', 'עולה+חסומ', 'חסם מלעיל', 'סכום']
        },
        {
          name: 'זיהוי סכום טלסקופי או הנדסי',
          formula: String.raw`פירוק לשברים חלקיים $\frac{1}{k(k+1)} = \frac{1}{k} - \frac{1}{k+1}$`,
          when: 'הופך את הסכום לנוסחה סגורה ואז אריתמטיקה רגילה.',
          keywords: ['טלסקופי', 'הנדסי', 'טור הנדסי', 'שברים חלקיים', 'נוסחה סגורה']
        }
      ],
      pitfall: String.raw`כאשר המחוברים $c_{n,k}$ תלויים ב-$n$, מעבר ל-$n+1$ עשוי לשנות גם את המחוברים הקיימים. בשני סוגי הסכומים מספר המחוברים גדל, ולכן כלל הגבול של סכום עם מספר קבוע של מחוברים אינו חל.`
    },
    {
      id: 'm2-8',
      topic: 'מונוטוניות, רקורסיה וקנטור',
      goalTitle: String.raw`לחקור התכנסות או התבדרות של סדרה המוגדרת בכלל נסיגה ($a_{n+1}$ במונחי $a_n$)`,
      goalHint: 'נסה לשלוף את 4 השלבים והכלים הקבועים לסדרות רקורסיביות.',
      tools: [
        {
          name: 'מציאת הערכים המועמדים לגבול (חישוב טיוטה)',
          formula: String.raw`הצבת $L$ במקום $a_{n+1}$ ו-$a_n$ בכלל הנסיגה ופתרון המשוואה עבור $L$`,
          when: String.raw`חושף בטיוטה מהם החסמים האפשריים להוכחה באינדוקציה, ואילו ערכי סף של $a_1$ מפרידים בין התכנסות להתבדרות (חלוקה למקרים).`,
          keywords: ['מועמדים', 'ערכים מועמדים', 'הצבת l', 'טיוטה', 'ניחוש', 'חלוקה למקרים']
        },
        {
          name: 'מונוטוניות + חסימות באינדוקציה (בסיס, הנחה, צעד)',
          formula: String.raw`תמיד אפשר לבדוק את סימן ההפרש $a_{n+1}-a_n$. אם הוכחת ש-$a_n>0$, אפשר להשוות את $\frac{a_{n+1}}{a_n}$ ל-$1$. הוכח חסימה מתאימה באינדוקציה.`,
          when: String.raw`הוכחת קיום גבול סופי $L \in \mathbb{R}$ לפי משפט ההתכנסות המונוטונית — רק אחריה מותר להשאיף $n \to \infty$ בנסיגה.`,
          keywords: ['מונוטונ', 'אינדוקציה', 'חסימות', 'בסיס+הנחה+צעד']
        },
        {
          name: 'הוכחת התבדרות בשלילה + תכונת סדר',
          formula: String.raw`מניחים בשלילה $a_n \to L \in \mathbb{R}$, מוצאים מועמדים ל-$L$, וסותרים דרך $L \ge a_1$ (או $L \le a_1$, ולעיתים דרך $a_2$)`,
          when: String.raw`כשהסדרה מונוטונית ואין לה גבול סופי: אם היא עולה והמועמדים קטנים מ-$a_1$ (או לא קיימים), נובע $a_n \to \infty$ (ובהתאמה $-\infty$ ליורדת).`,
          keywords: ['שלילה', 'התבדרות', 'סתירה', 'תכונת סדר']
        },
        {
          name: 'הערת תנאי ("אם... אז...") למציאת הגבול',
          formula: String.raw`"אם $a_n \to L \in \mathbb{R}$, אז גם $a_{n+1} \to L$ ולכן $L$ מקיים את משוואת הנסיגה"`,
          when: String.raw`ניסוח תקין לוגית שמאפשר למצוא את $L$ (בלי להניח מראש שהגבול קיים) ולהציג מועמדים מראש.`,
          keywords: ['הערת תנאי', 'אם אז', 'טענת תנאי', 'תנאי', 'a_{n+1}']
        }
      ],
      pitfall: String.raw`תמיד בדוק את האיבר השני $a_2$! לפעמים $a_1$ נמצא בתחום אחד (כמו $b < 1$), אבל $a_2$ כבר "קופץ" מעל החסם ומייצר סתירה זהה.`
    },
    {
      id: 'm2-9',
      topic: 'חסמים ו-sup/inf',
      goalTitle: String.raw`למצוא ולהוכיח במדויק $\sup A$ או $\inf A$ של קבוצה (והאם מתקבל)`,
      goalHint: 'נסה לשלוף את כל 4 הכלים להוכחות סופרימום ואינפימום.',
      tools: [
        {
          name: 'מציאת מקסימום / מינימום',
          formula: String.raw`$M \in A$ ו-$M$ חסם מלעיל $\implies \sup A = \max A = M$`,
          when: 'הכי קצר! תמיד לבדוק קודם אם הערך החשוד נמצא בקבוצה.',
          keywords: ['מקסימום', 'מינימום', 'max', 'min', 'שייך לקבוצה']
        },
        {
          name: String.raw`אפיון $\varepsilon$ של $\sup$ ו-$\inf$`,
          formula: String.raw`(א) חסם מלעיל/מלרע; (ב) לכל $\varepsilon > 0$ קיים $a \in A$ במרחק $< \varepsilon$`,
          when: 'הדרך הנקייה ביותר כשהסופרימום/אינפימום לא מתקבל (חוסך שלילה).',
          keywords: ['אפיון אפסילון', 'אפסילון', 'eps', 'm-eps', 'm+eps']
        },
        {
          name: String.raw`תכונת ארכימדס וצפיפות $\mathbb{Q}$`,
          formula: String.raw`לבחירת $n \in \mathbb{N}$ כך ש-$\frac{1}{n} < \varepsilon$ או נקודה בתוך קטע`,
          when: String.raw`המנוע מאחורי שלב ב׳ של אפיון $\varepsilon$.`,
          keywords: ['ארכימדס', 'צפיפות', 'archimedes', '1/n<eps']
        },
        {
          name: 'אי-שוויון חזק להוכחת אי-קבלה',
          formula: String.raw`$a < M$ לכל $a \in A \implies M \notin A$`,
          when: String.raw`סוגר בשורה אחת שהסופרימום אינו מתקבל (כנ״ל $a > m$ לאינפימום).`,
          keywords: ['אי שוויון חזק', 'אי קבלה', 'לא מתקבל', 'חזק', 'a<m']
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
          when: 'מבטיח שאין אף גבול חלקי שפספסנו!',
          keywords: ['פירוק', 'זוגי', 'מודולו', 'תתי סדרות', 'מספר סופי']
        },
        {
          name: String.raw`הגדרת $\limsup / \liminf$ כמקסימום ומינימום של $\mathcal{L}$`,
          formula: String.raw`מציאת $\mathcal{L}$ ואז לקיחת הגדול והקטן ביותר`,
          when: 'שיטת 2 השלבים הסטנדרטית.',
          keywords: ['הגדרה', 'מקסימום+מינימום', 'גדול+קטן', 'sup l', 'inf l']
        },
        {
          name: 'בולצאנו-ויירשטראס + תת-סדרה ללא חסומה',
          formula: String.raw`חסומה $\implies \mathcal{L} \neq \emptyset$; לא חסומה מלעיל $\implies \limsup = \infty$`,
          when: String.raw`קובע מיד קצוות $\pm\infty$ בסדרות לא חסומות.`,
          keywords: ['בולצאנו', 'bw', 'לא חסומה']
        },
        {
          name: 'אפיון הסביבות לגבול חלקי',
          formula: String.raw`אינסוף $n$-ים בכל סביבת $\varepsilon$ של $L$`,
          when: String.raw`שימושי כשממלאים קטע שלם (כמו סדרת כל הרציונלים ב-$(0,1)$).`,
          keywords: ['סביבות', 'אפיון סביבות', 'אינסוף אינדקסים']
        }
      ],
      pitfall: String.raw`הראה שכל ערך שהצעת הוא גבול חלקי, ושלכל ערך אחר אין תת-סדרה ששואפת אליו. כשיש מספר סופי של גבולות חלקיים, דרך מקובלת היא לפרק למספר סופי של תתי-סדרות מתכנסות במובן הרחב שמכסות את כל האינדקסים החל ממקום מסוים.`
    },
    {
      id: 'm2-11',
      topic: 'חסמים ו-sup/inf',
      goalTitle: 'לחסום ביטוי אלגברי מסובך (חזקות, מכפלות, סכומים) כהכנה לסנדוויץ׳ או מונוטוניות',
      goalHint: 'נסה לשלוף את כל 4 אי-השוויונות וטריקי החסימה של הקורס.',
      tools: [
        {
          name: 'אי-שוויון ברנולי',
          formula: String.raw`$(1+x)^n \ge 1+nx$ לכל $x > -1$`,
          when: String.raw`מוריד מעריך $n$ החוצה — מעולה לחסם תחתון בביטויים כמו $(1 - \frac{1}{n^2+1})^n$.`,
          keywords: ['ברנולי', 'bernoulli', '(1+x)^n']
        },
        {
          name: 'אי-שוויון הממוצעים (AM-GM)',
          formula: String.raw`$\frac{x_1+\dots+x_n}{n} \ge \sqrt[n]{x_1 \cdots x_n}$ ($x_i \ge 0$)`,
          when: 'מחבר בין סכום למכפלה/שורש — שימושי גם להוכחת מונוטוניות.',
          keywords: ['ממוצעים', 'am-gm', 'amgm', 'חשבוני', 'הנדסי']
        },
        {
          name: String.raw`החסם של סדרת $e$`,
          formula: String.raw`$2 \le \left(1+\frac{1}{n}\right)^n \le 3$ לכל $n \in \mathbb{N}$`,
          when: String.raw`טריק מחץ להחלפת $\left(1+\frac{1}{k}\right)^k$ ב-$2$ במכנה (ליצירת טור הנדסי).`,
          keywords: ['חסם של e', 'סדרת e', '2<=', 'אוילר', '(1+1/n)^n', 'בין 2 ל-3']
        },
        {
          name: 'אי-שוויון המשולש וההפוך',
          formula: String.raw`$\lvert x \pm y \rvert \le \lvert x \rvert + \lvert y \rvert$ ו-$\lvert x - y \rvert \ge \lvert x \rvert - \lvert y \rvert$`,
          when: 'להגדיל מונה ולהקטין מכנה בשברים עם ערך מוחלט.',
          keywords: ['משולש', 'משולש הפוך', 'ערך מוחלט', 'triangle']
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
          when: String.raw`כשידוע ש-$a_n$ מתכנסת ו-$a_n \pm b_n$ מתכנסת.`,
          keywords: ['בידוד', 'אריתמטיקה', 'b_n=(a_n+b_n)-a_n']
        },
        {
          name: 'תת-סדרה משותפת כשאחת מתכנסת',
          formula: String.raw`אם $a_n \to L_1$ ול-$b_n$ יש תת-סדרה $b_{n_k} \to L_2$, אז $a_{n_k} + b_{n_k} \to L_1 + L_2$`,
          when: String.raw`אם $a_n$ לא מתכנסת, אי אפשר לסנכרן אינדקסים של תתי-סדרות שונות!`,
          keywords: ['תת סדרה משותפת', 'סנכרון', 'תת סדרה', 'אינדקסים']
        },
        {
          name: String.raw`תכונות חיבור/מינוס של $\limsup$ ו-$\liminf$`,
          formula: String.raw`$\limsup(a_n+b_n) \le \limsup a_n + \limsup b_n$ (לסדרות חסומות)`,
          when: String.raw`למשל $a_n=(-1)^n$ ו-$b_n=-(-1)^n$. לכל אחת גבול עליון $1$, ואילו $\limsup(a_n+b_n)=0<2$.`,
          keywords: ['limsup', 'liminf', 'תכונות חיבור', 'גבול עליון']
        },
        {
          name: String.raw`מעבר דרך $\limsup \lvert a_n - b_n \rvert = 0$`,
          formula: String.raw`$0 \le \liminf \lvert a_n-b_n \rvert \le \limsup \lvert a_n-b_n \rvert = 0 \implies a_n - b_n \to 0$`,
          when: String.raw`מראה ש-$a_n$ מתכנסת $\iff b_n$ מתכנסת (ואז לאותו גבול).`,
          keywords: ['|a_n-b_n|', 'limsup|a_n-b_n|=0', 'הפרש לאפס']
        }
      ],
      pitfall: String.raw`אם ל-$a_n$ יש תת-סדרה ל-1 ול-$b_n$ תת-סדרה ל-2, <strong>אין</strong> בהכרח ל-$a_n+b_n$ תת-סדרה ל-3 (האינדקסים לא חייבים להתלכד!).`
    }
  ];

  const MODE3_CARDS = [
    {
      id: 'm3-1',
      num: 1,
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: 'המחליפה סימן — התנודה הקלאסית',
      formulas: [
        { expr: String.raw`$a_n = (-1)^n$`, label: 'לטענות על סדרה אחת' },
        { expr: String.raw`$a_n = 0,\quad b_n = (-1)^n$`, label: 'לטענות על שתי סדרות' }
      ],
      refutations: [
        {
          claim: String.raw`התכנסות של $\lvert a_n \rvert$ גוררת התכנסות של $a_n$.`,
          example: String.raw`$a_n = (-1)^n$`,
          why: String.raw`$\lvert a_n \rvert \equiv 1 \to 1$, אבל $a_n$ מתנדנדת בין $1$ ל-$-1$ ואינה מתכנסת.`
        },
        {
          claim: String.raw`התכנסות של $a_n^2 \to 1$ או $a_n^4 \to 1$ גוררת התכנסות של $a_n$.`,
          example: String.raw`$a_n = (-1)^n$`,
          why: String.raw`$a_n^2 = a_n^4 \equiv 1 \to 1$, אבל $a_n$ מתבדרת.`
        },
        {
          claim: String.raw`אם $\lvert a_n - b_n \rvert = 1$ לכל $n$ ו-$a_n$ מתכנסת, אז גם $b_n$ מתכנסת.`,
          example: String.raw`$a_n = 0,\; b_n = (-1)^n$`,
          why: String.raw`$a_n \to 0$ ו-$\lvert 0 - (-1)^n \rvert \equiv 1$, אבל $b_n$ מתבדרת.`
        },
        {
          claim: String.raw`אם $\limsup a_n < \limsup b_n$, אז $a_n < b_n$ החל ממקום מסוים.`,
          example: String.raw`$a_n = 0,\; b_n = (-1)^n$`,
          why: String.raw`$\limsup a_n = 0 < 1 = \limsup b_n$, אבל לכל $n$ אי-זוגי מתקיים $a_n = 0 > -1 = b_n$.`
        }
      ],
      recallKeys: ['(-1)^n', '-1^n', 'מחליפה סימן', 'תנודה', 'סימן מתחלף']
    },
    {
      id: 'm3-2',
      num: 2,
      topic: 'limsup/liminf ותנאי קושי',
      title: 'הפרש פאזה — זוגי מול אי-זוגי משלים',
      formulas: [
        { expr: String.raw`$a_{2k} = 2,\quad a_{2k-1} = \frac{1}{2}$`, label: 'זוגי/אי-זוגי הופכי (חיובית)' },
        { expr: String.raw`$b_{2k} = \frac{1}{2},\quad b_{2k-1} = 2$`, label: 'בת-זוג חיובית בהפרש פאזה (למכפלה)' },
        { expr: String.raw`$a_n = (-1)^n,\quad b_n = (-1)^{n+1} + 1$`, label: 'זוג בהפרש פאזה (לחיבור ת״ס)' }
      ],
      refutations: [
        {
          claim: String.raw`לכל שתי סדרות חיוביות וחסומות, $\limsup(a_n b_n) = (\limsup a_n)(\limsup b_n)$.`,
          example: String.raw`$a_{2k}=2,\; a_{2k-1}=\frac{1}{2}$ וגם $b_{2k}=\frac{1}{2},\; b_{2k-1}=2$`,
          why: String.raw`שתיהן חיוביות וחסומות, $a_n b_n \equiv 1$ ולכן $\limsup(a_n b_n) = 1$, אבל $(\limsup a_n)(\limsup b_n) = 2 \cdot 2 = 4$.`
        },
        {
          claim: String.raw`אם $a_n > 0$ ו-$a_n a_{n+1} \to 1$, אז $a_n \to 1$.`,
          example: String.raw`$a_{2k} = 2,\; a_{2k-1} = \frac{1}{2}$`,
          why: String.raw`לכל $n$ מתקיים $a_n a_{n+1} = 2 \cdot \frac{1}{2} = 1 \to 1$, אבל $a_n$ קופצת בין $2$ ל-$\frac{1}{2}$ ומתבדרת.`
        },
        {
          claim: String.raw`אם $\frac{a_n}{1 + a_n^2}$ מתכנסת, אז $a_n$ מתכנסת.`,
          example: String.raw`$a_{2k} = 2,\; a_{2k-1} = \frac{1}{2}$`,
          why: String.raw`לזוגיים $\frac{2}{1+4} = \frac{2}{5}$ ולאי-זוגיים $\frac{1/2}{1+1/4} = \frac{2}{5}$ (סדרה קבועה!), אך $a_n$ מתבדרת.`
        },
        {
          claim: String.raw`אם ל-$a_n$ יש ת״ס המתכנסת ל-$1$ ול-$b_n$ ת״ס המתכנסת ל-$2$, אז ל-$a_n + b_n$ יש ת״ס המתכנסת ל-$3$.`,
          example: String.raw`$a_n = (-1)^n,\; b_n = (-1)^{n+1} + 1$`,
          why: String.raw`$a_{2k} = 1$ וגם $b_{2k-1} = 2$, אבל האינדקסים לא מתלכדים: לכל $n$ מתקיים $a_n + b_n \equiv 1$ (ולכן אין ת״ס ל-$3$).`
        }
      ],
      recallKeys: ['הפרש פאזה', 'פאזה', 'זוגי אי זוגי', '2,1/2', 'a_{2k}=2', '2 ו-1/2', '(-1)^{n+1}+1']
    },
    {
      id: 'm3-3',
      num: 3,
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: String.raw`מלכודת $1^\infty$ — השאפה בחלקים`,
      formulas: [
        { expr: String.raw`$a_n = 1 + \frac{1}{n}$`, label: 'סדרת אוילר — מפילה את כל 4 הטענות!' }
      ],
      refutations: [
        {
          claim: String.raw`אם $a_n \to 1$, אז $a_n^n \to 1$.`,
          example: String.raw`$a_n = 1 + \frac{1}{n}$`,
          why: String.raw`$a_n \to 1$, אבל $\left(1+\frac{1}{n}\right)^n \to e \neq 1$.`
        },
        {
          claim: String.raw`אם $a_n \to L > 0$, אז $\left(\frac{a_n}{L}\right)^n \to 1$.`,
          example: String.raw`$a_n = 1 + \frac{1}{n}$ (עם $L = 1$)`,
          why: String.raw`$\left(\frac{a_n}{1}\right)^n = \left(1+\frac{1}{n}\right)^n \to e \neq 1$.`
        },
        {
          claim: String.raw`אם $a_n^4 \to 1$, אז $a_n^{4n} \to 1$.`,
          example: String.raw`$a_n = 1 + \frac{1}{n}$ (או $a_n = \sqrt[4]{1+\frac{1}{n}}$)`,
          why: String.raw`$a_n^4 \to 1$, אבל $a_n^{4n} = \left(\left(1+\frac{1}{n}\right)^n\right)^4 \to e^4 \neq 1$.`
        },
        {
          claim: String.raw`אם $a_n > 0$ ו-$\frac{a_{n+1}}{a_n} < 1$ לכל $n$, אז $a_n \to 0$.`,
          example: String.raw`$a_n = 1 + \frac{1}{n}$`,
          why: String.raw`הסדרה חיובית ויורדת ממש ($\frac{a_{n+1}}{a_n} < 1$), אך שואפת ל-$1$ ולא ל-$0$.`
        }
      ],
      recallKeys: ['1+1/n', '1^inf', 'אוילר', 'e', 'השאפה בחלקים']
    },
    {
      id: 'm3-4',
      num: 4,
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: String.raw`דעיכה פולינומית מול שורש $n$-י`,
      formulas: [
        { expr: String.raw`$a_n = \frac{1}{n}$`, label: 'שורש $n$-י "מושך" דעיכה פולינומית ל-$1$' }
      ],
      refutations: [
        {
          claim: String.raw`אם $a_n > 0$ ו-$a_n \to 0$, אז $\sqrt[n]{a_n} \to 0$.`,
          example: String.raw`$a_n = \frac{1}{n}$`,
          why: String.raw`$a_n \to 0$, אבל $\sqrt[n]{\frac{1}{n}} = \frac{1}{\sqrt[n]{n}} \to \frac{1}{1} = 1 \neq 0$.`
        },
        {
          claim: String.raw`אם $a_n > 0$ יורדת ל-$0$, אז בהכרח $\limsup \sqrt[n]{a_n} < 1$.`,
          example: String.raw`$a_n = \frac{1}{n}$`,
          why: String.raw`הסדרה חיובית ויורדת ל-$0$, אבל $\limsup \sqrt[n]{\frac{1}{n}} = \lim \sqrt[n]{\frac{1}{n}} = 1 \not< 1$.`
        }
      ],
      recallKeys: ['1/n', 'דעיכה פולינומית', 'שורש n', 'פולינומית']
    },
    {
      id: 'm3-5',
      num: 5,
      topic: 'גבולות, הגדרה ואריתמטיקה',
      title: String.raw`ביטול אינסופי ($\infty - \infty$)`,
      formulas: [
        { expr: String.raw`$a_n = n,\quad b_n = -n$`, label: 'ביטול מדויק ל-$0$ (או לבדיקת $a_n$ לבדה)' },
        { expr: String.raw`$a_n = 2n + (-1)^n,\quad b_n = -2n$`, label: 'שתי מונוטוניות שסכומן מתבדר' }
      ],
      refutations: [
        {
          claim: String.raw`אם $a_n + b_n$ מתכנסת, אז $a_n$ ו-$b_n$ מתכנסות.`,
          example: String.raw`$a_n = n,\; b_n = -n$`,
          why: String.raw`$a_n + b_n \equiv 0 \to 0$, אבל גם $a_n \to \infty$ וגם $b_n \to -\infty$ מתבדרות.`
        },
        {
          claim: String.raw`סכום של שתי סדרות מונוטוניות חייב להתכנס (לפחות במובן הרחב).`,
          example: String.raw`$a_n = 2n + (-1)^n,\; b_n = -2n$`,
          why: String.raw`$a_n$ עולה ($a_{n+1}-a_n \in \{0,4\} \ge 0$) ו-$b_n$ יורדת, אבל $a_n + b_n = (-1)^n$ אינה מתכנסת אפילו במובן הרחב.`
        },
        {
          claim: String.raw`אם $\frac{a_n}{1 + \lvert a_n \rvert} \to 1$, אז $a_n$ מתכנסת לגבול סופי.`,
          example: String.raw`$a_n = n$`,
          why: String.raw`$\frac{n}{1+n} \to 1$, אבל $a_n = n \to \infty$ (אינה מתכנסת לגבול סופי).`
        }
      ],
      recallKeys: ['n,-n', 'a_n=n', 'ביטול אינסופי', 'inf-inf', '2n+(-1)^n']
    },
    {
      id: 'm3-6',
      num: 6,
      topic: 'חסמים ו-sup/inf',
      title: String.raw`קטע פתוח מול נקודת קצה ($\sup / \inf$)`,
      formulas: [
        { expr: String.raw`$A = (0, 1),\quad B = \{1\}$`, label: 'קצה שלא שייך לקבוצה' }
      ],
      refutations: [
        {
          claim: String.raw`אם $a < b$ לכל $a \in A$ ו-$b \in B$, אז $\sup A < \sup B$.`,
          example: String.raw`$A = (0, 1),\; B = \{1\}$`,
          why: String.raw`לכל $a \in (0,1)$ מתקיים $a < 1$, אבל $\sup A = 1 = \sup B$ (אי-שוויון חזק נהיה חלש ב-$\sup$).`
        },
        {
          claim: String.raw`אם לכל $a \in A$ קיים $q < 1$ כך ש-$a < q$, אז $\sup A < 1$.`,
          example: String.raw`$A = (0, 1)$`,
          why: String.raw`לכל $a \in (0,1)$ אפשר לבחור $q = \frac{a+1}{2} < 1$ כך ש-$a < q$, אבל $q$ תלוי ב-$a$ (לא אחיד) ו-$\sup A = 1$.`
        }
      ],
      recallKeys: ['(0,1)', 'קטע פתוח', 'נקודת קצה', 'b={1}']
    },
    {
      id: 'm3-7',
      num: 7,
      topic: 'תתי-סדרות ובולצאנו-ויירשטראס',
      title: 'חורים בכיסוי האינדקסים',
      formulas: [
        { expr: String.raw`$a_n = 0$ אם $2 \mid n$ או $3 \mid n$, ו-$a_n = 1$ אחרת`, label: 'אינדקסים שלא מכסים את כל $\mathbb{N}$' }
      ],
      refutations: [
        {
          claim: String.raw`אם $a_{2k} \to L$ וגם $a_{3k} \to L$, אז $a_n \to L$.`,
          example: String.raw`$a_n = 0$ כש-$2 \mid n$ או $3 \mid n$, ו-$a_n = 1$ אחרת`,
          why: String.raw`$a_{2k} \equiv 0 \to 0$ ו-$a_{3k} \equiv 0 \to 0$, אבל $a_{6k+1} \equiv 1 \to 1$ ולכן $a_n$ מתבדרת.`
        },
        {
          claim: String.raw`מספיק ששתי תתי-סדרות אינסופיות שונות ישאפו לאותו גבול $L$ כדי ש-$a_n \to L$.`,
          example: String.raw`אותה סדרה ($a_{2k} \equiv 0$, $a_{3k} \equiv 0$, $a_{6k+1} \equiv 1$)`,
          why: String.raw`איחוד תתי-הסדרות חייב לכסות את כל $\mathbb{N}$ (למעט מספר סופי) — אחרת נשאר "חור" אינסופי ($6k+1$) עם גבול שונה.`
        }
      ],
      recallKeys: ['חורים', 'כיסוי', '6k+1', '2|n', 'מתחלק ב-2', 'a_n=0']
    },
    {
      id: 'm3-8',
      num: 8,
      topic: 'e, חזקות ומבחני מנה/שורש',
      title: String.raw`קבועה / חסומה בחזקת $n$`,
      formulas: [
        { expr: String.raw`$a_n = 2$`, label: 'קבועה $> 1$ (לטענה 1)' },
        { expr: String.raw`$a_{2k} = \frac{1}{2},\quad a_{2k-1} = \frac{1}{3}$`, label: 'תנודה בתוך $(0,1)$ (לטענה 2)' }
      ],
      refutations: [
        {
          claim: String.raw`אם $a_n^n \to \infty$, אז $a_n \to \infty$.`,
          example: String.raw`$a_n = 2$`,
          why: String.raw`$a_n^n = 2^n \to \infty$, אבל $a_n \equiv 2 \to 2$ (סופי!).`
        },
        {
          claim: String.raw`אם $a_n > 0$ ו-$a_n^n \to 0$, אז $a_n$ מתכנסת.`,
          example: String.raw`$a_{2k} = \frac{1}{2},\; a_{2k-1} = \frac{1}{3}$`,
          why: String.raw`$0 < a_n^n \le \left(\frac{1}{2}\right)^n \to 0$, אבל $a_n$ מתנדנדת בין $\frac{1}{2}$ ל-$\frac{1}{3}$ ומתבדרת.`
        }
      ],
      recallKeys: ['a_n=2', '2^n', '1/2,1/3', 'קבועה בחזקת n', '2']
    }
  ];

  // Maintain backwards-compatible `claims` and `kills` arrays derived from `refutations`
  MODE3_CARDS.forEach(c => {
    c.claims = c.refutations.map(r => r.claim);
    c.kills = c.refutations.map(r => `${r.example} — ${r.why}`);
  });

  window.CalcData.modA = {
    TOPICS, MODE1_CARDS, MODE2_CARDS, MODE3_CARDS
  };
})();
