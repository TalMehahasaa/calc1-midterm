// =========================================================================
// Mini Card AI Tutor ("Explain This" + Slide-Over Drawer powered by Gemini)
// Privacy: API key & model are stored ONLY in localStorage under non-calc1t_
// keys so CalcSync NEVER uploads them to Firestore.
// =========================================================================
(function () {
  'use strict';

  const STORAGE_KEY_API = 'gemini_api_key_local';
  const STORAGE_KEY_MODEL = 'gemini_model_local';
  const DEFAULT_MODEL = 'gemini-3.8-flash';
  const MODEL_OPTIONS = [
    { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (מומלץ)' },
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite' }
  ];
  const ALLOWED_MODEL_IDS = new Set(MODEL_OPTIONS.map(m => m.id));

  const MIN_SELECTION_CHARS = 2;
  const MAX_SELECTION_CHARS = 600;
  const MAX_HISTORY_MESSAGES = 16; // Last ~8 user+assistant turns
  const REQUEST_TIMEOUT_MS = 30000;
  const QUICK_ACTIONS = [
    'הסבר בפשטות',
    'למה תנאי הסף הכרחי?',
    'תן דוגמה מספרית',
    'איפה נופלים בבוחן?'
  ];

  // Runtime state (memory-only conversation histories per card)
  let initialized = false;
  let isOpen = false;
  let isSettingsOpen = false;
  let isLoading = false;
  let loadingCardKey = null;
  let activeAbortController = null;
  let lastFocusedBeforeOpen = null;
  let explicitCardContext = null;
  let currentCardKey = '__general__';
  let activeQuote = '';
  let pendingPrompt = null; // { text, quote, cardKey }
  let currentSelectionText = '';
  let selectionDebounceTimer = null;
  let examLocked = false;

  const conversationsByCard = new Map();

  // Cached DOM refs (injected on init)
  let pillEl = null;
  let backdropEl = null;
  let drawerEl = null;
  let settingsToggleBtn = null;
  let clearChatBtn = null;
  let closeDrawerBtn = null;
  let contextTitleEl = null;
  let contextStateBadgeEl = null;
  let quoteChipEl = null;
  let quoteTextEl = null;
  let clearQuoteBtn = null;
  let setupPanelEl = null;
  let apiKeyInputEl = null;
  let toggleKeyVisBtn = null;
  let modelSelectEl = null;
  let setupMsgEl = null;
  let saveKeyBtn = null;
  let removeKeyBtn = null;
  let persistKeyCheckbox = null;
  let chatBodyEl = null;
  let messagesEl = null;
  let quickChipsEl = null;
  let inputFormEl = null;
  let promptInputEl = null;
  let sendBtnEl = null;

  // =========================================================================
  // Local Storage Helpers (strictly non-calc1t_ keys)
  // =========================================================================
  function getApiKey() {
    try {
      const sess = (sessionStorage.getItem(STORAGE_KEY_API) || '').trim();
      if (sess) return sess;
      return (localStorage.getItem(STORAGE_KEY_API) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function isKeyPersistedLocally() {
    try {
      return Boolean((localStorage.getItem(STORAGE_KEY_API) || '').trim());
    } catch (e) {
      return false;
    }
  }

  function setApiKey(key, persistLocally) {
    const clean = String(key || '').trim();
    try {
      if (!clean) {
        sessionStorage.removeItem(STORAGE_KEY_API);
        localStorage.removeItem(STORAGE_KEY_API);
      } else if (persistLocally) {
        localStorage.setItem(STORAGE_KEY_API, clean);
        sessionStorage.removeItem(STORAGE_KEY_API);
      } else {
        sessionStorage.setItem(STORAGE_KEY_API, clean);
        localStorage.removeItem(STORAGE_KEY_API);
      }
    } catch (e) { /* ignore storage restrictions */ }
    updateStatusIndicator();
    const dailyView = document.getElementById('dailyView');
    const modView = document.getElementById('moduleView');
    const isDailyVisible = Boolean(dailyView && !dailyView.classList.contains('hidden'));
    const isModVisible = Boolean(modView && !modView.classList.contains('hidden'));
    if ((isDailyVisible || isModVisible) && window.DeckEngine && typeof window.DeckEngine.renderCard === 'function') {
      window.DeckEngine.renderCard();
    }
  }

  function hasApiKey() {
    return getApiKey().length > 0;
  }

  function getSelectedModel() {
    try {
      const saved = (localStorage.getItem(STORAGE_KEY_MODEL) || '').trim();
      if (ALLOWED_MODEL_IDS.has(saved)) return saved;
    } catch (e) { /* ignore */ }
    return DEFAULT_MODEL;
  }

  function setSelectedModel(modelId) {
    const clean = ALLOWED_MODEL_IDS.has(modelId) ? modelId : DEFAULT_MODEL;
    try {
      localStorage.setItem(STORAGE_KEY_MODEL, clean);
    } catch (e) { /* ignore */ }
  }

  // =========================================================================
  // Small Utilities
  // =========================================================================
  function iconSvg(name, size, filled) {
    if (window.CalcIcons && typeof window.CalcIcons.svg === 'function') {
      return window.CalcIcons.svg(name, { size: size || 16, filled: !!filled });
    }
    return '';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(msg) {
    if (window.CalcUtils && typeof window.CalcUtils.showToast === 'function') {
      window.CalcUtils.showToast(msg);
    }
  }

  function renderMath(el) {
    if (el && window.CalcUtils && typeof window.CalcUtils.renderKaTeX === 'function') {
      window.CalcUtils.renderKaTeX(el);
    }
  }

  function truncateMath(str, maxLen) {
    if (window.CalcUtils && typeof window.CalcUtils.truncateSafeMath === 'function') {
      return window.CalcUtils.truncateSafeMath(str, maxLen);
    }
    const s = String(str || '').trim();
    return s.length > maxLen ? `${s.slice(0, maxLen).trimEnd()}...` : s;
  }

  function isCoarsePointer() {
    return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  }

  // =========================================================================
  // KaTeX-Aware Text & Selection Extraction
  // =========================================================================
  function replaceKatexNodesWithTex(root) {
    if (!root || !root.querySelectorAll) return;

    // Display math blocks first
    root.querySelectorAll('.katex-display').forEach(disp => {
      const ann = disp.querySelector('annotation[encoding="application/x-tex"]');
      if (ann && ann.textContent) {
        disp.replaceWith(document.createTextNode(` $$${ann.textContent.trim()}$$ `));
      }
    });

    // Remaining inline .katex nodes
    root.querySelectorAll('.katex').forEach(k => {
      const ann = k.querySelector('annotation[encoding="application/x-tex"]');
      if (ann && ann.textContent) {
        k.replaceWith(document.createTextNode(`$${ann.textContent.trim()}$`));
      }
    });
  }

  function extractCleanDomText(element, maxChars) {
    if (!element) return '';
    try {
      const clone = element.cloneNode(true);
      clone.querySelectorAll(
        '.card-footer, .nav-row, .rating-row, .deck-progress-line, .return-banner, .step-ghost, .focus-btn, button.reveal-btn, button.hint-btn'
      ).forEach(el => el.remove());

      replaceKatexNodesWithTex(clone);
      const raw = (clone.textContent || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      if (maxChars && raw.length > maxChars) {
        return raw.slice(0, maxChars).trimEnd() + '...';
      }
      return raw;
    } catch (e) {
      return (element.innerText || '').trim().slice(0, maxChars || 2400);
    }
  }

  function extractCleanSelectionText(selection) {
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return '';
    const range = selection.getRangeAt(0);
    const modView = document.getElementById('moduleView');
    const dailyView = document.getElementById('dailyView');
    const stage = (dailyView && !dailyView.classList.contains('hidden'))
      ? document.getElementById('dailyCardStage')
      : (modView && !modView.classList.contains('hidden') ? document.getElementById('cardStage') : null);
    if (!stage) return '';

    const anchorNode = selection.anchorNode;
    const focusNode = selection.focusNode;
    const insideStage = (anchorNode && stage.contains(anchorNode)) && (focusNode && stage.contains(focusNode));
    if (!insideStage) return '';

    // Ignore selections inside inputs or interactive buttons inside the stage
    const commonEl = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    if (commonEl && commonEl.closest('#aiTutorDrawer, #aiSelectionPill, input, textarea, select')) {
      return '';
    }

    let text = '';
    try {
      const frag = range.cloneContents();
      const wrap = document.createElement('div');
      wrap.appendChild(frag);
      const hadKatexInside = Boolean(wrap.querySelector('.katex, .katex-display'));
      if (hadKatexInside) {
        replaceKatexNodesWithTex(wrap);
        text = wrap.textContent || '';
      } else if (commonEl && commonEl.closest('.katex')) {
        // User selected directly inside a single KaTeX formula
        const katexEl = commonEl.closest('.katex-display') || commonEl.closest('.katex');
        const ann = katexEl ? katexEl.querySelector('annotation[encoding="application/x-tex"]') : null;
        if (ann && ann.textContent) {
          text = `$${ann.textContent.trim()}$`;
        }
      }
    } catch (e) { /* fall back below */ }

    if (!text) {
      text = selection.toString() || '';
    }

    return text.replace(/\s+/g, ' ').trim();
  }

  // =========================================================================
  // Card Context Resolution & Serialization
  // =========================================================================
  function pushLine(lines, label, value) {
    if (value === undefined || value === null) return;
    const str = String(value).trim();
    if (!str) return;
    lines.push(label ? `${label}: ${str}` : str);
  }

  function serializeCardStructured(card, isRevealed) {
    if (!card || typeof card !== 'object') {
      return { visibleLines: [], hiddenLines: [] };
    }

    const visibleLines = [];
    const hiddenLines = [];
    const answerTarget = isRevealed ? visibleLines : hiddenLines;

    // Front / Prompt fields (always visible on the card)
    pushLine(visibleLines, 'כותרת', card.title || card.goalTitle || card.shortTitle);
    pushLine(visibleLines, 'שאלה / הנחיה', card.question || card.prompt || card.statement || card.lead);
    if (card.eq) pushLine(visibleLines, 'נוסחה', `$$${card.eq}$$`);
    if (card.formula) pushLine(visibleLines, 'ביטוי', card.formula);
    if (card.given) pushLine(visibleLines, 'נתון', card.given);

    if (Array.isArray(card.options) && card.options.length > 0) {
      const opts = card.options.map((opt, idx) => `${idx + 1}. ${typeof opt === 'string' ? opt : (opt.text || opt.label || '')}`).join('\n');
      pushLine(visibleLines, 'אפשרויות', opts);
    }

    if (Array.isArray(card.proofLines) && card.proofLines.length > 0) {
      const pLines = card.proofLines.map((ln, idx) => {
        const txt = typeof ln === 'string' ? ln : [ln.label, ln.text, ln.eq ? `$${ln.eq}$` : ''].filter(Boolean).join(' — ');
        return `שורה ${idx + 1}: ${txt}`;
      }).join('\n');
      pushLine(visibleLines, 'מהלך ההוכחה לבדיקה', pLines);
    }

    // Back / Revealed fields (spoiler-protected when !isRevealed)
    const stripTags = s => String(s || '').replace(/<br\s*\/?>/gi, ' | ').replace(/<[^>]+>/g, '');
    if (Array.isArray(card.items) && card.items.length > 0) {
      const fmtItem = (u) => {
        const parts = [];
        if (u.label) parts.push(stripTags(u.label));
        if (u.text) parts.push(stripTags(u.text));
        if (u.eq) parts.push(`$${u.eq}$`);
        if (u.note) parts.push(stripTags(u.note));
        return `- ${parts.join(' — ')}`;
      };
      const itemsStr = card.items.map(it => {
        if (it.dual) return `${fmtItem(it.right)}\n${fmtItem(it.left)}`;
        return fmtItem(it);
      }).join('\n');
      pushLine(answerTarget, 'סעיפי המשפט / ההגדרה', itemsStr);
    }

    if (Array.isArray(card.tools) && card.tools.length > 0) {
      const toolsStr = card.tools.map(t => {
        if (typeof t === 'string') return `- ${t}`;
        return `- ${[t.name || t.title, t.formula || '', t.when || t.desc || t.note, t.eq ? `$${t.eq}$` : ''].filter(Boolean).join(' — ')}`;
      }).join('\n');
      pushLine(answerTarget, 'כלים בארגז', toolsStr);
    }

    if (Array.isArray(card.formulas) && card.formulas.length > 0) {
      const fStr = card.formulas.map(f => typeof f === 'string' ? f : `${f.expr}${f.label ? ` (${f.label})` : ''}`).join(' ; ');
      pushLine(answerTarget, 'דוגמאות / נוסחאות', fStr);
    }

    if (Array.isArray(card.refutations) && card.refutations.length > 0) {
      const rStr = card.refutations.map((r, i) => `${i + 1}. טענה: ${r.claim} | דוגמה: ${r.example} | נימוק: ${r.why}`).join('\n');
      pushLine(answerTarget, 'הפרכות 1 ל-1', rStr);
    } else if (Array.isArray(card.kills) && card.kills.length > 0) {
      pushLine(answerTarget, 'מה זה מפריך', card.kills.map(k => `- ${k}`).join('\n'));
    }

    if (card.hint1) pushLine(answerTarget, 'רמז 1', card.hint1);
    if (card.hint2) pushLine(answerTarget, 'רמז 2', card.hint2);
    if (card.hint) pushLine(answerTarget, 'רמז', card.hint);

    if (typeof card.isTrue === 'boolean') {
      pushLine(answerTarget, 'אמת / מלכודת', card.isTrue ? 'טענה נכונה' : 'טענה שגויה (מלכודת)');
    }
    if (typeof card.correctIndex === 'number' && Array.isArray(card.options) && card.options[card.correctIndex]) {
      const corr = card.options[card.correctIndex];
      pushLine(answerTarget, 'התשובה הנכונה', `אפשרות ${card.correctIndex + 1}: ${typeof corr === 'string' ? corr : (corr.text || '')}`);
    }
    pushLine(answerTarget, 'תשובה סופית', card.finalAnswer || card.answer || card.verdict);
    pushLine(answerTarget, 'דוגמה נגדית', card.counterexample);

    if (Array.isArray(card.steps) && card.steps.length > 0) {
      const stepsStr = card.steps.map((s, idx) => {
        const parts = [];
        if (s.label) parts.push(s.label);
        if (s.text) parts.push(s.text);
        if (s.eq) parts.push(`$${s.eq}$`);
        return `${idx + 1}. ${parts.join(' — ')}`;
      }).join('\n');
      pushLine(answerTarget, 'שלבי הפתרון', stepsStr);
    }

    pushLine(answerTarget, 'הסבר / הוכחה', card.explanation || card.solution || card.proof || card.why || card.bugExplanation);
    pushLine(answerTarget, 'דרישת בוחן פתוח / תנאי סף', card.openReq || card.graderNote);
    pushLine(answerTarget, 'מלכודת נפוצה', card.trap);
    pushLine(answerTarget, 'טריגר לזיהוי', card.trigger);

    return { visibleLines, hiddenLines };
  }

  function resolveCardContext() {
    const moduleView = document.getElementById('moduleView');
    const isModuleVisible = Boolean(moduleView && !moduleView.classList.contains('hidden'));
    const stage = document.getElementById('cardStage');

    // Prefer live DeckEngine state when moduleView is visible
    if (isModuleVisible && window.DeckEngine) {
      const mod = typeof window.DeckEngine.getActiveMod === 'function' ? window.DeckEngine.getActiveMod() : null;
      const st = typeof window.DeckEngine.getActiveState === 'function' ? window.DeckEngine.getActiveState() : null;

      if (mod && st && !st.roundFinished && Array.isArray(st.deck) && st.deck.length > 0) {
        const card = st.deck[st.currentIndex];
        if (card) {
          const isRevealed = typeof mod.isRevealed === 'function' ? Boolean(mod.isRevealed(card, st)) : true;
          const blindMix = Boolean(st.blindMix);
          const displayTitle = (typeof mod.getIndexTitle === 'function' ? mod.getIndexTitle(card) : '')
            || card.title || card.shortTitle || card.goalTitle || card.question || card.statement || 'כרטיסייה פעילה';
          const modeInfo = mod.modes && mod.modes[st.mode] ? mod.modes[st.mode] : null;
          const { visibleLines, hiddenLines } = serializeCardStructured(card, isRevealed);

          const domFallback = visibleLines.length < 2 ? extractCleanDomText(stage, 1800) : '';
          if (domFallback) {
            visibleLines.push(`תוכן הכרטיסייה במסך:\n${domFallback}`);
          }

          return {
            cardKey: `${mod.id}:${st.mode}:${card.id || st.currentIndex}`,
            moduleId: mod.id,
            moduleTitle: mod.title || '',
            modeLabel: modeInfo ? modeInfo.label : '',
            title: displayTitle,
            topic: card.topic || '',
            exam: card.exam || '',
            blindMix,
            isRevealed,
            isCardActive: true,
            visibleText: visibleLines.join('\n'),
            hiddenText: hiddenLines.join('\n')
          };
        }
      }
    }

    // Fallback to explicit context pushed via setCardContext(ctx)
    if (explicitCardContext && explicitCardContext.isCardActive) {
      return explicitCardContext;
    }

    // DOM-only fallback if something is rendered in #cardStage while moduleView is visible
    if (isModuleVisible && stage && stage.querySelector('#activeCardEl')) {
      const domText = extractCleanDomText(stage, 2200);
      if (domText) {
        return {
          cardKey: '__stage_card__',
          moduleId: document.body.getAttribute('data-module') || 'module',
          moduleTitle: (document.getElementById('modTitle') || {}).textContent || '',
          modeLabel: '',
          title: domText.split('\n')[0].slice(0, 80) || 'כרטיסייה פעילה',
          topic: '',
          exam: '',
          blindMix: false,
          isRevealed: true,
          isCardActive: true,
          visibleText: domText,
          hiddenText: ''
        };
      }
    }

    // General study mode (Home screen / empty / round summary)
    return {
      cardKey: '__general__',
      moduleId: 'home',
      moduleTitle: 'חדו״א 1ת — שאלה כללית',
      modeLabel: '',
      title: 'חדו״א 1ת — עוזר כללי',
      topic: '',
      exam: '',
      blindMix: false,
      isRevealed: true,
      isCardActive: false,
      visibleText: '',
      hiddenText: ''
    };
  }

  function setCardContext(ctx) {
    if (!ctx) {
      explicitCardContext = null;
    } else {
      const isRevealed = Boolean(ctx.isRevealed);
      const structured = ctx.card ? serializeCardStructured(ctx.card, isRevealed) : { visibleLines: [], hiddenLines: [] };
      const title = ctx.title
        || (ctx.card && (ctx.card.title || ctx.card.shortTitle || ctx.card.goalTitle))
        || 'כרטיסייה פעילה';

      const rawCardId = ctx.cardId || (ctx.card && ctx.card.id) || '';
      const computedCardKey = ctx.cardKey
        || (rawCardId ? `${ctx.moduleId || 'mod'}:${ctx.mode || 'm'}:${rawCardId}` : '__general__');

      explicitCardContext = {
        cardKey: computedCardKey,
        moduleId: ctx.moduleId || 'module',
        moduleTitle: ctx.moduleTitle || '',
        modeLabel: ctx.modeLabel || '',
        title,
        topic: ctx.topic || (ctx.card && ctx.card.topic) || '',
        exam: ctx.exam || (ctx.card && ctx.card.exam) || '',
        blindMix: Boolean(ctx.blindMix),
        isRevealed,
        isCardActive: ctx.isCardActive !== false,
        visibleText: ctx.visibleText || structured.visibleLines.join('\n'),
        hiddenText: ctx.hiddenText || structured.hiddenLines.join('\n')
      };
    }

    hideSelectionPill();

    const resolved = resolveCardContext();
    const cardChanged = resolved.cardKey !== currentCardKey;
    currentCardKey = resolved.cardKey;
    if (cardChanged && pendingPrompt && pendingPrompt.cardKey !== currentCardKey) {
      pendingPrompt = null;
    }
    if (cardChanged) {
      activeQuote = '';
    }

    if (initialized && isOpen) {
      renderContextBar(resolved);
      if (cardChanged) {
        renderMessages();
      }
    }
  }

  // =========================================================================
  // Strict Calc 1T System Prompt Builder
  // =========================================================================
  function buildSystemPrompt(ctx, quote) {
    const baseRules = String.raw`אתה עוזר אישי ומורה פרטי ממוקד בעברית לקורס חדו״א 1ת (104012, הטכניון, מרצה יוחאי מעין) לקראת בוחן האמצע.

כללי היקף החומר (קריטי!):
- חומר הקורס המותר הוא מספרים ממשיים וסדרות בלבד (עד תנאי קושי ו-$\limsup/\liminf$): מספרים ממשיים, אי-שוויונות (משולש רגיל והפוך, ברנולי, AM-GM), תכונת ארכימדס, צפיפות $\mathbb{Q}$ ו-$\mathbb{R}\setminus\mathbb{Q}$, עיקרון הסדר הטוב, חסמים ו-$\sup/\inf$ (אקסיומת השלמות ואפיון $\varepsilon$), סדרות, גבול סופי לפי הגדרה, גבולות במובן הרחב ($\pm\infty$), אריתמטיקה של גבולות, משפטי סדר וסנדוויץ׳, המספר $e$, מבחן המנה והשורש לסדרות, סדרות מונוטוניות וחסומות, הלמה של קנטור, תתי-סדרות, משפט בולצאנו-ויירשטראס, $\limsup$ ו-$\liminf$, ותנאי קושי להתכנסות סדרות.
- איסור מוחלט: אין להשתמש או להזכיר גבולות של פונקציות, רציפות, נגזרות, כלל לופיטל, טיילור, אינטגרלים או מבחני התכנסות לטורים אינסופיים (מעבר לסדרת סכומים חלקיים). אם נשאלת שאלה בנושא אסור או שיש פיתוי לגזור/להשתמש בלופיטל — הסבר שפותרים בכלים של סדרות בלבד.
- איסור אזכור מספרי הרצאות: לעולם אל תזכיר מספרי הרצאות בתשובותיך (אל תכתוב "הרצאה 3", "מהרצאות 1–7" וכו').
- נאמנות למינוח הקורס: אמור "הערכים המועמדים לגבול" (ולא "נקודות שבת"); אינדוקציה תמיד במבנה בסיס, הנחה וצעד; ציין והדגש תמיד תנאי סף (כגון $a_n > 0$, חסימות, $x > -1$) לפני הפעלת משפט.

סגנון תשובה:
- ענה בעברית טבעית, ברורה, תמציתית, מעודדת ומכוונת-בוחן.
- העדף פסקאות קצרות או בולטים מסודרים (לא קיר טקסט ארוך). אם יש דוגמה נגדית או טעות בוחן נפוצה רלוונטית — ציין אותה בחדות.

כללי עיצוב LaTeX / KaTeX (חובה להקפיד!):
- כתוב נוסחאות בתוך שורה עם $...$ ונוסחאות מודגשות בשורה נפרדת עם $$...$$.
- לעולם אל תכתוב מילים בעברית בתוך $...$, בתוך $$...$$ או בתוך \text{...}! כל מילה בעברית חייבת להופיע מחוץ לסימני הדולר.
- לערך מוחלט השתמש תמיד ב-\lvert ו-\rvert (ולא ב-\left| או \right|).`;

    const parts = [baseRules];

    if (ctx && ctx.isCardActive) {
      parts.push('\n--- הקשר הכרטיסייה הנוכחית ---');
      if (ctx.moduleTitle || ctx.modeLabel) {
        parts.push(`מודול: ${[ctx.moduleTitle, ctx.modeLabel].filter(Boolean).join(' | ')}`);
      }
      if (ctx.topic && (!ctx.blindMix || ctx.isRevealed)) {
        parts.push(`נושא: ${ctx.topic}`);
      }
      if (ctx.exam && (!ctx.blindMix || ctx.isRevealed)) {
        parts.push(`מקור: ${ctx.exam}`);
      }

      if (!ctx.isRevealed) {
        parts.push(
          'מדיניות ספוילרים (חשוב מאוד!): התשובה/ההוכחה של הכרטיסייה עדיין מוסתרת מהסטודנט! אל תגלה את התשובה הסופית או את הפתרון/ההוכחה המלאה, אלא אם הסטודנט מבקש ממך במפורש "גלה לי את התשובה". תן במקום זאת רמז מכוון, הסבר אינטואיטיבי או עזרה בצעד הראשון בלבד.'
        );
      } else {
        parts.push(
          'מצב הכרטיסייה: התשובה וההוכחה כבר גלויות לסטודנט. אפשר להסביר בחופשיות, בבהירות וביסודיות כל שלב, תנאי סף או דוגמה נגדית.'
        );
      }

      if (ctx.visibleText) {
        parts.push(`\n[תוכן גלוי לסטודנט בכרטיסייה]\n${ctx.visibleText}`);
      }
      if (ctx.hiddenText && !ctx.isRevealed) {
        parts.push(`\n[תוכן מוסתר כרגע מהסטודנט — להכוונה מדויקת בלבד, אין לספיילר!]\n${ctx.hiddenText}`);
      }
    }

    return parts.join('\n');
  }

  // =========================================================================
  // Safe Markdown -> HTML Renderer (Preserves $...$ and $$...$$ Verbatim)
  // =========================================================================
  function renderSafeMarkdown(rawText) {
    let text = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    // Step 1: Extract and protect LaTeX math segments verbatim BEFORE any HTML/MD processing
    const mathTokens = [];
    const stashMath = (match) => {
      const idx = mathTokens.length;
      mathTokens.push(match);
      return `@@MATHTOKEN${idx}@@`;
    };

    // Display math first ($$...$$ and \[...\]), then inline math (\(...\) and $...$)
    text = text.replace(/\$\$[\s\S]+?\$\$/g, stashMath);
    text = text.replace(/\\\[[\s\S]+?\\\]/g, stashMath);
    text = text.replace(/\\\([\s\S]+?\\\)/g, stashMath);
    text = text.replace(/\$(?!\$)(?:\\.|[^$\\\n])+?\$/g, stashMath);

    // Step 2: Escape all remaining HTML
    text = escapeHtml(text);

    // Step 3: Extract inline code spans
    const codeTokens = [];
    text = text.replace(/`([^`\n]+)`/g, (_, inner) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${inner}</code>`);
      return `@@CODETOKEN${idx}@@`;
    });

    // Helper for inline formatting (bold)
    const formatInline = (line) => {
      return line
        .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
        .replace(/__([^_\n]+?)__/g, '<strong>$1</strong>');
    };

    // Step 4: Block-level parsing (headings, bullet lists, numbered lists, paragraphs)
    const lines = text.split('\n');
    const htmlBlocks = [];
    let paraLines = [];
    let listType = null; // 'ul' | 'ol'
    let listItems = [];

    const flushPara = () => {
      if (paraLines.length === 0) return;
      htmlBlocks.push(`<p>${paraLines.map(formatInline).join('<br>')}</p>`);
      paraLines = [];
    };

    const flushList = () => {
      if (!listType || listItems.length === 0) return;
      const itemsHtml = listItems.map(item => `<li>${formatInline(item)}</li>`).join('');
      htmlBlocks.push(`<${listType} class="ai-md-list">${itemsHtml}</${listType}>`);
      listType = null;
      listItems = [];
    };

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();

      if (!trimmed) {
        flushPara();
        flushList();
        continue;
      }

      const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
      if (headingMatch) {
        flushPara();
        flushList();
        htmlBlocks.push(`<div class="ai-md-heading">${formatInline(headingMatch[1])}</div>`);
        continue;
      }

      const ulMatch = rawLine.match(/^\s*[-*•]\s+(.+)$/);
      if (ulMatch) {
        flushPara();
        if (listType && listType !== 'ul') flushList();
        listType = 'ul';
        listItems.push(ulMatch[1].trim());
        continue;
      }

      const olMatch = rawLine.match(/^\s*\d+[.)]\s+(.+)$/);
      if (olMatch) {
        flushPara();
        if (listType && listType !== 'ol') flushList();
        listType = 'ol';
        listItems.push(olMatch[1].trim());
        continue;
      }

      flushList();
      paraLines.push(trimmed);
    }

    flushPara();
    flushList();

    let output = htmlBlocks.join('');

    // Step 5: Restore code tokens
    output = output.replace(/@@CODETOKEN(\d+)@@/g, (_, idx) => codeTokens[Number(idx)] || '');

    // Step 6: Restore math tokens (HTML-escaped so <, >, & safely become text nodes for KaTeX)
    output = output.replace(/@@MATHTOKEN(\d+)@@/g, (_, idx) => {
      const rawMath = mathTokens[Number(idx)] || '';
      return escapeHtml(rawMath);
    });

    return output;
  }

  // =========================================================================
  // Gemini REST API Request
  // =========================================================================
  async function callGeminiAPI(systemPrompt, historyMessages, signal) {
    const apiKey = getApiKey();
    const model = getSelectedModel();
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    // Build alternating contents array from valid recent turns
    const recent = historyMessages
      .filter(m => !m.isError && (m.role === 'user' || m.role === 'model') && m.text)
      .slice(-MAX_HISTORY_MESSAGES);
    while (recent.length > 0 && recent[0].role !== 'user') {
      recent.shift();
    }

    const contents = [];
    for (let i = 0; i < recent.length; i++) {
      const m = recent[i];
      const textPayload = m.role === 'user' && m.quote
        ? `לגבי הקטע המסומן "${m.quote}":\n${m.text}`
        : m.text;

      // Merge consecutive same-role entries safely if any occurred
      if (contents.length > 0 && contents[contents.length - 1].role === m.role) {
        contents[contents.length - 1].parts[0].text += `\n\n${textPayload}`;
      } else {
        contents.push({
          role: m.role,
          parts: [{ text: textPayload }]
        });
      }
    }

    const generationConfig = {
      maxOutputTokens: 2048
    };
    if (model === 'gemini-3.8-flash') {
      generationConfig.thinkingConfig = { thinkingLevel: 'LOW' };
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      signal,
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        contents,
        generationConfig
      })
    });

    let data = null;
    try {
      data = await res.json();
    } catch (e) { /* ignore non-JSON body */ }

    if (!res.ok) {
      const errMsg = (data && data.error && data.error.message) ? String(data.error.message) : '';
      const errStatus = res.status;
      const err = new Error(errMsg || `HTTP ${errStatus}`);
      err.httpStatus = errStatus;
      err.apiMessage = errMsg;
      throw err;
    }

    const candidate = data && Array.isArray(data.candidates) ? data.candidates[0] : null;
    const parts = candidate && candidate.content && Array.isArray(candidate.content.parts)
      ? candidate.content.parts
      : [];
    const replyText = parts.map(p => p.text || '').join('').trim();

    if (!replyText) {
      const blockReason = data && data.promptFeedback && data.promptFeedback.blockReason;
      const err = new Error(blockReason ? `Blocked: ${blockReason}` : 'Empty response');
      err.isEmptyResponse = true;
      throw err;
    }

    return replyText;
  }

  function formatApiError(err) {
    const status = err && err.httpStatus;
    const msg = String((err && (err.apiMessage || err.message)) || '').toLowerCase();

    if (status === 400 && (msg.includes('api key') || msg.includes('key_invalid'))) {
      return {
        text: 'מפתח ה-Gemini API אינו תקין. בדוק שהעתקת אותו במלואו בהגדרות.',
        showSettingsBtn: true
      };
    }
    if (status === 401 || status === 403 || msg.includes('api_key') || msg.includes('permission denied')) {
      return {
        text: 'אין הרשאה למפתח ה-API (401/403). בדוק או החלף את המפתח בהגדרות.',
        showSettingsBtn: true
      };
    }
    if (status === 429 || msg.includes('quota') || msg.includes('resource_exhausted') || msg.includes('rate limit')) {
      return {
        text: 'הגעת למגבלת הבקשות של המודל (429). המתן מספר שניות או החלף למודל השני בהגדרות.',
        showSettingsBtn: true
      };
    }
    if (status === 404 || msg.includes('not found') || msg.includes('not supported for generatecontent')) {
      return {
        text: 'המודל שנבחר אינו זמין כרגע. נסה להחליף מודל בהגדרות.',
        showSettingsBtn: true
      };
    }
    if (err && err.isTimeout) {
      return {
        text: 'הבקשה ארכה זמן רב מדי (Timeout). נסה שוב או החלף למודל המהיר יותר (Flash-Lite) בהגדרות.',
        showSettingsBtn: true
      };
    }
    if (err && err.isEmptyResponse) {
      return {
        text: 'המודל לא החזיר תשובה לשאלה הזו. נסה לנסח אותה מעט אחרת.',
        showSettingsBtn: false
      };
    }
    return {
      text: 'שגיאת חיבור ל-Gemini. בדוק חיבור לאינטרנט ונסה שוב.',
      showSettingsBtn: false
    };
  }

  // =========================================================================
  // Conversation History Helpers
  // =========================================================================
  function getHistory(cardKey) {
    if (!conversationsByCard.has(cardKey)) {
      conversationsByCard.set(cardKey, []);
    }
    return conversationsByCard.get(cardKey);
  }

  function clearCurrentConversation() {
    if (activeAbortController && loadingCardKey === currentCardKey) {
      try { activeAbortController.abort(); } catch (e) { /* ignore */ }
      activeAbortController = null;
      isLoading = false;
      loadingCardKey = null;
    }
    conversationsByCard.set(currentCardKey, []);
    activeQuote = '';
    const ctx = resolveCardContext();
    renderContextBar(ctx);
    renderMessages();
    updateInputState();
    toast('השיחה לכרטיסייה זו נוקתה');
  }

  // =========================================================================
  // Sending Messages
  // =========================================================================
  async function sendQuestion(questionText, overrideQuote) {
    const cleanText = String(questionText || '').trim();
    if (!cleanText) return;

    const quoteToUse = overrideQuote !== undefined ? String(overrideQuote || '').trim() : activeQuote;

    // If no API key yet, preserve pending prompt & open setup
    if (!hasApiKey()) {
      const ctxForPending = resolveCardContext();
      pendingPrompt = { text: cleanText, quote: quoteToUse, cardKey: ctxForPending.cardKey };
      setSetupMode(true);
      showSetupMessage('הזן מפתח Gemini API כדי לקבל את ההסבר מיד לאחר השמירה.', false);
      return;
    }

    if (isLoading) return;

    const ctx = resolveCardContext();
    currentCardKey = ctx.cardKey;
    const history = getHistory(currentCardKey);

    history.push({
      role: 'user',
      text: cleanText,
      quote: quoteToUse || ''
    });

    // Consume quote into this turn & clear composer
    activeQuote = '';
    if (promptInputEl) {
      promptInputEl.value = '';
      autoResizePromptInput();
    }

    isLoading = true;
    loadingCardKey = currentCardKey;
    renderContextBar(ctx);
    renderMessages();
    updateInputState();
    scrollMessagesToBottom();

    const controller = new AbortController();
    activeAbortController = controller;
    const targetCardKey = currentCardKey;
    let didTimeout = false;
    const timeoutId = setTimeout(() => {
      didTimeout = true;
      try { controller.abort(); } catch (e) { /* ignore */ }
    }, REQUEST_TIMEOUT_MS);

    try {
      const systemPrompt = buildSystemPrompt(ctx, quoteToUse);
      const reply = await callGeminiAPI(systemPrompt, history, controller.signal);

      // Append reply to the card conversation it belonged to
      const targetHistory = getHistory(targetCardKey);
      targetHistory.push({
        role: 'model',
        text: reply
      });
    } catch (err) {
      if (err && err.name === 'AbortError' && !didTimeout) {
        return;
      }
      const errorToFormat = didTimeout ? Object.assign(new Error('Request timeout'), { isTimeout: true }) : err;
      const formatted = formatApiError(errorToFormat);
      const targetHistory = getHistory(targetCardKey);
      targetHistory.push({
        role: 'model',
        text: formatted.text,
        isError: true,
        showSettingsBtn: formatted.showSettingsBtn
      });
    } finally {
      clearTimeout(timeoutId);
      if (activeAbortController === controller) {
        activeAbortController = null;
        isLoading = false;
        loadingCardKey = null;
      }
      if (currentCardKey === targetCardKey) {
        renderMessages();
        scrollMessagesToBottom();
      }
      updateInputState();
    }
  }

  // =========================================================================
  // UI Rendering
  // =========================================================================
  function renderContextBar(ctx) {
    if (!contextTitleEl || !contextStateBadgeEl || !quoteChipEl || !quoteTextEl) return;

    const shortTitle = truncateMath(ctx.title || 'חדו״א 1ת', 72);
    contextTitleEl.textContent = shortTitle;
    renderMath(contextTitleEl);

    if (!ctx.isCardActive) {
      contextStateBadgeEl.textContent = 'כללי';
      contextStateBadgeEl.className = 'ai-context-badge is-general';
    } else if (!ctx.isRevealed) {
      contextStateBadgeEl.textContent = 'מצב רמז (מוסתר)';
      contextStateBadgeEl.className = 'ai-context-badge is-hidden-card';
    } else {
      contextStateBadgeEl.textContent = 'תשובה גלויה';
      contextStateBadgeEl.className = 'ai-context-badge is-revealed-card';
    }

    if (activeQuote) {
      quoteChipEl.classList.remove('hidden');
      quoteTextEl.textContent = truncateMath(activeQuote, 120);
      renderMath(quoteTextEl);
    } else {
      quoteChipEl.classList.add('hidden');
      quoteTextEl.textContent = '';
    }
  }

  function renderMessages() {
    if (!messagesEl) return;
    const history = getHistory(currentCardKey);

    if (history.length === 0 && !isLoading) {
      messagesEl.innerHTML = `
        <div class="ai-empty-state">
          <div class="ai-empty-icon">${iconSvg('messageCircle', 20)}</div>
          <p class="ai-empty-title">נתקעת בסעיף או תנאי סף?</p>
          <p class="ai-empty-desc">סמן כל טקסט או נוסחה בכרטיסייה ולחץ <strong>הסבר לי</strong>, או בחר שאלה מהירה למטה.</p>
        </div>
      `;
      return;
    }

    const frag = document.createDocumentFragment();

    history.forEach(msg => {
      const bubble = document.createElement('div');
      if (msg.isError) {
        bubble.className = 'ai-msg ai-msg-error';
        const p = document.createElement('p');
        p.textContent = msg.text;
        bubble.appendChild(p);
        if (msg.showSettingsBtn) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ai-inline-action-btn';
          btn.innerHTML = `${iconSvg('settings', 13)}<span>פתח הגדרות API</span>`;
          btn.addEventListener('click', () => setSetupMode(true));
          bubble.appendChild(btn);
        }
      } else if (msg.role === 'user') {
        bubble.className = 'ai-msg ai-msg-user';
        if (msg.quote) {
          const qEl = document.createElement('div');
          qEl.className = 'ai-msg-quote';
          qEl.textContent = truncateMath(msg.quote, 130);
          bubble.appendChild(qEl);
        }
        const body = document.createElement('div');
        body.className = 'ai-msg-text';
        body.textContent = msg.text;
        bubble.appendChild(body);
        renderMath(bubble);
      } else {
        bubble.className = 'ai-msg ai-msg-assistant';
        bubble.innerHTML = renderSafeMarkdown(msg.text);
        renderMath(bubble);
      }
      frag.appendChild(bubble);
    });

    if (isLoading && loadingCardKey === currentCardKey) {
      const loadingEl = document.createElement('div');
      loadingEl.className = 'ai-msg ai-msg-assistant is-loading';
      loadingEl.setAttribute('aria-live', 'polite');
      loadingEl.innerHTML = `
        <span class="ai-typing-dots" aria-hidden="true"><span></span><span></span><span></span></span>
        <span class="ai-loading-label">חושב...</span>
      `;
      frag.appendChild(loadingEl);
    }

    messagesEl.innerHTML = '';
    messagesEl.appendChild(frag);
  }

  function scrollMessagesToBottom() {
    if (!messagesEl) return;
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }

  function updateInputState() {
    const busyHere = isLoading && loadingCardKey === currentCardKey;
    if (sendBtnEl) {
      sendBtnEl.disabled = busyHere;
    }
    if (promptInputEl) {
      promptInputEl.disabled = busyHere;
    }
    if (quickChipsEl) {
      quickChipsEl.querySelectorAll('.ai-chip-btn').forEach(btn => {
        btn.disabled = busyHere;
      });
    }
  }

  function autoResizePromptInput() {
    if (!promptInputEl) return;
    promptInputEl.style.height = 'auto';
    promptInputEl.style.height = `${Math.min(promptInputEl.scrollHeight, 112)}px`;
  }

  function showSetupMessage(msg, isSuccess) {
    if (!setupMsgEl) return;
    if (!msg) {
      setupMsgEl.classList.add('hidden');
      setupMsgEl.textContent = '';
      setupMsgEl.classList.remove('is-error', 'is-success');
      return;
    }
    setupMsgEl.textContent = msg;
    setupMsgEl.classList.remove('hidden', 'is-error', 'is-success');
    setupMsgEl.classList.add(isSuccess ? 'is-success' : 'is-error');
  }

  function setSetupMode(openSetup) {
    // Lock to setup mode whenever no API key is configured on this device
    isSettingsOpen = !hasApiKey() ? true : Boolean(openSetup);
    if (!drawerEl || !setupPanelEl || !chatBodyEl) return;

    const ready = hasApiKey();
    drawerEl.classList.toggle('has-api-key', ready);
    drawerEl.classList.toggle('is-setup', isSettingsOpen);
    setupPanelEl.classList.toggle('hidden', !isSettingsOpen);
    chatBodyEl.classList.toggle('hidden', isSettingsOpen);

    if (settingsToggleBtn) {
      settingsToggleBtn.classList.toggle('active', isSettingsOpen);
      settingsToggleBtn.setAttribute('aria-pressed', String(isSettingsOpen));
      settingsToggleBtn.classList.toggle('hidden', !ready);
    }
    if (clearChatBtn) {
      clearChatBtn.classList.toggle('hidden', !ready);
    }

    if (isSettingsOpen) {
      const savedKey = getApiKey();
      if (apiKeyInputEl) {
        apiKeyInputEl.value = savedKey;
        apiKeyInputEl.type = 'password';
      }
      if (toggleKeyVisBtn) {
        toggleKeyVisBtn.textContent = 'הצגה';
        toggleKeyVisBtn.setAttribute('aria-label', 'הצגת מפתח API');
      }
      if (modelSelectEl) {
        modelSelectEl.value = getSelectedModel();
      }
      if (persistKeyCheckbox) {
        persistKeyCheckbox.checked = isKeyPersistedLocally();
      }
      if (removeKeyBtn) {
        removeKeyBtn.classList.toggle('hidden', !savedKey);
      }
      if (!pendingPrompt) {
        showSetupMessage('', false);
      }
      if (apiKeyInputEl && !isCoarsePointer()) {
        setTimeout(() => apiKeyInputEl.focus(), 60);
      }
    }
  }

  function updateStatusIndicator() {
    const ready = hasApiKey();
    const dot = document.getElementById('aiStatusDot');
    if (dot) {
      dot.classList.toggle('is-ready', ready);
    }
    const topBtn = document.getElementById('openAiTutorBtn');
    if (topBtn) {
      topBtn.classList.toggle('has-api-key', ready && !examLocked);
      topBtn.classList.toggle('active', isOpen);
      topBtn.classList.toggle('is-exam-locked', examLocked);
      topBtn.disabled = examLocked;
      topBtn.setAttribute('aria-disabled', String(examLocked));
      topBtn.setAttribute('aria-expanded', String(isOpen));
      topBtn.title = examLocked ? 'העוזר האישי מושבת בזמן בחינה פעילה' : 'עוזר אישי (מפתח פרטי)';
    }
    if (drawerEl) {
      drawerEl.classList.toggle('has-api-key', ready);
    }
  }

  function setExamLocked(locked) {
    examLocked = Boolean(locked);
    if (examLocked) {
      hideSelectionPill();
      if (activeAbortController) {
        try { activeAbortController.abort(); } catch (e) { /* ignore */ }
        activeAbortController = null;
      }
      if (isOpen) close();
    }
    updateStatusIndicator();
  }

  // =========================================================================
  // Drawer Open / Close / Toggle
  // =========================================================================
  function openDrawer(options) {
    if (examLocked) {
      toast('העוזר האישי מושבת בזמן סימולציית בוחן פעילה');
      return;
    }
    if (!initialized) init();
    const opts = options || {};

    hideSelectionPill();

    const ctx = resolveCardContext();
    const cardChanged = ctx.cardKey !== currentCardKey;
    currentCardKey = ctx.cardKey;
    if (cardChanged) {
      activeQuote = '';
      if (pendingPrompt && pendingPrompt.cardKey !== currentCardKey) {
        pendingPrompt = null;
      }
    }

    if (opts.quote) {
      activeQuote = String(opts.quote).trim();
    }

    if (!isOpen) {
      lastFocusedBeforeOpen = document.activeElement;
    }
    isOpen = true;
    backdropEl.classList.add('open');
    drawerEl.classList.add('open');
    drawerEl.setAttribute('aria-hidden', 'false');
    updateStatusIndicator();

    renderContextBar(ctx);
    renderMessages();
    updateInputState();

    const shouldShowSetup = Boolean(opts.forceSettings) || !hasApiKey();
    setSetupMode(shouldShowSetup);

    if (opts.autoPrompt) {
      if (hasApiKey() && !opts.forceSettings) {
        sendQuestion(opts.autoPrompt, opts.quote || '');
      } else {
        pendingPrompt = { text: opts.autoPrompt, quote: opts.quote || '', cardKey: currentCardKey };
        showSetupMessage('שמור את מפתח ה-Gemini API וההסבר יופעל אוטומטית.', false);
      }
    } else if (!shouldShowSetup && promptInputEl && !isCoarsePointer()) {
      setTimeout(() => promptInputEl.focus(), 80);
    }
  }

  function openForCurrentCard(optionalSelectionText) {
    const selection = String(optionalSelectionText || '').trim();
    if (selection) {
      openDrawer({
        quote: selection,
        autoPrompt: 'הסבר לי בבקשה את הקטע המסומן בצורה ברורה וממוקדת לבוחן.'
      });
    } else {
      openDrawer({});
    }
  }

  function openSettings() {
    openDrawer({ forceSettings: true });
  }

  function close() {
    if (!initialized || !isOpen) return;
    if (drawerEl && drawerEl.contains(document.activeElement)) {
      try { document.activeElement.blur(); } catch (e) { /* ignore */ }
    }
    isOpen = false;
    backdropEl.classList.remove('open');
    drawerEl.classList.remove('open');
    drawerEl.setAttribute('aria-hidden', 'true');
    updateStatusIndicator();
    if (lastFocusedBeforeOpen && typeof lastFocusedBeforeOpen.focus === 'function' && document.contains(lastFocusedBeforeOpen)) {
      try { lastFocusedBeforeOpen.focus(); } catch (e) { /* ignore */ }
    }
    lastFocusedBeforeOpen = null;
  }

  function toggle() {
    if (isOpen) close();
    else openForCurrentCard();
  }

  // =========================================================================
  // Selection Floating Pill ("הסבר לי")
  // =========================================================================
  function hideSelectionPill() {
    currentSelectionText = '';
    if (pillEl) {
      pillEl.classList.remove('visible');
      pillEl.setAttribute('aria-hidden', 'true');
    }
  }

  function positionAndShowSelectionPill(range, text) {
    if (!pillEl || !range) return;
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      hideSelectionPill();
      return;
    }

    currentSelectionText = text;
    pillEl.classList.add('visible');
    pillEl.setAttribute('aria-hidden', 'false');

    const pillRect = pillEl.getBoundingClientRect();
    const pillW = pillRect.width || 110;
    const pillH = pillRect.height || 36;
    const margin = 10;

    // Prefer placing above selection; flip below if near top bar
    let top = rect.top - pillH - 10;
    if (top < 56) {
      top = rect.bottom + 10;
    }
    top = Math.max(margin, Math.min(window.innerHeight - pillH - margin, top));

    let left = rect.left + (rect.width / 2) - (pillW / 2);
    left = Math.max(margin, Math.min(window.innerWidth - pillW - margin, left));

    pillEl.style.top = `${Math.round(top)}px`;
    pillEl.style.left = `${Math.round(left)}px`;
  }

  function evaluateSelection() {
    // Strictly private: never show highlight-to-explain pill during active exam or without API key
    if (examLocked || isOpen || !hasApiKey()) {
      hideSelectionPill();
      return;
    }
    const sel = window.getSelection ? window.getSelection() : null;
    const text = extractCleanSelectionText(sel);
    if (text.length < MIN_SELECTION_CHARS || text.length > MAX_SELECTION_CHARS) {
      hideSelectionPill();
      return;
    }
    try {
      const range = sel.getRangeAt(0);
      positionAndShowSelectionPill(range, text);
    } catch (e) {
      hideSelectionPill();
    }
  }

  function scheduleSelectionCheck(delayMs) {
    clearTimeout(selectionDebounceTimer);
    selectionDebounceTimer = setTimeout(evaluateSelection, delayMs);
  }

  // =========================================================================
  // DOM Injection & Event Binding
  // =========================================================================
  function injectDOM() {
    // 1. Floating Selection Pill
    pillEl = document.createElement('button');
    pillEl.type = 'button';
    pillEl.id = 'aiSelectionPill';
    pillEl.className = 'ai-selection-pill';
    pillEl.setAttribute('aria-hidden', 'true');
    pillEl.setAttribute('aria-label', 'הסבר לטקסט המסומן');
    pillEl.innerHTML = `<span class="icon-slot">${iconSvg('messageCircle', 14)}</span><span>הסבר</span>`;
    document.body.appendChild(pillEl);

    // 2. Drawer Backdrop
    backdropEl = document.createElement('div');
    backdropEl.id = 'aiTutorBackdrop';
    backdropEl.className = 'ai-tutor-backdrop';
    document.body.appendChild(backdropEl);

    // 3. Mini Tutor Slide-Over Drawer
    const modelOptionsHtml = MODEL_OPTIONS
      .map(m => `<option value="${m.id}">${m.label}</option>`)
      .join('');
    const quickChipsHtml = QUICK_ACTIONS
      .map(q => `<button type="button" class="ai-chip-btn" data-ai-quick="${escapeHtml(q)}">${escapeHtml(q)}</button>`)
      .join('');

    drawerEl = document.createElement('aside');
    drawerEl.id = 'aiTutorDrawer';
    drawerEl.className = 'ai-tutor-drawer';
    drawerEl.setAttribute('role', 'dialog');
    drawerEl.setAttribute('aria-modal', 'true');
    drawerEl.setAttribute('aria-labelledby', 'aiTutorTitle');
    drawerEl.setAttribute('aria-hidden', 'true');
    drawerEl.innerHTML = `
      <header class="ai-drawer-header">
        <div class="ai-drawer-title-group">
          <span class="ai-drawer-title-icon">${iconSvg('messageCircle', 16)}</span>
          <h2 class="ai-drawer-title" id="aiTutorTitle">עוזר אישי — חדו״א 1ת</h2>
        </div>
        <div class="ai-drawer-actions">
          <button type="button" class="ai-icon-btn" id="aiSettingsToggleBtn" title="הגדרות מפתח Gemini API" aria-label="הגדרות מפתח Gemini API" aria-pressed="false">
            ${iconSvg('settings', 16)}
          </button>
          <button type="button" class="ai-icon-btn" id="aiClearChatBtn" title="ניקוי שיחה לכרטיסייה זו" aria-label="ניקוי שיחה לכרטיסייה זו">
            ${iconSvg('trash2', 16)}
          </button>
          <button type="button" class="ai-icon-btn" id="aiCloseDrawerBtn" title="סגירת עוזר אישי" aria-label="סגירת עוזר אישי">
            ${iconSvg('x', 16)}
          </button>
        </div>
      </header>

      <div class="ai-context-bar" id="aiContextBar">
        <div class="ai-context-card-row">
          <span class="ai-context-title" id="aiContextTitle">חדו״א 1ת</span>
          <span class="ai-context-badge" id="aiContextStateBadge">כללי</span>
        </div>
        <div class="ai-quote-chip hidden" id="aiQuoteChip">
          <span class="ai-quote-text" id="aiQuoteText"></span>
          <button type="button" class="ai-quote-clear" id="aiClearQuoteBtn" aria-label="הסר ציטוט מסומן">
            ${iconSvg('x', 12)}
          </button>
        </div>
      </div>

      <section class="ai-setup-panel hidden" id="aiSetupPanel" aria-label="הגדרות Gemini API">
        <p class="ai-setup-desc">הדבקת מפתח Gemini API מ-Google AI Studio להפעלת העוזר האישי והסבר על טקסט מסומן</p>
        <p class="ai-privacy-note">המפתח נשמר מקומית בדפדפן בלבד ואינו נשלח לסנכרון הענן</p>
        <a class="ai-studio-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer"><span>קבלת מפתח ב-Google AI Studio</span>${iconSvg('arrowUpRight', 13)}</a>

        <div class="ai-setup-field">
          <label class="ai-setup-label" for="aiApiKeyInput">מפתח Gemini API</label>
          <div class="ai-key-input-row">
            <input type="password" id="aiApiKeyInput" class="ai-input" dir="ltr" autocomplete="off" spellcheck="false" placeholder="AIza..." />
            <button type="button" class="ai-btn-ghost" id="aiToggleKeyVisBtn" aria-label="הצגת מפתח API">הצגה</button>
          </div>
        </div>

        <div class="ai-setup-field">
          <label class="ai-setup-label" for="aiModelSelect">מודל Gemini</label>
          <select id="aiModelSelect" class="ai-select">
            ${modelOptionsHtml}
          </select>
        </div>

        <label class="ai-setup-persist" for="aiPersistKeyCheckbox">
          <input type="checkbox" id="aiPersistKeyCheckbox" />
          <span>שמירת המפתח גם לאחר סגירת הדפדפן (לא מומלץ במחשב משותף)</span>
        </label>

        <div class="ai-setup-msg hidden" id="aiSetupMsg" role="status" aria-live="polite"></div>

        <div class="ai-setup-actions">
          <button type="button" class="ai-btn-primary" id="aiSaveKeyBtn">שמירת מפתח</button>
          <button type="button" class="ai-btn-danger hidden" id="aiRemoveKeyBtn">מחיקת מפתח</button>
        </div>
      </section>

      <div class="ai-chat-body" id="aiChatBody">
        <div class="ai-messages" id="aiMessages" aria-live="polite"></div>
        <div class="ai-quick-chips" id="aiQuickChips" aria-label="שאלות מהירות">
          ${quickChipsHtml}
        </div>
        <form class="ai-input-form" id="aiInputForm">
          <textarea id="aiPromptInput" class="ai-prompt-input" rows="1" placeholder="שאלה על הכרטיסייה" aria-label="שאלה לעוזר האישי"></textarea>
          <button type="submit" class="ai-send-btn" id="aiSendBtn" aria-label="שליחת שאלה">
            ${iconSvg('send', 16)}
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(drawerEl);

    // Cache internal DOM elements
    settingsToggleBtn = document.getElementById('aiSettingsToggleBtn');
    clearChatBtn = document.getElementById('aiClearChatBtn');
    closeDrawerBtn = document.getElementById('aiCloseDrawerBtn');
    contextTitleEl = document.getElementById('aiContextTitle');
    contextStateBadgeEl = document.getElementById('aiContextStateBadge');
    quoteChipEl = document.getElementById('aiQuoteChip');
    quoteTextEl = document.getElementById('aiQuoteText');
    clearQuoteBtn = document.getElementById('aiClearQuoteBtn');
    setupPanelEl = document.getElementById('aiSetupPanel');
    apiKeyInputEl = document.getElementById('aiApiKeyInput');
    toggleKeyVisBtn = document.getElementById('aiToggleKeyVisBtn');
    modelSelectEl = document.getElementById('aiModelSelect');
    setupMsgEl = document.getElementById('aiSetupMsg');
    saveKeyBtn = document.getElementById('aiSaveKeyBtn');
    removeKeyBtn = document.getElementById('aiRemoveKeyBtn');
    persistKeyCheckbox = document.getElementById('aiPersistKeyCheckbox');
    chatBodyEl = document.getElementById('aiChatBody');
    messagesEl = document.getElementById('aiMessages');
    quickChipsEl = document.getElementById('aiQuickChips');
    inputFormEl = document.getElementById('aiInputForm');
    promptInputEl = document.getElementById('aiPromptInput');
    sendBtnEl = document.getElementById('aiSendBtn');
  }

  function bindEvents() {
    // Top bar toggle button (if present in index.html)
    const topBtn = document.getElementById('openAiTutorBtn');
    if (topBtn) {
      topBtn.addEventListener('click', toggle);
    }

    // Backdrop & close
    backdropEl.addEventListener('click', close);
    closeDrawerBtn.addEventListener('click', close);

    // Header actions
    settingsToggleBtn.addEventListener('click', () => {
      if (isSettingsOpen && hasApiKey()) {
        setSetupMode(false);
      } else {
        setSetupMode(!isSettingsOpen);
      }
    });

    clearChatBtn.addEventListener('click', clearCurrentConversation);

    clearQuoteBtn.addEventListener('click', () => {
      activeQuote = '';
      renderContextBar(resolveCardContext());
    });

    // Settings panel controls
    toggleKeyVisBtn.addEventListener('click', () => {
      const showing = apiKeyInputEl.type === 'text';
      apiKeyInputEl.type = showing ? 'password' : 'text';
      toggleKeyVisBtn.textContent = showing ? 'הצגה' : 'הסתרה';
      toggleKeyVisBtn.setAttribute('aria-label', showing ? 'הצגת מפתח API' : 'הסתרת מפתח API');
    });

    saveKeyBtn.addEventListener('click', () => {
      const keyVal = apiKeyInputEl.value.trim();
      const modelVal = modelSelectEl.value;
      if (keyVal.length < 10) {
        showSetupMessage('יש להדביק מפתח Gemini API תקין', false);
        return;
      }
      const persistLocally = Boolean(persistKeyCheckbox && persistKeyCheckbox.checked);
      setApiKey(keyVal, persistLocally);
      setSelectedModel(modelVal);
      showSetupMessage('', false);
      setSetupMode(false);
      toast(persistLocally ? 'מפתח ה-Gemini נשמר מקומית במכשיר' : 'מפתח ה-Gemini נשמר לסשן הנוכחי בלבד');

      if (pendingPrompt && (!pendingPrompt.cardKey || pendingPrompt.cardKey === currentCardKey)) {
        const queued = pendingPrompt;
        pendingPrompt = null;
        sendQuestion(queued.text, queued.quote);
      } else {
        pendingPrompt = null;
        if (promptInputEl && !isCoarsePointer()) {
          promptInputEl.focus();
        }
      }
    });

    removeKeyBtn.addEventListener('click', () => {
      setApiKey('');
      pendingPrompt = null;
      hideSelectionPill();
      apiKeyInputEl.value = '';
      setSetupMode(true);
      showSetupMessage('המפתח נמחק מהמכשיר. העוזר האישי נעול עד להזנת מפתח חדש.', true);
      toast('מפתח ה-Gemini נמחק');
    });

    apiKeyInputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveKeyBtn.click();
      }
    });

    // Quick action chips
    quickChipsEl.querySelectorAll('.ai-chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const prompt = btn.getAttribute('data-ai-quick');
        if (prompt) sendQuestion(prompt);
      });
    });

    // Composer form & Enter handling
    promptInputEl.addEventListener('input', autoResizePromptInput);
    promptInputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        const text = promptInputEl.value.trim();
        if (text) sendQuestion(text);
      }
    });

    inputFormEl.addEventListener('submit', e => {
      e.preventDefault();
      const text = promptInputEl.value.trim();
      if (text) sendQuestion(text);
    });

    // Isolate all keyboard events inside the drawer so DeckEngine shortcuts never fire
    drawerEl.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      e.stopPropagation();
    });

    // Global Escape closes drawer even if focus is outside drawer
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        close();
      }
    });

    // Selection pill interactions (prevent mousedown/pointerdown from clearing text selection)
    const preventClear = e => {
      e.preventDefault();
      e.stopPropagation();
    };
    pillEl.addEventListener('mousedown', preventClear);
    pillEl.addEventListener('pointerdown', preventClear);
    pillEl.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const snippet = currentSelectionText;
      hideSelectionPill();
      try {
        const sel = window.getSelection();
        if (sel && sel.removeAllRanges) sel.removeAllRanges();
      } catch (err) { /* ignore */ }
      if (snippet) {
        openForCurrentCard(snippet);
      }
    });

    document.addEventListener('keydown', e => {
      if (!isOpen || !drawerEl) return;
      if (e.key === 'Tab') {
        const focusables = Array.from(drawerEl.querySelectorAll(
          'button:not([disabled]):not(.hidden), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )).filter(el => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Selection listeners inside #cardStage / #dailyCardStage (desktop + mobile/iPad)
    document.addEventListener('mouseup', () => scheduleSelectionCheck(20));
    document.addEventListener('keyup', () => scheduleSelectionCheck(60));
    document.addEventListener('selectionchange', () => scheduleSelectionCheck(150));

    // Hide pill on scroll or click outside
    window.addEventListener('scroll', () => {
      if (pillEl && pillEl.classList.contains('visible')) {
        hideSelectionPill();
      }
    }, { passive: true });

    document.addEventListener('mousedown', e => {
      if (pillEl && pillEl.classList.contains('visible') && !pillEl.contains(e.target)) {
        // Delay slightly so mouseup re-evaluates if user is starting a new drag selection
        setTimeout(() => {
          const sel = window.getSelection ? window.getSelection() : null;
          if (!sel || sel.isCollapsed) hideSelectionPill();
        }, 0);
      }
    });
  }

  function init() {
    if (initialized) {
      updateStatusIndicator();
      return;
    }
    initialized = true;
    injectDOM();
    bindEvents();
    updateStatusIndicator();
  }

  window.CalcAITutor = {
    init,
    openForCurrentCard,
    openSettings,
    close,
    toggle,
    setCardContext,
    setExamLocked,
    updateStatusIndicator,
    hasApiKey
  };
})();
