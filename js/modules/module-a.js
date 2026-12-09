// =========================================================================
// Module A Descriptor: Theorems & Definitions (44) + Toolbox by Goal (12) + Killer Counterexamples (8)
// Supports: Dual/Mirror Pairs with independent checkboxes, 100% Local Progressive Recall, 1-to-1 Counterexamples
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;
  const { showToast } = window.CalcUtils;

  let mathPadOpen = false;
  let activeMathTab = 'basic';

  const MATH_PAD_TABS = [
    {
      id: 'basic',
      label: 'בסיסי',
      keys: [
        { tex: 'a_n', mf: 'a_n', fallback: 'aₙ', insert: 'aₙ', title: 'איבר כללי בסדרה' },
        { tex: 'b_n', mf: 'b_n', fallback: 'bₙ', insert: 'bₙ', title: 'סדרה שנייה' },
        { tex: '\\lvert\\square\\rvert', mf: '\\lvert #? \\rvert', fallback: '|□|', insert: '||', cursorOffset: 1, title: 'ערך מוחלט' },
        { tex: '\\square^n', mf: '#@^n', fallback: '□ⁿ', insert: 'ⁿ', title: 'חזקה n-ית' },
        { tex: '\\sqrt[n]{\\square}', mf: '\\sqrt[n]{#?}', fallback: 'ⁿ√□', insert: 'ⁿ√()', cursorOffset: 3, title: 'שורש n-י' },
        { tex: '\\tfrac{1}{n}', mf: '\\frac{1}{n}', fallback: '1/n', insert: '¹⁄ₙ', title: '1 חלקי n' },
        { tex: '\\to', mf: '\\to ', fallback: '→', insert: '→', title: 'שואף ל-' },
        { tex: '\\infty', mf: '\\infty ', fallback: '∞', insert: '∞', title: 'אינסוף' },
        { tex: '\\le', mf: '\\le ', fallback: '≤', insert: '≤', title: 'קטן או שווה' },
        { tex: '\\ge', mf: '\\ge ', fallback: '≥', insert: '≥', title: 'גדול או שווה' },
        { tex: '\\ne', mf: '\\ne ', fallback: '≠', insert: '≠', title: 'שונה מ-' },
        { tex: '\\varepsilon', mf: '\\varepsilon ', fallback: 'ε', insert: 'ε', title: 'אפסילון' }
      ]
    },
    {
      id: 'sequences',
      label: 'סדרות וגבולות',
      keys: [
        { tex: 'a_{n+1}', mf: 'a_{n+1}', fallback: 'aₙ₊₁', insert: 'aₙ₊₁', title: 'איבר עוקב' },
        { tex: 'a_{n-1}', mf: 'a_{n-1}', fallback: 'aₙ₋₁', insert: 'aₙ₋₁', title: 'איבר קודם' },
        { tex: 'a_{n_k}', mf: 'a_{n_k}', fallback: 'aₙₖ', insert: 'aₙₖ', title: 'תת-סדרה' },
        { tex: 'a_{2k}', mf: 'a_{2k}', fallback: 'a₂ₖ', insert: 'a₂ₖ', title: 'תת-סדרה זוגית' },
        { tex: '(-1)^n', mf: '(-1)^n', fallback: '(-1)ⁿ', insert: '(-1)ⁿ', title: 'סימן מתחלף' },
        { tex: '1+\\tfrac{1}{n}', mf: '1+\\frac{1}{n}', fallback: '1+1/n', insert: '1+¹⁄ₙ', title: 'סדרת אוילר' },
        { tex: '\\lim', mf: '\\lim ', fallback: 'lim', insert: 'lim ', title: 'גבול' },
        { tex: '\\limsup', mf: '\\limsup ', fallback: 'lim sup', insert: 'limsup ', title: 'גבול עליון' },
        { tex: '\\liminf', mf: '\\liminf ', fallback: 'lim inf', insert: 'liminf ', title: 'גבול תחתון' },
        { tex: '\\sup', mf: '\\sup ', fallback: 'sup', insert: 'sup ', title: 'סופרמום' },
        { tex: '\\inf', mf: '\\inf ', fallback: 'inf', insert: 'inf ', title: 'אינפימום' },
        { tex: '\\sqrt{\\square}', mf: '\\sqrt{#?}', fallback: '√□', insert: '√()', cursorOffset: 2, title: 'שורש ריבועי' }
      ]
    },
    {
      id: 'logic',
      label: 'לוגיקה וקבוצות',
      keys: [
        { tex: '\\Rightarrow', mf: '\\Rightarrow ', fallback: '⇒', insert: '⇒', title: 'גורר' },
        { tex: '\\Leftrightarrow', mf: '\\Leftrightarrow ', fallback: '⇔', insert: '⇔', title: 'אם ורק אם' },
        { tex: '\\in', mf: '\\in ', fallback: '∈', insert: '∈', title: 'שייך ל-' },
        { tex: '\\pm', mf: '\\pm ', fallback: '±', insert: '±', title: 'פלוס-מינוס' },
        { tex: '\\forall', mf: '\\forall ', fallback: '∀', insert: '∀', title: 'לכל' },
        { tex: '\\exists', mf: '\\exists ', fallback: '∃', insert: '∃', title: 'קיים' },
        { tex: '(\\square,\\,\\square)', mf: '(#?,#?)', fallback: '(□,□)', insert: '(,)', cursorOffset: 1, title: 'קטע פתוח / זוג' },
        { tex: '\\{\\square\\}', mf: '\\{#?\\}', fallback: '{□}', insert: '{}', cursorOffset: 1, title: 'קבוצה' },
        { tex: '\\tfrac{\\square}{\\square}', mf: '\\frac{#@}{#?}', fallback: '□/□', insert: '/', title: 'שבר' },
        { tex: 'q^n', mf: 'q^n', fallback: 'qⁿ', insert: 'qⁿ', title: 'סדרה הנדסית' },
        { tex: '2^n', mf: '2^n', fallback: '2ⁿ', insert: '2ⁿ', title: 'חזקת 2' },
        { tex: 'x_n', mf: 'x_n', fallback: 'xₙ', insert: 'xₙ', title: 'סדרה x_n' }
      ]
    }
  ];

  function renderMathKeyLabel(k) {
    if (window.katex && typeof window.katex.renderToString === 'function' && k.tex) {
      try {
        return window.katex.renderToString(k.tex, { throwOnError: false, displayMode: false });
      } catch (err) {
        return escapeHtml(k.fallback || k.insert);
      }
    }
    return escapeHtml(k.fallback || k.insert);
  }

  function renderMathGridButtons(keys) {
    return (keys || []).map(k => `
      <button
        type="button"
        class="recall-math-key"
        dir="ltr"
        data-insert="${escapeHtml(k.insert)}"
        ${typeof k.cursorOffset === 'number' ? `data-cursor-offset="${k.cursorOffset}"` : ''}
        title="${escapeHtml(k.title || '')}"
      >${renderMathKeyLabel(k)}</button>
    `).join('');
  }

  function getData() {
    return window.CalcData.modA;
  }

  // Flatten card.items into checkable units (normal item = 1 unit, dual mirror item = 2 independent units)
  function getCheckableUnits(card) {
    const units = [];
    let idx = 0;
    (card.items || []).forEach((item, itemIdx) => {
      if (item.dual) {
        units.push({
          unitIdx: idx++,
          itemIdx,
          side: 'right',
          data: item.right
        });
        units.push({
          unitIdx: idx++,
          itemIdx,
          side: 'left',
          data: item.left
        });
      } else {
        units.push({
          unitIdx: idx++,
          itemIdx,
          side: null,
          data: item
        });
      }
    });
    return units;
  }

  function renderUnitInner(u) {
    const labelHTML = u.label ? `<span class="stmt-label">${u.label}</span>` : '';
    const textHTML = u.text ? `<div class="stmt-text">${u.text}</div>` : '';
    const eqHTML = u.eq ? `<div class="stmt-eq" dir="ltr">$$${u.eq}$$</div>` : '';
    const noteHTML = u.note ? `<div class="stmt-note">${u.note}</div>` : '';
    return `${labelHTML}${textHTML}${eqHTML}${noteHTML}`;
  }

  function renderUserNotesStrip(st) {
    const unmatched = (st.extra.userRecallLog || []).filter(e => !e.matched);
    if (unmatched.length === 0) return '';
    const pills = unmatched.map(e => `<span class="recall-note-pill">${escapeHtml(e.text)}</span>`).join('');
    return `
      <div class="recall-selfcheck-strip">
        <span class="recall-selfcheck-label">מה שכתבת (להשוואה וסימון עצמי ✓):</span>
        <div class="recall-selfcheck-pills">${pills}</div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const PREVIEW_SUPER_MAP = {
    '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
    '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
    '⁺': '+', '⁻': '-', 'ⁿ': 'n'
  };
  const PREVIEW_SUB_MAP = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '₊': '+', '₋': '-', 'ₙ': 'n', 'ₖ': 'k'
  };

  const PREVIEW_VULGAR_MAP = {
    '½': '1/2', '⅓': '1/3', '¼': '1/4', '⅔': '2/3', '¾': '3/4'
  };

  function convertPreviewFractions(latex) {
    const atom = '(?:\\\\[a-zA-Z]+(?:\\{[^}]*\\})*|[a-zA-Z0-9]+(?:_\\{[^}]*\\}|_[a-zA-Z0-9]|\\^\\{[^}]*\\}|\\^[a-zA-Z0-9])*|\\([^()]+\\))';
    const fracRe = new RegExp(`(${atom})\\s*\\/\\s*(${atom})`, 'g');
    const unwrap = s => (s.startsWith('(') && s.endsWith(')') ? s.slice(1, -1) : s);
    let out = latex;
    for (let i = 0; i < 2; i++) {
      const next = out.replace(fracRe, (_, num, den) => `\\frac{${unwrap(num)}}{${unwrap(den)}}`);
      if (next === out) break;
      out = next;
    }
    return out;
  }

  function toPreviewLatex(expr) {
    let s = stripBidi(expr).trim();
    if (!s) return '';
    s = s
      .replace(/[½⅓¼⅔¾]/g, ch => PREVIEW_VULGAR_MAP[ch] || ch)
      .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+)⁄([₀₁₂₃₄₅₆₇₈₉ₙₖ]+)/g, (_, num, den) => {
        const n = Array.from(num).map(c => PREVIEW_SUPER_MAP[c] || c).join('');
        const d = Array.from(den).map(c => PREVIEW_SUB_MAP[c] || c).join('');
        return `${n}/${d}`;
      })
      .replace(/⁄/g, '/')
      .replace(/ⁿ√\(([^)]+)\)/g, '\\sqrt[n]{$1}')
      .replace(/ⁿ√([a-zA-Z0-9]+)/g, '\\sqrt[n]{$1}')
      .replace(/ⁿ√/g, '\\sqrt[n]{\\phantom{x}}')
      .replace(/ₙₖ/g, '_{n_k}')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ]+/g, m => `^{${Array.from(m).map(c => PREVIEW_SUPER_MAP[c] || c).join('')}}`)
      .replace(/[₀₁₂₃₄₅₆₇₈₉₊₋ₙₖ]+/g, m => `_{${Array.from(m).map(c => PREVIEW_SUB_MAP[c] || c).join('')}}`)
      .replace(/≥/g, '\\ge ')
      .replace(/>=/g, '\\ge ')
      .replace(/≤/g, '\\le ')
      .replace(/<=/g, '\\le ')
      .replace(/≠/g, '\\ne ')
      .replace(/!=/g, '\\ne ')
      .replace(/<=>|⇔/g, '\\iff ')
      .replace(/=>|⇒/g, '\\implies ')
      .replace(/→|->/g, '\\to ')
      .replace(/∈/g, '\\in ')
      .replace(/±/g, '\\pm ')
      .replace(/∀/g, '\\forall ')
      .replace(/∃/g, '\\exists ')
      .replace(/∞/g, '\\infty ')
      .replace(/1\^inf(?![a-zA-Z])/g, '1^{\\infty}')
      .replace(/1\/inf(?![a-zA-Z])/g, '1/\\infty ')
      .replace(/(?<![a-zA-Z])inf-inf(?![a-zA-Z])/g, '\\infty-\\infty ')
      .replace(/\\to\s*([+-])?inf(?![a-zA-Z])/g, '\\to $1\\infty ')
      .replace(/[εϵ]|\beps\b/g, '\\varepsilon ')
      .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
      .replace(/√([a-zA-Z0-9]+)/g, '\\sqrt{$1}')
      .replace(/\blimsup\b/g, '\\limsup ')
      .replace(/\bliminf\b/g, '\\liminf ')
      .replace(/\^([a-zA-Z0-9+-]{2,})/g, '^{$1}')
      .replace(/_([a-zA-Z0-9+-]{2,})/g, '_{$1}');
    s = convertPreviewFractions(s);
    return s;
  }

  function formatRecallPreviewHTML(raw) {
    const str = stripBidi(raw);
    const mathRunRe = /[a-zA-Z0-9^_\\/|()\[\]{}<>=≥≤≠∞εϵ√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾→⇒⇔∈∀∃±+\-.*,]+(?:\s+[a-zA-Z0-9^_\\/|()\[\]{}<>=≥≤≠∞εϵ√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾→⇒⇔∈∀∃±+\-.*,]+)*/g;
    let out = '';
    let lastIdx = 0;
    let m;

    while ((m = mathRunRe.exec(str)) !== null) {
      let chunk = m[0];
      let trailing = '';
      const trailMatch = chunk.match(/([,.\s]+)$/);
      if (trailMatch) {
        trailing = trailMatch[1];
        chunk = chunk.slice(0, -trailing.length);
      }
      const hasRealMath = /[a-zA-Z0-9≥≤≠∞εϵ√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾→⇒⇔∈∀∃±^_\\/<>=|]/.test(chunk);
      if (!hasRealMath) continue;

      if (m.index > lastIdx) {
        out += escapeHtml(str.slice(lastIdx, m.index));
      }

      const latex = toPreviewLatex(chunk);
      if (window.katex && typeof window.katex.renderToString === 'function') {
        try {
          const rendered = window.katex.renderToString(latex, { throwOnError: false, displayMode: false });
          out += `<span class="math-inline" dir="ltr">${rendered}</span>`;
        } catch (err) {
          out += `<span class="math-inline" dir="ltr">${escapeHtml(chunk)}</span>`;
        }
      } else {
        out += `<span class="math-inline" dir="ltr">${escapeHtml(chunk)}</span>`;
      }
      if (trailing) out += escapeHtml(trailing);
      lastIdx = m.index + m[0].length;
    }

    if (lastIdx < str.length) {
      out += escapeHtml(str.slice(lastIdx));
    }
    return out;
  }

  const AUTO_SUPER_MAP = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', 'n': 'ⁿ'
  };
  const AUTO_SUB_MAP = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', 'n': 'ₙ', 'k': 'ₖ'
  };

  const LRI = '\u2066';
  const PDI = '\u2069';
  const BIDI_STRIP_RE = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

  function stripBidi(str) {
    return String(str || '').replace(BIDI_STRIP_RE, '');
  }

  function isolateMixedMathRuns(str) {
    const clean = stripBidi(str);
    if (!/[\u05D0-\u05EA]/.test(clean)) return clean;
    const mathRunRe = /[a-zA-Z0-9^_\\/|()\[\]{}<>=≥≤≠∞εϵ√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾→⇒⇔∈∀∃±+\-.*]+(?:\s+[a-zA-Z0-9^_\\/|()\[\]{}<>=≥≤≠∞εϵ√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾→⇒⇔∈∀∃±+\-.*]+)*/g;
    return clean.replace(mathRunRe, chunk => {
      if (!/[a-zA-Z0-9≥≤≠∞εϵ√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾→⇒⇔∈∀∃±^_\\/<>=|]/.test(chunk)) {
        return chunk;
      }
      return `${LRI}${chunk}${PDI}`;
    });
  }

  function transformDesmosShorthand(str) {
    return stripBidi(str)
      .replace(/<=>/g, '⇔')
      .replace(/=>/g, '⇒')
      .replace(/->/g, '→')
      .replace(/>=/g, '≥')
      .replace(/<=/g, '≤')
      .replace(/!=/g, '≠')
      .replace(/\+-/g, '±')
      .replace(/(?<![a-zA-Z])\\?infty(?![a-zA-Z])/g, '∞')
      .replace(/(?<![a-zA-Z])\\?epsilon(?![a-zA-Z])/g, 'ε')
      .replace(/(?<![a-zA-Z])\\?sqrt\(/g, '√(')
      .replace(/\^\{([0-9n+-]+)\}/g, (_, inner) => Array.from(inner).map(c => AUTO_SUPER_MAP[c] || c).join(''))
      .replace(/\^-([0-9n])/g, (_, ch) => `⁻${AUTO_SUPER_MAP[ch] || ch}`)
      .replace(/\^([0-9n])/g, (_, ch) => AUTO_SUPER_MAP[ch] || `^${ch}`)
      .replace(/_\{n_k\}/g, 'ₙₖ')
      .replace(/_\{([0-9nk+-]+)\}/g, (_, inner) => Array.from(inner).map(c => AUTO_SUB_MAP[c] || c).join(''))
      .replace(/_([0-9nk])/g, (_, ch) => AUTO_SUB_MAP[ch] || `_${ch}`)
      .replace(/(?<![a-zA-Z0-9_])([0-9]+|n)\/([0-9]+|[nk])(?![a-zA-Z0-9_])/g, (_, num, den) => {
        const supNum = Array.from(num).map(c => AUTO_SUPER_MAP[c] || c).join('');
        const subDen = Array.from(den).map(c => AUTO_SUB_MAP[c] || c).join('');
        return `${supNum}⁄${subDen}`;
      });
  }

  function applyDesmosAutoFormat(inputEl) {
    if (!inputEl) return;
    const val = inputEl.value;
    if (!val) return;
    const pos = typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : val.length;
    const end = typeof inputEl.selectionEnd === 'number' ? inputEl.selectionEnd : pos;
    if (pos !== end) return;

    const beforeRaw = val.slice(0, pos);
    const afterRaw = val.slice(pos);
    const cleanBefore = transformDesmosShorthand(beforeRaw);
    const cleanAfter = stripBidi(afterRaw);
    const combinedClean = cleanBefore + cleanAfter;
    const caretInClean = cleanBefore.length;

    const nextVal = isolateMixedMathRuns(combinedClean);
    if (nextVal === val) return;

    let nextPos = 0;
    let seenClean = 0;
    while (nextPos < nextVal.length && seenClean < caretInClean) {
      if (nextVal[nextPos] !== LRI && nextVal[nextPos] !== PDI) {
        seenClean++;
      }
      nextPos++;
    }

    inputEl.value = nextVal;
    if (typeof inputEl.setSelectionRange === 'function') {
      inputEl.setSelectionRange(nextPos, nextPos);
    }
  }

  function syncRecallInputState(inputEl, previewEl) {
    if (!inputEl) return;
    const val = stripBidi(inputEl.value || '');
    const hasHebrew = /[\u05D0-\u05EA]/.test(val);
    const hasMathOrLatin = /[a-zA-Z0-9^/<>=|()\[\]≥≤≠∞εϵ√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾→⇒⇔∈∀∃±]/.test(val);

    const useLtr = val.trim() !== '' && !hasHebrew && hasMathOrLatin;

    inputEl.setAttribute('dir', useLtr ? 'ltr' : 'rtl');
    inputEl.classList.toggle('is-ltr', useLtr);

    if (!previewEl) return;
    const bodyEl = previewEl.querySelector('#recallLivePreviewBody');
    const shouldPreview = val.trim().length > 0 && (
      (hasHebrew && hasMathOrLatin) ||
      (!hasHebrew && /[\^_\\√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾≥≤≠∞εϵ→⇒⇔∈∀∃±/=<>|]/.test(val))
    );

    if (shouldPreview && bodyEl) {
      bodyEl.setAttribute('dir', useLtr ? 'ltr' : 'rtl');
      bodyEl.innerHTML = formatRecallPreviewHTML(val);
      previewEl.classList.remove('hidden');
    } else {
      previewEl.classList.add('hidden');
      if (bodyEl) bodyEl.innerHTML = '';
    }
  }

  function getRecallSlotsForCard(card, mode) {
    if (mode === 'mode1') {
      return getCheckableUnits(card).map(u => ({
        id: u.unitIdx,
        label: u.data.label || '',
        text: u.data.text || '',
        eq: u.data.eq || '',
        keywords: u.data.keywords || []
      }));
    }
    if (mode === 'mode2') {
      return (card.tools || []).map((t, idx) => ({
        id: idx,
        label: t.name || '',
        text: `${t.formula || ''} ${t.when || ''}`,
        keywords: t.keywords || []
      }));
    }
    return [];
  }

  function ensureCardSnapshot(card, st) {
    if (!card || !st || st.mode === 'mode3') return;
    if (st.extra.snapshotCardId === card.id) return;
    const total = st.mode === 'mode1'
      ? getCheckableUnits(card).length
      : (card.tools || []).length;
    st.extra.snapshotCardId = card.id;
    if (total <= 1) {
      st.extra.prevSubMastery = new Set();
      st.extra.hadPartialPrev = false;
      return;
    }
    const valid = (st.subMasteryMap[card.id] || []).filter(i => i >= 0 && i < total);
    st.extra.prevSubMastery = new Set(valid);
    st.extra.hadPartialPrev = valid.length > 0 && valid.length < total;
  }

  function getSessionUnlockedSet(card, st) {
    if (st.mode === 'mode3') {
      return new Set();
    }
    return st.mode === 'mode1' ? st.extra.unlockedUnits : st.extra.recalledTools;
  }

  function getSubHistoryMeta(idx, checked, prevSet, hadPartialPrev) {
    if (!hadPartialPrev) return { rowClass: '', badgeHTML: '' };
    if (!prevSet.has(idx) && !checked) {
      return {
        rowClass: 'is-prev-missing',
        badgeHTML: '<span class="sub-history-tag is-prev-missing">חסר בעבר</span>'
      };
    }
    if (!prevSet.has(idx) && checked) {
      return {
        rowClass: 'is-gap-closed',
        badgeHTML: '<span class="sub-history-tag is-gap-closed">נסגר הפער ✓</span>'
      };
    }
    if (prevSet.has(idx) && !checked) {
      return {
        rowClass: 'is-prev-known',
        badgeHTML: '<span class="sub-history-tag is-prev-known">ידעת בעבר</span>'
      };
    }
    return { rowClass: '', badgeHTML: '' };
  }

  function getNextUnhintedLockedSlotId(card, st) {
    ensureCardSnapshot(card, st);
    const sessionSet = getSessionUnlockedSet(card, st);
    const slots = getRecallSlotsForCard(card, st.mode);
    if (st.extra.hadPartialPrev) {
      for (const s of slots) {
        if (!sessionSet.has(s.id) && !st.extra.hintedSlotIds.has(s.id) && !st.extra.prevSubMastery.has(s.id)) {
          return s.id;
        }
      }
    }
    for (const s of slots) {
      if (!sessionSet.has(s.id) && !st.extra.hintedSlotIds.has(s.id)) {
        return s.id;
      }
    }
    return null;
  }

  function triggerHint(card, st) {
    if (st.mode === 'mode1') {
      if (st.extra.hintLevel === 0 && card.trigger) {
        st.extra.hintLevel = 1;
      } else {
        const nextId = getNextUnhintedLockedSlotId(card, st);
        if (nextId !== null) st.extra.hintedSlotIds.add(nextId);
        st.extra.hintLevel++;
      }
    } else if (st.mode === 'mode2') {
      const nextId = getNextUnhintedLockedSlotId(card, st);
      if (nextId !== null) st.extra.hintedSlotIds.add(nextId);
      st.extra.hintLevel++;
    }
  }

  function getHintButtonInfo(card, st) {
    const sessionSet = getSessionUnlockedSet(card, st);
    if (st.mode === 'mode2') {
      const tools = card.tools || [];
      const remaining = tools.filter((_, idx) => !sessionSet.has(idx) && !st.extra.hintedSlotIds.has(idx)).length;
      const shown = Array.from(st.extra.hintedSlotIds).filter(idx => !sessionSet.has(idx)).length;
      const disabled = remaining === 0;
      const label = disabled
        ? (shown > 0 ? 'כל הרמזים הוצגו' : 'רמז')
        : (shown > 0 ? `עוד רמז (${shown})` : 'רמז');
      return { disabled, label };
    }
    // mode1
    const units = getCheckableUnits(card);
    const remaining = units.length > 1
      ? units.filter(u => !sessionSet.has(u.unitIdx) && !st.extra.hintedSlotIds.has(u.unitIdx)).length
      : 0;
    const hasTrigger = Boolean(card.trigger);
    const triggerShown = st.extra.hintLevel > 0 && hasTrigger;
    const disabled = (!hasTrigger || triggerShown) && remaining === 0;
    let label = 'רמז';
    if (disabled) {
      label = units.length > 1 ? 'כל הרמזים הוצגו' : 'רמז הוצג';
    } else if (!hasTrigger || triggerShown) {
      label = 'רמז לסעיף הבא';
    }
    return { disabled, label };
  }

  function renderRecallPanel(card, st) {
    if (st.extra.revealed || !window.CalcRecallMatcher) return '';

    ensureCardSnapshot(card, st);
    const prevSet = st.extra.prevSubMastery;
    const hadPartialPrev = st.extra.hadPartialPrev;
    const sessionSet = getSessionUnlockedSet(card, st);

    let heading = '';
    let placeholder = '';
    let progressText = '';
    let unlockedHTML = '';
    let progressBarHTML = '';
    let peekDrawerHTML = '';
    let hasUnrecalledPrev = false;

    const activeTabObj = MATH_PAD_TABS.find(t => t.id === activeMathTab) || MATH_PAD_TABS[0];

    const mathBarHTML = `
      <div class="recall-math-pad ${mathPadOpen ? '' : 'hidden'}" id="recallMathTray" aria-label="מקלדת סימנים מתמטיים">
        <div class="recall-math-pad-head">
          <div class="recall-math-tabs" role="tablist" aria-label="קטגוריות סימנים">
            ${MATH_PAD_TABS.map(tab => `
              <button
                type="button"
                role="tab"
                class="recall-math-tab ${tab.id === activeTabObj.id ? 'active' : ''}"
                data-math-tab="${tab.id}"
                aria-selected="${tab.id === activeTabObj.id}"
              >${tab.label}</button>
            `).join('')}
          </div>
        </div>
        <div class="recall-math-grid" id="recallMathGrid" dir="ltr">
          ${renderMathGridButtons(activeTabObj.keys)}
        </div>
      </div>
    `;

    if (st.mode === 'mode1') {
      const units = getCheckableUnits(card);
      const total = units.length;
      const missingCount = hadPartialPrev ? Math.max(0, total - prevSet.size) : 0;

      heading = hadPartialPrev
        ? `שליפה מלאה · פעם קודמת ${prevSet.size}/${total} (${missingCount === 1 ? 'סעיף 1 להשלמה' : `${missingCount} סעיפים להשלמה`})`
        : 'שליפה אקטיבית';
      placeholder = total > 1
        ? 'הקלד שם תנאי, תכונה או מילת מפתח (אפשר כמה בפסיקים)...'
        : 'הקלד רעיון מרכזי או נוסחה...';
      progressText = `${sessionSet.size} / ${total}`;

      if (total > 1) {
        const segsHTML = units.map((u, idx) => {
          const isUnlocked = sessionSet.has(u.unitIdx);
          const wasPrevKnown = prevSet.has(u.unitIdx);
          if (isUnlocked) {
            const gapClosed = hadPartialPrev && !wasPrevKnown;
            return `<span class="recall-seg is-unlocked ${gapClosed ? 'is-gap-closed' : ''}" title="סעיף ${idx + 1} — ${gapClosed ? 'נשלף הפעם (נסגר הפער!) ✓' : 'נשלף ✓'}"></span>`;
          }
          if (hadPartialPrev && !wasPrevKnown) {
            return `<span class="recall-seg is-prev-missing" title="סעיף ${idx + 1} — חסר בפעם הקודמת"></span>`;
          }
          if (hadPartialPrev && wasPrevKnown) {
            return `<span class="recall-seg is-locked is-prev-known" title="סעיף ${idx + 1} — ידעת בעבר, טרם נשלף הפעם"></span>`;
          }
          return `<span class="recall-seg is-locked" title="סעיף ${idx + 1} — טרם נשלף"></span>`;
        }).join('');

        progressBarHTML = `<div class="recall-segments" aria-label="התקדמות סעיפים">${segsHTML}</div>`;
      }

      if (sessionSet.size > 0) {
        unlockedHTML = `
          <div class="recall-unlocked-list">
            ${units.filter(u => sessionSet.has(u.unitIdx)).map(u => {
              const gapClosed = hadPartialPrev && !prevSet.has(u.unitIdx);
              return `
                <div class="stmt-row selectable checked recall-unlocked-item ${gapClosed ? 'is-gap-closed' : ''}">
                  <span class="stmt-check" aria-hidden="true">${window.CalcIcons.svg('check', { size: 13 })}</span>
                  <div class="stmt-row-body">
                    ${gapClosed ? '<div class="sub-history-slot"><span class="sub-history-tag is-gap-closed">נסגר הפער ✓</span></div>' : ''}
                    ${renderUnitInner(u.data)}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }

      const unrecalledPrev = hadPartialPrev
        ? units.filter(u => prevSet.has(u.unitIdx) && !sessionSet.has(u.unitIdx))
        : [];
      hasUnrecalledPrev = unrecalledPrev.length > 0;
      if (st.extra.peekPrevMastered && hasUnrecalledPrev) {
        peekDrawerHTML = `
          <div class="recall-peek-drawer">
            <div class="recall-peek-head">הצצה — סעיפים ששלטת בפעם הקודמת (לא נספרים כשליפה הפעם)</div>
            <div class="recall-unlocked-list">
              ${unrecalledPrev.map(u => `
                <div class="stmt-row recall-peek-item">
                  <div class="stmt-row-body">${renderUnitInner(u.data)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
    } else if (st.mode === 'mode2') {
      const tools = card.tools || [];
      const total = tools.length;
      const missingCount = hadPartialPrev ? Math.max(0, total - prevSet.size) : 0;

      heading = hadPartialPrev
        ? `שליפה מלאה · פעם קודמת ${prevSet.size}/${total} (${missingCount === 1 ? 'כלי 1 להשלמה' : `${missingCount} כלים להשלמה`})`
        : 'שלוף כלים מהזיכרון';
      placeholder = 'הקלד שם כלי / משפט (למשל: קושי, סנדוויץ׳, מונוטונית)...';
      progressText = `${sessionSet.size} / ${total}`;

      if (total > 1) {
        const segsHTML = tools.map((_, idx) => {
          const isUnlocked = sessionSet.has(idx);
          const wasPrevKnown = prevSet.has(idx);
          if (isUnlocked) {
            const gapClosed = hadPartialPrev && !wasPrevKnown;
            return `<span class="recall-seg is-unlocked ${gapClosed ? 'is-gap-closed' : ''}" title="כלי ${idx + 1} — ${gapClosed ? 'נשלף הפעם (נסגר הפער!) ✓' : 'נשלף ✓'}"></span>`;
          }
          if (hadPartialPrev && !wasPrevKnown) {
            return `<span class="recall-seg is-prev-missing" title="כלי ${idx + 1} — חסר בפעם הקודמת"></span>`;
          }
          if (hadPartialPrev && wasPrevKnown) {
            return `<span class="recall-seg is-locked is-prev-known" title="כלי ${idx + 1} — ידעת בעבר, טרם נשלף הפעם"></span>`;
          }
          return `<span class="recall-seg is-locked" title="כלי ${idx + 1} — טרם נשלף"></span>`;
        }).join('');

        progressBarHTML = `<div class="recall-segments" aria-label="התקדמות כלים">${segsHTML}</div>`;
      }

      if (sessionSet.size > 0) {
        unlockedHTML = `
          <div class="recall-unlocked-list">
            ${tools.map((tool, idx) => {
              if (!sessionSet.has(idx)) return '';
              const gapClosed = hadPartialPrev && !prevSet.has(idx);
              return `
                <div class="tool-row checked recall-unlocked-item ${gapClosed ? 'is-gap-closed' : ''}" aria-label="כלי שנשלף">
                  <span class="tool-checkbox" aria-hidden="true">${window.CalcIcons.svg('check', { size: 13 })}</span>
                  <div class="tool-content">
                    <div class="tool-head-row">
                      <div class="tool-name">${tool.name}</div>
                      ${gapClosed ? '<span class="sub-history-tag is-gap-closed">נסגר הפער ✓</span>' : ''}
                    </div>
                    <div class="tool-formula">${tool.formula}</div>
                    <div class="tool-when">${tool.when}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }

      const unrecalledPrev = hadPartialPrev
        ? tools.map((tool, idx) => ({ tool, idx })).filter(item => prevSet.has(item.idx) && !sessionSet.has(item.idx))
        : [];
      hasUnrecalledPrev = unrecalledPrev.length > 0;
      if (st.extra.peekPrevMastered && hasUnrecalledPrev) {
        peekDrawerHTML = `
          <div class="recall-peek-drawer">
            <div class="recall-peek-head">הצצה — כלים ששלטת בפעם הקודמת (לא נספרים כשליפה הפעם)</div>
            <div class="recall-unlocked-list">
              ${unrecalledPrev.map(({ tool }) => `
                <div class="tool-row recall-peek-item" aria-label="כלי מהצצה">
                  <div class="tool-content">
                    <div class="tool-name">${tool.name}</div>
                    <div class="tool-formula">${tool.formula}</div>
                    <div class="tool-when">${tool.when}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
    } else {
      heading = 'שלוף את הדוגמה הנגדית';
      placeholder = 'הקלד נוסחה או רעיון (למשל: (-1)^n, 1/n, 1+1/n)...';
      progressText = 'ממתין לדוגמה';
    }

    const feedbackHTML = (() => {
      const fb = st.extra.lastFeedback;
      if (!fb) return '';
      if (fb.type === 'matched') {
        return `<div class="recall-feedback is-matched">${fb.text}</div>`;
      }
      if (fb.type === 'partial') {
        return `<div class="recall-feedback is-partial">${escapeHtml(fb.text)}</div>`;
      }
      if (fb.type === 'already') {
        return `<div class="recall-feedback is-already">${fb.text}</div>`;
      }
      if (fb.type === 'unmatched') {
        return `
          <div class="recall-feedback is-unmatched">
            <span>${fb.text}</span>
            <button type="button" class="recall-selfcheck-btn" id="recallRevealSelfCheckBtn">הצג תשובה להשוואה</button>
          </div>
        `;
      }
      return '';
    })();

    const headActionsHTML = hasUnrecalledPrev
      ? `
        <div class="recall-box-head-actions">
          <button type="button" class="recall-peek-btn" id="recallPeekPrevBtn">${st.extra.peekPrevMastered ? 'הסתר הצצה' : 'הצץ במה ששלטת'}</button>
          <span class="recall-box-progress">${progressText}</span>
        </div>
      `
      : `<span class="recall-box-progress">${progressText}</span>`;

    return `
      <div class="recall-box">
        <div class="recall-box-head">
          <span class="recall-box-title">${heading}</span>
          ${headActionsHTML}
        </div>
        ${progressBarHTML}
        <form class="recall-form" id="recallForm" autocomplete="off">
          <div class="recall-input-shell">
            <input
              type="text"
              id="recallInput"
              class="recall-input"
              dir="rtl"
              placeholder="${placeholder}"
              value=""
              aria-label="${heading}"
            />
            <button
              type="button"
              class="recall-math-toggle ${mathPadOpen ? 'is-open' : ''}"
              id="recallMathToggle"
              aria-expanded="${mathPadOpen}"
              aria-controls="recallMathTray"
              title="פתח/סגור מקלדת סימנים מתמטיים"
            >
              ${window.CalcIcons.svg('keyboard', { size: 15 })}
              <span>סימנים</span>
            </button>
            <button type="submit" class="recall-submit-btn" id="recallSubmitBtn">בדוק</button>
          </div>
        </form>
        <div class="recall-live-preview hidden" id="recallLivePreview" aria-live="polite">
          <span class="recall-preview-label">תצוגה:</span>
          <span class="recall-preview-body" id="recallLivePreviewBody"></span>
        </div>
        ${mathBarHTML}
        ${feedbackHTML}
        ${unlockedHTML}
        ${peekDrawerHTML}
      </div>
    `;
  }

  function handleRecallSubmit(rawInput, card, st) {
    const trimmed = stripBidi(rawInput || '').trim();
    if (!trimmed || !window.CalcRecallMatcher || st.mode === 'mode3') return;

    ensureCardSnapshot(card, st);
    const slots = getRecallSlotsForCard(card, st.mode);
    const prevSet = st.extra.prevSubMastery;
    const hadPartialPrev = st.extra.hadPartialPrev;
    const sessionSet = getSessionUnlockedSet(card, st);

    const result = window.CalcRecallMatcher.matchRecallInput(trimmed, slots, sessionSet);

    if (result.unmatchedSegments && result.unmatchedSegments.length > 0) {
      result.unmatchedSegments.forEach(seg => {
        st.extra.userRecallLog.push({ text: seg, matched: false });
      });
    }

    if (result.matchedIds.length > 0) {
      if (!result.unmatchedSegments || result.unmatchedSegments.length === 0) {
        st.extra.userRecallLog.push({ text: trimmed, matched: true });
      }

      const closedGaps = result.matchedIds.filter(id => hadPartialPrev && !prevSet.has(id)).length;

      if (st.mode === 'mode1') {
        result.matchedIds.forEach(id => {
          st.extra.unlockedUnits.add(id);
        });

        const total = slots.length;
        const sessionCount = st.extra.unlockedUnits.size;
        if (sessionCount >= total) {
          st.subMasteryMap[card.id] = slots.map(s => s.id).sort((a, b) => a - b);
          StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
          st.extra.revealed = true;
          st.extra.lastFeedback = null;
          showToast(hadPartialPrev ? 'מעולה! שלפת הכל וסגרת את כל הפערים ✓' : 'מעולה! שלפת את כל הסעיפים לבד ✓');
        } else {
          const count = result.matchedIds.length;
          if (result.unmatchedSegments && result.unmatchedSegments.length > 0) {
            st.extra.lastFeedback = {
              type: 'partial',
              text: `${count === 1 ? 'נפתח סעיף חדש' : `נפתחו ${count} סעיפים חדשים`} ✓ · לא זוהה אוטומטית: «${result.unmatchedSegments.join(', ')}»`
            };
          } else if (closedGaps > 0) {
            st.extra.lastFeedback = {
              type: 'matched',
              text: count === 1
                ? 'בול! סגרת סעיף שחסר בפעם הקודמת ✓'
                : `בול! נפתחו ${count} סעיפים (כולל סגירת פער!) ✓`
            };
          } else {
            st.extra.lastFeedback = {
              type: 'matched',
              text: count === 1 ? 'בול! נפתח סעיף חדש וסומן ✓' : `בול! נפתחו ${count} סעיפים חדשים וסומנו ✓`
            };
          }
        }
      } else if (st.mode === 'mode2') {
        result.matchedIds.forEach(id => {
          st.extra.recalledTools.add(id);
        });

        const total = slots.length;
        const sessionCount = st.extra.recalledTools.size;
        if (sessionCount >= total) {
          st.subMasteryMap[card.id] = slots.map(s => s.id).sort((a, b) => a - b);
          StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
          st.extra.revealed = true;
          st.extra.lastFeedback = null;
          showToast(hadPartialPrev ? 'אלוף! שלפת הכל וסגרת את כל הפערים ✓' : 'אלוף! שלפת את כל הכלים לבד ✓');
        } else {
          const count = result.matchedIds.length;
          if (result.unmatchedSegments && result.unmatchedSegments.length > 0) {
            st.extra.lastFeedback = {
              type: 'partial',
              text: `${count === 1 ? 'נפתח כלי חדש' : `נפתחו ${count} כלים חדשים`} ✓ · לא זוהה אוטומטית: «${result.unmatchedSegments.join(', ')}»`
            };
          } else if (closedGaps > 0) {
            st.extra.lastFeedback = {
              type: 'matched',
              text: count === 1
                ? 'בול! סגרת כלי שחסר בפעם הקודמת ✓'
                : `בול! נפתחו ${count} כלים (כולל סגירת פער!) ✓`
            };
          } else {
            st.extra.lastFeedback = {
              type: 'matched',
              text: count === 1 ? 'בול! נפתח כלי חדש וסומן ✓' : `בול! נפתחו ${count} כלים חדשים וסומנו ✓`
            };
          }
        }
      }
    } else if (result.alreadyMatchedIds.length > 0) {
      st.extra.lastFeedback = {
        type: 'already',
        text: 'כבר פתחת את זה הפעם! נסה לשלוף עוד פריט או לחץ "הצג תשובה".'
      };
    } else {
      if (!result.unmatchedSegments || result.unmatchedSegments.length === 0) {
        st.extra.userRecallLog.push({ text: trimmed, matched: false });
      }
      st.extra.lastFeedback = {
        type: 'unmatched',
        text: 'הניסוח לא זוהה אוטומטית במילות המפתח — שמרנו מה שכתבת:'
      };
    }

    window.DeckEngine.renderCard();
    if (!st.extra.revealed) {
      const inp = document.getElementById('recallInput');
      if (inp) inp.focus();
    }
  }

  function getReadingCards(category) {
    const d = getData();
    if (category === 'tools') return d.MODE2_CARDS || [];
    if (category === 'counterexamples') return d.MODE3_CARDS || [];
    return d.MODE1_CARDS || [];
  }

  function getReadingSearchText(category, card) {
    if (category === 'tools') {
      return [card.topic, card.goalTitle, card.goalHint, card.pitfall,
        ...(card.tools || []).flatMap(tool => [tool.name, tool.formula, tool.when])].join(' ').toLowerCase();
    }
    if (category === 'counterexamples') {
      return [card.topic, card.title,
        ...(card.formulas || []).map(formula => typeof formula === 'string' ? formula : `${formula.label || ''} ${formula.expr || ''}`),
        ...(card.refutations || []).flatMap(item => [item.claim, item.example, item.why])].join(' ').toLowerCase();
    }
    return [card.topic, card.title, card.lead, card.openReq, card.trap, card.trigger,
      ...(card.items || []).flatMap(item => item.dual
        ? [item.right, item.left].flatMap(side => [side.label, side.text, side.eq, side.note])
        : [item.label, item.text, item.eq, item.note])].join(' ').toLowerCase();
  }

  function renderReadingCard(category, card) {
    if (category === 'tools') {
      return `
        <article class="reading-entry">
          <h3 class="reading-entry-title">${card.goalTitle}</h3>
          ${card.goalHint ? `<p class="reading-lead">${card.goalHint}</p>` : ''}
          <div class="reading-items">
            ${(card.tools || []).map(tool => `
              <section class="reading-item">
                <h4>${tool.name}</h4>
                <div class="tool-formula">${tool.formula}</div>
                <div class="tool-when">${tool.when}</div>
              </section>
            `).join('')}
          </div>
          ${card.pitfall ? `<div class="reading-note"><strong>שים לב:</strong> ${card.pitfall}</div>` : ''}
        </article>
      `;
    }

    if (category === 'counterexamples') {
      const formulas = (card.formulas || []).map(formula => typeof formula === 'string'
        ? `<div class="bank-formula-box">${formula}</div>`
        : `<div class="bank-formula-box has-label">${formula.label ? `<span class="bank-formula-label">${formula.label}</span>` : ''}<span class="bank-formula-expr">${formula.expr}</span></div>`
      ).join('');
      return `
        <article class="reading-entry">
          <h3 class="reading-entry-title">${card.title}</h3>
          <div class="bank-formulas">${formulas}</div>
          <div class="reading-refutations">
            ${(card.refutations || []).map((item, index) => `
              <section class="ce-refutation-item">
                <div class="ce-ref-claim"><span class="ce-ref-num">${index + 1}</span><span>${item.claim}</span></div>
                <div class="ce-ref-example"><span class="ce-ref-tag">דוגמה אפשרית</span><span>${item.example}</span></div>
                <div class="ce-ref-why"><span class="ce-ref-tag is-why">למה היא מפריכה</span><span>${item.why}</span></div>
              </section>
            `).join('')}
          </div>
        </article>
      `;
    }

    const items = (card.items || []).map(item => item.dual
      ? `<div class="reading-item reading-dual"><div>${renderUnitInner(item.right)}</div><div>${renderUnitInner(item.left)}</div></div>`
      : `<div class="reading-item">${renderUnitInner(item)}</div>`
    ).join('');
    const notes = [
      card.openReq ? `<div class="note-row"><span class="note-tag tag-open">תנאי סף</span><span class="note-text">${card.openReq}</span></div>` : '',
      card.trap ? `<div class="note-row"><span class="note-tag tag-trap">מלכודת נפוצה</span><span class="note-text">${card.trap}</span></div>` : '',
      card.trigger ? `<div class="note-row"><span class="note-tag tag-trigger">מתי זה שימושי</span><span class="note-text">${card.trigger}</span></div>` : ''
    ].filter(Boolean).join('');
    return `
      <article class="reading-entry">
        <h3 class="reading-entry-title">${card.title}</h3>
        ${card.lead ? `<div class="reading-lead">${card.lead}</div>` : ''}
        <div class="reading-items">${items}</div>
        ${notes ? `<div class="notes-card reading-notes">${notes}</div>` : ''}
      </article>
    `;
  }

  function renderReadingContent(category, query) {
    const search = String(query || '').trim().toLowerCase();
    const cards = getReadingCards(category).filter(card => !search || getReadingSearchText(category, card).includes(search));
    if (cards.length === 0) {
      return `<div class="reading-empty">לא נמצאו תוצאות עבור ״${escapeHtml(query)}״</div>`;
    }

    return (getData().TOPICS || []).map(topic => {
      const topicCards = cards.filter(card => card.topic === topic);
      if (topicCards.length === 0) return '';
      return `
        <section class="reading-topic">
          <h2 class="reading-topic-title">${topic}</h2>
          ${topicCards.map(card => renderReadingCard(category, card)).join('')}
        </section>
      `;
    }).join('') || `<div class="reading-empty">לא נמצאו פריטים בתצוגה זו.</div>`;
  }

  const ModuleA = {
    id: 'modA',
    title: 'תרגול משפטים וכלים — חדו״א 1ת',
    subtitle: 'שליפה אקטיבית של משפטים, תנאי סף וארגז כלים',
    indexBtnLabel: 'רשימת כרטיסיות',
    indexModalTitle: 'רשימת כרטיסיות — משפטים וכלים',
    searchPlaceholder: 'חפש משפט, הגדרה, נושא או דוגמה (למשל: ברנולי, קושי, e)...',
    blindLabel: 'מצב עיוור (ללא נושא)',
    progressNoun: 'שליטה',
    itemUnit: 'כרטיסיות',
    itemSingular: 'כרטיסייה',
    badgeMastered: 'שולט',
    badgeReview: 'לחיזוק',
    showBankButton: false,
    storageKeys: STORAGE_KEYS.modA,

    modes: {
      mode1: { label: 'שליפת משפטים והגדרות' },
      mode2: { label: 'ארגז הכלים לפי מטרה' },
      mode3: { label: 'דוגמאות נגד קטלניות' }
    },

    statusLabels: {
      all: 'הכל',
      unmastered: 'טרם נשלט',
      review: 'לחיזוק',
      mastered: 'שולט',
      focus: 'שמורים'
    },

    ratingLabels: {
      review: 'לחיזוק',
      reviewShort: 'לחיזוק',
      mastered: 'שולט',
      masteredShort: 'שולט'
    },

    ratingToast: {
      mastered: 'סומן כשולט',
      review: 'סומן לחיזוק'
    },

    getSourceCards(mode) {
      const d = getData();
      if (mode === 'mode1') return d.MODE1_CARDS;
      if (mode === 'mode2') return d.MODE2_CARDS;
      return d.MODE3_CARDS || [];
    },

    getTopics(mode) {
      const d = getData();
      if (mode === 'mode3') {
        const present = new Set((d.MODE3_CARDS || []).map(c => c.topic));
        return d.TOPICS.filter(t => present.has(t));
      }
      return d.TOPICS;
    },

    createExtraState() {
      return {
        revealed: false,
        hintLevel: 0,
        hintedSlotIds: new Set(),
        snapshotCardId: null,
        prevSubMastery: new Set(),
        hadPartialPrev: false,
        peekPrevMastered: false,
        recalledTools: new Set(),
        unlockedUnits: new Set(),
        userRecallLog: [],
        lastFeedback: null,
        dualSides: {}
      };
    },

    resetCardState(st) {
      st.extra.revealed = false;
      st.extra.hintLevel = 0;
      st.extra.hintedSlotIds = new Set();
      st.extra.snapshotCardId = null;
      st.extra.prevSubMastery = new Set();
      st.extra.hadPartialPrev = false;
      st.extra.peekPrevMastered = false;
      st.extra.recalledTools = new Set();
      st.extra.unlockedUnits = new Set();
      st.extra.userRecallLog = [];
      st.extra.lastFeedback = null;
      st.extra.dualSides = {};
    },

    isRevealed(card, st) {
      return st.extra.revealed;
    },

    forceReveal(st) {
      st.extra.revealed = true;
    },

    canRate(card, st) {
      return st.extra.revealed;
    },

    getRatingButtonClasses(card, st) {
      if (st.mode === 'mode2' && st.extra.revealed) {
        const total = card.tools.length;
        const count = getSessionUnlockedSet(card, st).size;
        return {
          masteredExtra: count === total ? 'recommended' : '',
          reviewExtra: count > 0 && count < total ? 'recommended' : ''
        };
      }
      if (st.mode === 'mode1' && st.extra.revealed) {
        const total = getCheckableUnits(card).length;
        if (total > 1) {
          const count = getSessionUnlockedSet(card, st).size;
          return {
            masteredExtra: count === total ? 'recommended' : '',
            reviewExtra: count > 0 && count < total ? 'recommended' : ''
          };
        }
      }
      return {};
    },

    onAfterRate(card, status, st) {
      if (st.mode === 'mode1') {
        const units = getCheckableUnits(card);
        if (units.length > 1) {
          st.subMasteryMap[card.id] = status === 'mastered'
            ? units.map(u => u.unitIdx)
            : Array.from(st.extra.unlockedUnits).sort((a, b) => a - b);
          StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
        }
      } else if (st.mode === 'mode2') {
        const tools = card.tools || [];
        if (tools.length > 1) {
          st.subMasteryMap[card.id] = status === 'mastered'
            ? tools.map((_, i) => i)
            : Array.from(st.extra.recalledTools).sort((a, b) => a - b);
          StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
        }
      }
    },

    getEmptyStateInfo(st) {
      if (st.statusFilter === 'focus') {
        return {
          title: 'אין עדיין כרטיסיות שמורות',
          desc: 'לחץ על "שמור" בראש כל כרטיסייה שתרצה לחזור אליה לפני הבוחן, והיא תופיע כאן.'
        };
      }
      if (st.statusFilter === 'review') {
        return {
          title: 'אין כרטיסיות המסומנות "לחיזוק"',
          desc: 'כרטיסיות שתסמן כ"לחיזוק" במהלך התרגול ייאספו כאן לסבב חיזוק מהיר.'
        };
      }
      if (st.statusFilter === 'unmastered') {
        return {
          title: 'כל הכבוד! שולט בכל הכרטיסיות כאן',
          desc: 'סימנת "שולט" על כל הכרטיסיות בסינון זה. אפשר לעבור לכל הכרטיסיות או למצב השני.'
        };
      }
      if (st.statusFilter === 'mastered') {
        return {
          title: 'עדיין לא סומנו כרטיסיות כשולט',
          desc: 'תרגל כרטיסייה ולחץ "שולט" כדי לצבור התקדמות.'
        };
      }
      return {
        title: 'אין כרטיסיות בסינון הנוכחי',
        desc: 'נסה לשנות את סינון הנושא או הסטטוס כדי להמשיך לתרגל.'
      };
    },

    renderBody(card, st) {
      let promptKicker;
      let promptTitle;
      let promptSub = '';

      if (st.mode === 'mode1') {
        promptKicker = 'נסח בראש (או הקלד למטה) את המשפט / ההגדרה ואת תנאי הסף:';
        promptTitle = card.title;
      } else if (st.mode === 'mode2') {
        promptKicker = 'שליפה הפוכה — שלוף מהזיכרון את כל הכלים והמשפטים שמשיגים מטרה זו:';
        promptTitle = card.goalTitle;
        promptSub = `<div class="prompt-sub">${card.goalHint}</div>`;
      } else {
        promptKicker = 'דוגמה נגדית כללית';
        promptTitle = card.title;
        const formulasHTML = (card.formulas || []).map(formula => typeof formula === 'string'
          ? `<div class="bank-formula-box">${formula}</div>`
          : `
            <div class="bank-formula-box has-label">
              ${formula.label ? `<span class="bank-formula-label">${formula.label}</span>` : ''}
              <span class="bank-formula-expr">${formula.expr}</span>
            </div>
          `
        ).join('');
        promptSub = `
          <div class="ce-front-examples">
            <div class="answer-section-label">התבנית והסדרות</div>
            <div class="bank-formulas">${formulasHTML}</div>
            <p>פתח את הכרטיס כדי לראות אילו טענות הדוגמה מפריכה.</p>
          </div>
        `;
      }

      let hintHTML = '';
      const hintInfo = getHintButtonInfo(card, st);
      const hintBtnDisabled = hintInfo.disabled;
      const hintBtnLabel = hintInfo.label;

      if (!st.extra.revealed && (st.extra.hintLevel > 0 || st.extra.hintedSlotIds.size > 0)) {
        const sessionSet = getSessionUnlockedSet(card, st);
        if (st.mode === 'mode1') {
          const units = getCheckableUnits(card);
          const targetedHints = Array.from(st.extra.hintedSlotIds)
            .filter(id => !sessionSet.has(id))
            .map(id => {
              const u = units.find(item => item.unitIdx === id);
              if (!u) return '';
              const cue = u.data.label || u.data.note || '';
              return cue ? `<div><strong>סעיף ${id + 1}:</strong> ${cue}</div>` : '';
            })
            .filter(Boolean);

          const parts = [];
          if (card.trigger && st.extra.hintLevel > 0) {
            parts.push(`<div><strong>מתי שולפים?</strong> ${card.trigger}</div>`);
          }
          parts.push(...targetedHints);

          if (parts.length > 0) {
            hintHTML = `
              <div class="hint-box">
                <div class="hint-label">רמז:</div>
                ${parts.join('')}
              </div>
            `;
          }
        } else if (st.mode === 'mode2') {
          const hintedTools = Array.from(st.extra.hintedSlotIds)
            .filter(idx => !sessionSet.has(idx))
            .map(idx => {
              const t = card.tools[idx];
              if (!t) return '';
              const cue = t.when || t.name;
              return `<div><strong>כלי ${idx + 1}:</strong> ${cue}</div>`;
            })
            .filter(Boolean);

          if (hintedTools.length > 0) {
            hintHTML = `
              <div class="hint-box">
                <div class="hint-label">רמז — מתי משתמשים? (נסה להיזכר בשם הכלי):</div>
                ${hintedTools.join('')}
              </div>
            `;
          }
        } else {
          hintHTML = `
            <div class="hint-box">
              <div class="hint-label">רמז — סוג הדוגמה הנגדית:</div>
              <div>${card.title}</div>
            </div>
          `;
        }
      }

      const recallPanelHTML = st.mode === 'mode3' ? '' : renderRecallPanel(card, st);

      let answerHTML = '';
      const mode1Units = st.mode === 'mode1' ? getCheckableUnits(card) : [];
      const mode1Multi = st.mode === 'mode1' && mode1Units.length > 1;
      const totalSubs = mode1Units.length;

      if (st.extra.revealed) {
        ensureCardSnapshot(card, st);
        const prevSet = st.extra.prevSubMastery;
        const hadPartialPrev = st.extra.hadPartialPrev;
        const selfCheckNotesHTML = renderUserNotesStrip(st);

        if (st.mode === 'mode1') {
          const sessionSubs = st.extra.unlockedUnits;
          let runningUnitIdx = 0;
          const itemsHTML = (card.items || []).map((item, itemIdx) => {
            if (item.dual) {
              const rIdx = runningUnitIdx++;
              const lIdx = runningUnitIdx++;
              const rChecked = sessionSubs.has(rIdx);
              const lChecked = sessionSubs.has(lIdx);
              const rMeta = getSubHistoryMeta(rIdx, rChecked, prevSet, hadPartialPrev);
              const lMeta = getSubHistoryMeta(lIdx, lChecked, prevSet, hadPartialPrev);
              const defaultSide = (hadPartialPrev && prevSet.has(rIdx) && !prevSet.has(lIdx)) ? 'left' : 'right';
              const activeSide = (st.extra.dualSides && st.extra.dualSides[itemIdx]) || defaultSide;
              const activeData = activeSide === 'left' ? item.left : item.right;
              const bothChecked = rChecked && lChecked;
              const activeChecked = activeSide === 'left' ? lChecked : rChecked;

              return `
                <div class="stmt-row stmt-dual-card ${bothChecked ? 'checked' : ''} ${activeChecked ? 'active-checked' : ''}" data-dual-item="${itemIdx}">
                  <div class="dual-tabs" role="tablist" aria-label="בחירת גרסה">
                    <div class="dual-tab ${activeSide === 'right' ? 'active' : ''} ${rChecked ? 'checked-tab' : ''} ${rMeta.rowClass}" data-dual-side="right" role="tab" aria-selected="${activeSide === 'right'}" tabindex="0">
                      <button type="button" class="dual-tab-check ${rChecked ? 'checked' : ''}" data-sub-idx="${rIdx}" role="checkbox" aria-checked="${rChecked}" title="סמן שליטה בגרסה זו">
                        <span class="stmt-check" aria-hidden="true">${rChecked ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
                      </button>
                      <span class="dual-tab-label">${item.right.label}</span>
                      <span class="sub-history-slot" data-history-for="${rIdx}">${rMeta.badgeHTML}</span>
                    </div>
                    <div class="dual-tab ${activeSide === 'left' ? 'active' : ''} ${lChecked ? 'checked-tab' : ''} ${lMeta.rowClass}" data-dual-side="left" role="tab" aria-selected="${activeSide === 'left'}" tabindex="0">
                      <button type="button" class="dual-tab-check ${lChecked ? 'checked' : ''}" data-sub-idx="${lIdx}" role="checkbox" aria-checked="${lChecked}" title="סמן שליטה בגרסה זו">
                        <span class="stmt-check" aria-hidden="true">${lChecked ? window.CalcIcons.svg('check', { size: 12 }) : ''}</span>
                      </button>
                      <span class="dual-tab-label">${item.left.label}</span>
                      <span class="sub-history-slot" data-history-for="${lIdx}">${lMeta.badgeHTML}</span>
                    </div>
                  </div>
                  <div class="stmt-row-body dual-active-body">${renderUnitInner(activeData)}</div>
                </div>
              `;
            }

            const idx = runningUnitIdx++;
            const innerBody = renderUnitInner(item);
            if (mode1Multi) {
              const checked = sessionSubs.has(idx);
              const meta = getSubHistoryMeta(idx, checked, prevSet, hadPartialPrev);
              return `
                <div class="stmt-row selectable ${checked ? 'checked' : ''} ${meta.rowClass}" data-sub-idx="${idx}" role="checkbox" aria-checked="${checked}" tabindex="0">
                  <span class="stmt-check" aria-hidden="true">${checked ? window.CalcIcons.svg('check', { size: 13 }) : ''}</span>
                  <div class="stmt-row-body">
                    <div class="sub-history-slot" data-history-for="${idx}">${meta.badgeHTML}</div>
                    ${innerBody}
                  </div>
                </div>
              `;
            }
            return `<div class="stmt-row">${innerBody}</div>`;
          }).join('');

          const masteredSubs = sessionSubs.size;
          const allSubsMastered = mode1Multi && masteredSubs === totalSubs;

          const subMasteryHeaderHTML = mode1Multi
            ? `
              <div class="submastery-bar">
                <div class="recall-header-left">
                  <div class="answer-section-label">סמן כל סעיף שזכרת הפעם:</div>
                  <span class="recall-counter ${allSubsMastered ? 'all-recalled' : ''}" id="subMasteryCounter">
                    שלפת ${masteredSubs} מתוך ${totalSubs} סעיפים
                  </span>
                </div>
                <button type="button" class="check-all-btn" id="checkAllSubBtn">
                  ${allSubsMastered ? 'נקה סימון' : 'זכרתי הכל'}
                </button>
              </div>
            `
            : `<div class="answer-section-label">ניסוח מדויק</div>`;

          const noteRows = [];
          if (card.openReq) {
            noteRows.push(`<div class="note-row"><span class="note-tag tag-open">תנאי סף</span><span class="note-text">${card.openReq}</span></div>`);
          }
          if (card.trap) {
            noteRows.push(`<div class="note-row"><span class="note-tag tag-trap">מלכודת</span><span class="note-text">${card.trap}</span></div>`);
          }
          if (card.trigger) {
            noteRows.push(`<div class="note-row"><span class="note-tag tag-trigger">מתי שולפים</span><span class="note-text">${card.trigger}</span></div>`);
          }

          answerHTML = `
            <div class="answer-sheet">
              ${selfCheckNotesHTML}
              <div>
                ${subMasteryHeaderHTML}
                <div class="formula-box">
                  ${card.lead ? `<div class="stmt-lead">${card.lead}</div>` : ''}
                  <div class="stmt-list">${itemsHTML}</div>
                </div>
              </div>
              ${noteRows.length ? `<div class="notes-card">${noteRows.join('')}</div>` : ''}
            </div>
          `;
        } else if (st.mode === 'mode2') {
          const totalTools = card.tools.length;
          const sessionTools = st.extra.recalledTools;
          const recalledCount = sessionTools.size;
          const allRecalled = recalledCount === totalTools;

          const toolsHTML = card.tools.map((tool, idx) => {
            const checked = sessionTools.has(idx);
            const meta = getSubHistoryMeta(idx, checked, prevSet, hadPartialPrev);
            return `
              <button type="button" class="tool-row ${checked ? 'checked' : ''} ${meta.rowClass}" data-tool-idx="${idx}" aria-pressed="${checked}">
                <span class="tool-checkbox" aria-hidden="true">${checked ? window.CalcIcons.svg('check', { size: 13 }) : ''}</span>
                <div class="tool-content">
                  <div class="tool-head-row">
                    <div class="tool-name">${tool.name}</div>
                    <span class="sub-history-slot" data-history-for="${idx}">${meta.badgeHTML}</span>
                  </div>
                  <div class="tool-formula">${tool.formula}</div>
                  <div class="tool-when">${tool.when}</div>
                </div>
              </button>
            `;
          }).join('');

          answerHTML = `
            <div class="answer-sheet">
              ${selfCheckNotesHTML}
              <div class="recall-header">
                <div class="recall-header-left">
                  <div class="answer-section-label">סמן כל כלי שזכרת לבד:</div>
                  <span class="recall-counter ${allRecalled ? 'all-recalled' : ''}" id="recallCounter">
                    שלפת ${recalledCount} מתוך ${totalTools} כלים
                  </span>
                </div>
                <button type="button" class="check-all-btn" id="checkAllToolsBtn">
                  ${allRecalled ? 'נקה סימון' : 'זכרתי הכל'}
                </button>
              </div>
              <div class="tools-list">${toolsHTML}</div>
              <div class="notes-card">
                <div class="note-row">
                  <span class="note-tag tag-trap">שים לב בבוחן</span>
                  <span class="note-text">${card.pitfall}</span>
                </div>
              </div>
            </div>
          `;
        } else {
          const refutationsHTML = card.refutations
            ? `
              <div class="ce-refutations-list">
                ${card.refutations.map((r, i) => `
                  <div class="ce-refutation-item">
                    <div class="ce-ref-claim"><span class="ce-ref-num">${i + 1}</span><span>${r.claim}</span></div>
                    <div class="ce-ref-example"><span class="ce-ref-tag">דוגמה אפשרית</span><span>${r.example}</span></div>
                    <div class="ce-ref-why"><span class="ce-ref-tag is-why">למה היא מפריכה</span><span>${r.why}</span></div>
                  </div>
                `).join('')}
              </div>
            `
            : `
              <ul class="bank-kills-list">
                ${(card.kills || []).map(k => `<li>${k}</li>`).join('')}
              </ul>
            `;

          answerHTML = `
            <div class="answer-sheet">
              ${selfCheckNotesHTML}
              <div class="notes-card">
                <div class="bank-kills-label">טענות שהדוגמה מפריכה — דוגמה אפשרית לכל טענה:</div>
                ${refutationsHTML}
              </div>
            </div>
          `;
        }
      }

      const allCompleted =
        (st.mode === 'mode1' && mode1Units.length > 0 && st.extra.unlockedUnits.size >= mode1Units.length) ||
        (st.mode === 'mode2' && card.tools.length > 0 && st.extra.recalledTools.size >= card.tools.length);

      const revealBtnHTML = !st.extra.revealed
        ? `
          <div class="reveal-wrap">
            <button type="button" class="reveal-btn" id="revealBtn">${st.mode === 'mode3' ? 'הצג הפרכות' : 'הצג תשובה'}</button>
            ${st.mode !== 'mode3' ? `<button type="button" class="hint-btn" id="hintBtn" ${hintBtnDisabled ? 'disabled' : ''}>${hintBtnLabel}</button>` : ''}
          </div>
        `
        : (!allCompleted ? `
          <div class="reveal-wrap">
            <button type="button" class="hint-btn" id="hideAnswerBtn">${st.mode === 'mode3' ? 'הסתר הפרכות' : 'הסתר תשובה'}</button>
          </div>
        ` : '');

      return `
        <div class="card-prompt">
          <div class="prompt-kicker">${promptKicker}</div>
          <h2 class="prompt-title">${promptTitle}</h2>
          ${promptSub}
          ${hintHTML}
        </div>
        ${recallPanelHTML}
        ${revealBtnHTML}
        ${answerHTML}
      `;
    },

    bindBodyEvents(stage, card, st) {
      const revealBtn = stage.querySelector('#revealBtn');
      if (revealBtn) {
        revealBtn.addEventListener('click', () => {
          st.extra.revealed = true;
          window.DeckEngine.renderCard();
        });
      }

      const hideAnswerBtn = stage.querySelector('#hideAnswerBtn');
      if (hideAnswerBtn) {
        hideAnswerBtn.addEventListener('click', () => {
          st.extra.revealed = false;
          window.DeckEngine.renderCard();
        });
      }

      const hintBtn = stage.querySelector('#hintBtn');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          triggerHint(card, st);
          window.DeckEngine.renderCard();
        });
      }

      // Progressive local recall form
      const recallForm = stage.querySelector('#recallForm');
      const recallInput = stage.querySelector('#recallInput');
      const recallPreview = stage.querySelector('#recallLivePreview');
      if (recallForm && recallInput) {
        recallForm.addEventListener('submit', e => {
          e.preventDefault();
          handleRecallSubmit(recallInput.value, card, st);
        });
        recallInput.addEventListener('input', e => {
          if (!e.isComposing) applyDesmosAutoFormat(recallInput);
          syncRecallInputState(recallInput, recallPreview);
        });
        recallInput.addEventListener('keydown', e => {
          if (e.key === 'Escape') {
            e.preventDefault();
            recallInput.blur();
            return;
          }
          if (e.key === 'Backspace') {
            const start = recallInput.selectionStart;
            const end = recallInput.selectionEnd;
            if (typeof start === 'number' && start === end && start > 0) {
              const v = recallInput.value;
              if (v[start - 1] === PDI || v[start - 1] === LRI) {
                e.preventDefault();
                let delPos = start - 1;
                while (delPos > 0 && (v[delPos] === PDI || v[delPos] === LRI)) {
                  delPos--;
                }
                const nextClean = stripBidi(v.slice(0, delPos) + v.slice(start));
                const nextVal = isolateMixedMathRuns(nextClean);
                recallInput.value = nextVal;
                syncRecallInputState(recallInput, recallPreview);
              }
            }
          }
        });
      }

      const mathToggleBtn = stage.querySelector('#recallMathToggle');
      const mathTray = stage.querySelector('#recallMathTray');
      const mathGrid = stage.querySelector('#recallMathGrid');
      if (mathToggleBtn && mathTray) {
        mathToggleBtn.addEventListener('click', () => {
          mathPadOpen = !mathPadOpen;
          mathTray.classList.toggle('hidden', !mathPadOpen);
          mathToggleBtn.classList.toggle('is-open', mathPadOpen);
          mathToggleBtn.setAttribute('aria-expanded', String(mathPadOpen));
          syncRecallInputState(recallInput, recallPreview);
          if (recallInput) recallInput.focus();
        });
      }

      const bindMathKeyClicks = (scopeEl) => {
        if (!scopeEl) return;
        scopeEl.querySelectorAll('.recall-math-key[data-insert]').forEach(keyBtn => {
          keyBtn.addEventListener('click', () => {
            if (!recallInput) return;
            const rawToken = keyBtn.getAttribute('data-insert') || '';
            const offsetAttr = keyBtn.getAttribute('data-cursor-offset');
            const start = typeof recallInput.selectionStart === 'number' ? recallInput.selectionStart : recallInput.value.length;
            const end = typeof recallInput.selectionEnd === 'number' ? recallInput.selectionEnd : recallInput.value.length;
            const val = recallInput.value;
            const needsLeadingSpace = start > 0 && /[\u05D0-\u05EA]/.test(val[start - 1]);
            const prefix = needsLeadingSpace ? ' ' : '';
            const token = prefix + rawToken;
            const rawInserted = val.slice(0, start) + token + val.slice(end);
            const rawCaret = start + token.length;
            const cleanBefore = stripBidi(rawInserted.slice(0, rawCaret));
            const nextVal = isolateMixedMathRuns(stripBidi(rawInserted));
            recallInput.value = nextVal;

            let nextPos = 0;
            let seenClean = 0;
            while (nextPos < nextVal.length && seenClean < cleanBefore.length) {
              if (nextVal[nextPos] !== LRI && nextVal[nextPos] !== PDI) seenClean++;
              nextPos++;
            }
            if (offsetAttr !== null) {
              const delta = rawToken.length - Number(offsetAttr);
              nextPos = Math.max(0, nextPos - delta);
            }
            syncRecallInputState(recallInput, recallPreview);
            recallInput.focus();
            if (typeof recallInput.setSelectionRange === 'function') {
              recallInput.setSelectionRange(nextPos, nextPos);
            }
          });
        });
      };

      bindMathKeyClicks(mathGrid);

      if (mathTray && mathGrid) {
        mathTray.querySelectorAll('.recall-math-tab[data-math-tab]').forEach(tabBtn => {
          tabBtn.addEventListener('click', () => {
            const tabId = tabBtn.getAttribute('data-math-tab');
            const tabObj = MATH_PAD_TABS.find(t => t.id === tabId);
            if (!tabObj) return;
            activeMathTab = tabObj.id;
            mathTray.querySelectorAll('.recall-math-tab').forEach(b => {
              const isAct = b.getAttribute('data-math-tab') === activeMathTab;
              b.classList.toggle('active', isAct);
              b.setAttribute('aria-selected', String(isAct));
            });
            mathGrid.innerHTML = renderMathGridButtons(tabObj.keys);
            bindMathKeyClicks(mathGrid);
            if (recallInput) recallInput.focus();
          });
        });
      }

      const peekPrevBtn = stage.querySelector('#recallPeekPrevBtn');
      if (peekPrevBtn) {
        peekPrevBtn.addEventListener('click', () => {
          st.extra.peekPrevMastered = !st.extra.peekPrevMastered;
          window.DeckEngine.renderCard();
          const inp = document.getElementById('recallInput');
          if (inp) inp.focus();
        });
      }

      const selfCheckRevealBtn = stage.querySelector('#recallRevealSelfCheckBtn');
      if (selfCheckRevealBtn) {
        selfCheckRevealBtn.addEventListener('click', () => {
          st.extra.revealed = true;
          window.DeckEngine.renderCard();
        });
      }

      const mode1Units = st.mode === 'mode1' ? getCheckableUnits(card) : [];
      const mode1Multi = st.mode === 'mode1' && mode1Units.length > 1;
      if (mode1Multi && st.extra.revealed) {
        const total = mode1Units.length;
        const prevSet = st.extra.prevSubMastery;
        const hadPartialPrev = st.extra.hadPartialPrev;
        const syncRowHistory = (el, idx, checked) => {
          const meta = getSubHistoryMeta(idx, checked, prevSet, hadPartialPrev);
          const target = el.closest('.dual-tab') || el;
          target.classList.remove('is-prev-missing', 'is-gap-closed', 'is-prev-known');
          if (meta.rowClass) target.classList.add(meta.rowClass);
          const slot = target.querySelector(`.sub-history-slot[data-history-for="${idx}"]`);
          if (slot) slot.innerHTML = meta.badgeHTML;
        };

        const updateSubUI = () => {
          const count = st.extra.unlockedUnits.size;
          const allDone = count === total;
          const counter = document.getElementById('subMasteryCounter');
          if (counter) {
            counter.textContent = `שלפת ${count} מתוך ${total} סעיפים`;
            counter.classList.toggle('all-recalled', allDone);
          }
          const checkAllBtn = document.getElementById('checkAllSubBtn');
          if (checkAllBtn) checkAllBtn.textContent = allDone ? 'נקה סימון' : 'זכרתי הכל';
          const rMas = document.getElementById('rateMasteredBtn');
          const rRev = document.getElementById('rateReviewBtn');
          if (rMas) rMas.classList.toggle('recommended', allDone);
          if (rRev) rRev.classList.toggle('recommended', count > 0 && !allDone);
          window.DeckEngine.renderMobileStickyBar();
        };

        const toggleSub = (el) => {
          const idx = Number(el.getAttribute('data-sub-idx'));
          if (st.extra.unlockedUnits.has(idx)) st.extra.unlockedUnits.delete(idx);
          else st.extra.unlockedUnits.add(idx);
          st.subMasteryMap[card.id] = Array.from(st.extra.unlockedUnits).sort((a, b) => a - b);
          StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
          const checked = st.extra.unlockedUnits.has(idx);
          el.classList.toggle('checked', checked);
          el.setAttribute('aria-checked', String(checked));
          const chk = el.querySelector('.stmt-check');
          if (chk) chk.innerHTML = checked ? window.CalcIcons.svg('check', { size: 12 }) : '';
          syncRowHistory(el, idx, checked);

          // If inside a dual card, update tab + outer .stmt-dual-card state
          const dualCard = el.closest('.stmt-dual-card');
          if (dualCard) {
            const tab = el.closest('.dual-tab');
            if (tab) tab.classList.toggle('checked-tab', checked);
            const checks = dualCard.querySelectorAll('.dual-tab-check');
            const allChecked = checks.length > 0 && Array.from(checks).every(c => c.classList.contains('checked'));
            dualCard.classList.toggle('checked', allChecked);
            const activeTab = dualCard.querySelector('.dual-tab.active');
            const activeChecked = !!(activeTab && activeTab.classList.contains('checked-tab'));
            dualCard.classList.toggle('active-checked', activeChecked);
          }

          updateSubUI();
        };

        stage.querySelectorAll('.stmt-row.selectable[data-sub-idx], .dual-tab-check[data-sub-idx]').forEach(el => {
          el.addEventListener('click', (e) => {
            if (el.classList.contains('dual-tab-check')) {
              e.stopPropagation();
            }
            // Avoid toggling checkbox if the user is highlighting text to ask AI
            const sel = window.getSelection ? window.getSelection().toString().trim() : '';
            if (sel.length >= 2) return;
            toggleSub(el);
          });
          if (el.classList.contains('stmt-row')) {
            el.addEventListener('keydown', e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleSub(el);
              }
            });
          }
        });

        stage.querySelectorAll('.stmt-dual-card[data-dual-item]').forEach(dualCard => {
          const itemIdx = Number(dualCard.getAttribute('data-dual-item'));
          const item = card.items && card.items[itemIdx];
          if (!item || !item.dual) return;

          const switchToSide = (next) => {
            st.extra.dualSides = st.extra.dualSides || {};
            if (st.extra.dualSides[itemIdx] === next) return;
            st.extra.dualSides[itemIdx] = next;

            dualCard.querySelectorAll('.dual-tab[data-dual-side]').forEach(tab => {
              const isNext = tab.getAttribute('data-dual-side') === next;
              tab.classList.toggle('active', isNext);
              tab.setAttribute('aria-selected', String(isNext));
            });

            const activeTab = dualCard.querySelector('.dual-tab.active');
            dualCard.classList.toggle('active-checked', !!(activeTab && activeTab.classList.contains('checked-tab')));

            const activeData = next === 'left' ? item.left : item.right;
            const bodyEl = dualCard.querySelector('.dual-active-body');
            if (bodyEl) {
              bodyEl.innerHTML = renderUnitInner(activeData);
              window.CalcUtils.renderKaTeX(bodyEl);
            }
          };

          dualCard.querySelectorAll('.dual-tab[data-dual-side]').forEach(tab => {
            tab.addEventListener('click', () => {
              switchToSide(tab.getAttribute('data-dual-side'));
            });
            tab.addEventListener('keydown', e => {
              if (e.key === 'Enter' || e.key === ' ') {
                if (e.target.closest('.dual-tab-check')) return;
                e.preventDefault();
                switchToSide(tab.getAttribute('data-dual-side'));
              }
            });
          });
        });

        const checkAllSubBtn = stage.querySelector('#checkAllSubBtn');
        if (checkAllSubBtn) {
          checkAllSubBtn.addEventListener('click', () => {
            const allDone = st.extra.unlockedUnits.size === total;
            st.extra.unlockedUnits = allDone ? new Set() : new Set(mode1Units.map(u => u.unitIdx));
            st.subMasteryMap[card.id] = Array.from(st.extra.unlockedUnits).sort((a, b) => a - b);
            StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
            stage.querySelectorAll('.stmt-row.selectable[data-sub-idx], .dual-tab-check[data-sub-idx]').forEach(el => {
              const idx = Number(el.getAttribute('data-sub-idx'));
              const checked = st.extra.unlockedUnits.has(idx);
              el.classList.toggle('checked', checked);
              el.setAttribute('aria-checked', String(checked));
              const chk = el.querySelector('.stmt-check');
              if (chk) chk.innerHTML = checked ? window.CalcIcons.svg('check', { size: 12 }) : '';
              const tab = el.closest('.dual-tab');
              if (tab) tab.classList.toggle('checked-tab', checked);
              syncRowHistory(el, idx, checked);
            });
            stage.querySelectorAll('.stmt-dual-card').forEach(dc => {
              dc.classList.toggle('checked', !allDone);
              dc.classList.toggle('active-checked', !allDone);
            });
            updateSubUI();
          });
        }
      }

      if (st.mode === 'mode2' && st.extra.revealed) {
        const prevSet = st.extra.prevSubMastery;
        const hadPartialPrev = st.extra.hadPartialPrev;
        const syncToolHistory = (btn, idx, checked) => {
          const meta = getSubHistoryMeta(idx, checked, prevSet, hadPartialPrev);
          btn.classList.remove('is-prev-missing', 'is-gap-closed', 'is-prev-known');
          if (meta.rowClass) btn.classList.add(meta.rowClass);
          const slot = btn.querySelector(`.sub-history-slot[data-history-for="${idx}"]`);
          if (slot) slot.innerHTML = meta.badgeHTML;
        };

        const updateMode2UI = () => {
          const total = card.tools.length;
          const count = st.extra.recalledTools.size;
          const allDone = count === total;
          const counter = document.getElementById('recallCounter');
          if (counter) {
            counter.textContent = `שלפת ${count} מתוך ${total} כלים`;
            counter.classList.toggle('all-recalled', allDone);
          }
          const checkAllBtn = document.getElementById('checkAllToolsBtn');
          if (checkAllBtn) checkAllBtn.textContent = allDone ? 'נקה סימון' : 'זכרתי הכל';
          const rMas = document.getElementById('rateMasteredBtn');
          const rRev = document.getElementById('rateReviewBtn');
          if (rMas) rMas.classList.toggle('recommended', allDone);
          if (rRev) rRev.classList.toggle('recommended', count > 0 && !allDone);
          window.DeckEngine.renderMobileStickyBar();
        };

        stage.querySelectorAll('.tool-row[data-tool-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const sel = window.getSelection ? window.getSelection().toString().trim() : '';
            if (sel.length >= 2) return;
            const idx = Number(btn.getAttribute('data-tool-idx'));
            if (st.extra.recalledTools.has(idx)) {
              st.extra.recalledTools.delete(idx);
              btn.classList.remove('checked');
              btn.setAttribute('aria-pressed', 'false');
              btn.querySelector('.tool-checkbox').innerHTML = '';
              syncToolHistory(btn, idx, false);
            } else {
              st.extra.recalledTools.add(idx);
              btn.classList.add('checked');
              btn.setAttribute('aria-pressed', 'true');
              btn.querySelector('.tool-checkbox').innerHTML = window.CalcIcons.svg('check', { size: 13 });
              syncToolHistory(btn, idx, true);
            }
            st.subMasteryMap[card.id] = Array.from(st.extra.recalledTools).sort((a, b) => a - b);
            StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
            updateMode2UI();
          });
        });

        const checkAllBtn = stage.querySelector('#checkAllToolsBtn');
        if (checkAllBtn) {
          checkAllBtn.addEventListener('click', () => {
            const allDone = st.extra.recalledTools.size === card.tools.length;
            st.extra.recalledTools = new Set();
            if (!allDone) {
              card.tools.forEach((_, idx) => st.extra.recalledTools.add(idx));
              st.subMasteryMap[card.id] = card.tools.map((_, idx) => idx);
            } else {
              st.subMasteryMap[card.id] = [];
            }
            StorageAdapter.setJSON(STORAGE_KEYS.modA.SUBMASTERY, st.subMasteryMap);
            stage.querySelectorAll('.tool-row[data-tool-idx]').forEach(btn => {
              const idx = Number(btn.getAttribute('data-tool-idx'));
              const checked = st.extra.recalledTools.has(idx);
              btn.classList.toggle('checked', checked);
              btn.setAttribute('aria-pressed', String(checked));
              btn.querySelector('.tool-checkbox').innerHTML = checked ? window.CalcIcons.svg('check', { size: 13 }) : '';
              syncToolHistory(btn, idx, checked);
            });
            updateMode2UI();
          });
        }
      }
    },

    renderMobilePrimaryAction(card, st) {
      const hintInfo = getHintButtonInfo(card, st);
      return `
        <button type="button" class="reveal-btn" id="mobRevealBtn">הצג תשובה</button>
        <button type="button" class="hint-btn" id="mobHintBtn" ${hintInfo.disabled ? 'disabled' : ''}>${hintInfo.label}</button>
      `;
    },

    bindMobilePrimaryAction(bar, card, st) {
      const r = bar.querySelector('#mobRevealBtn');
      const h = bar.querySelector('#mobHintBtn');
      if (r) r.addEventListener('click', () => { st.extra.revealed = true; window.DeckEngine.renderCard(); });
      if (h) h.addEventListener('click', () => { triggerHint(card, st); window.DeckEngine.renderCard(); });
    },

    handleKeyDown(e, card, st) {
      if (e.code === 'Space' && !st.extra.revealed) {
        e.preventDefault();
        st.extra.revealed = true;
        window.DeckEngine.renderCard();
        return true;
      }
      if ((e.key === 'h' || e.key === 'H' || e.key === 'י') && !st.extra.revealed) {
        e.preventDefault();
        const hintInfo = getHintButtonInfo(card, st);
        if (!hintInfo.disabled) {
          triggerHint(card, st);
          window.DeckEngine.renderCard();
        }
        return true;
      }
      if ((e.key === 'r' || e.key === 'R' || e.key === 'ר') && !st.extra.revealed) {
        const inp = document.getElementById('recallInput');
        if (inp) {
          e.preventDefault();
          inp.focus();
          return true;
        }
      }
      return false;
    },

    getIndexTitle(card) {
      return card.title || card.goalTitle || '';
    },

    getIndexMeta(card) {
      return card.topic || '';
    },

    getSearchText(card) {
      const itemsText = getCheckableUnits(card)
        .map(u => `${u.data.label || ''} ${u.data.text || ''} ${u.data.note || ''}`)
        .join(' ');
      const toolsText = (card.tools || []).map(t => `${t.name || ''} ${t.when || ''}`).join(' ');
      const ceText = [
        ...(card.claims || []),
        ...(card.formulas || []).map(f => typeof f === 'string' ? f : `${f.expr} ${f.label || ''}`),
        ...(card.refutations || []).map(r => `${r.claim} ${r.example} ${r.why}`),
        ...(card.kills || [])
      ].join(' ');
      return `${card.title || ''} ${card.goalTitle || ''} ${card.topic || ''} ${card.trigger || ''} ${card.trap || ''} ${itemsText} ${toolsText} ${ceText}`;
    },

    renderReadingContent
  };

  window.CalcModules = window.CalcModules || {};
  window.CalcModules.modA = ModuleA;
})();
