// =========================================================================
// Local Active-Recall Matcher (Zero-AI, Hebrew + Math Normalization)
// Exposes window.CalcRecallMatcher
// =========================================================================
(function (root) {
  'use strict';

  // Final Hebrew letters -> regular counterparts
  const FINAL_LETTER_MAP = {
    'ך': 'כ',
    'ם': 'מ',
    'ן': 'נ',
    'ף': 'פ',
    'ץ': 'צ'
  };

  const FINAL_LETTER_RE = /[ךםןףץ]/g;
  const HEBREW_NIQQUD_RE = /[\u0591-\u05C7]/g;
  const QUOTES_GERESH_RE = /[׳״'"`’‘“”]/g;
  const PUNCT_DASH_RE = /[.,;:!?()\[\]{}\-–—־]/g;
  const PURE_HEBREW_RE = /^[\u05D0-\u05EA]+$/;
  const HAS_HEBREW_RE = /[\u05D0-\u05EA]/;

  // Common Hebrew prefixes (1-char, 2-char, and selected 3-char combos)
  const HEBREW_PREFIXES_1 = ['ה', 'ב', 'ל', 'מ', 'ו', 'ש', 'כ'];
  const HEBREW_PREFIXES_2 = [
    'וה', 'וב', 'ול', 'ומ', 'וש', 'וכ',
    'מה', 'שה', 'שב', 'של', 'שמ', 'שכ',
    'כש', 'כה', 'בה', 'לה'
  ];
  const HEBREW_PREFIXES_3 = ['כשה', 'ושה', 'ושב', 'ושל', 'ובה', 'ולה', 'ומה'];

  // Math-like detection for keywords and segments
  const MATH_LIKE_RE = /[0-9^/<>=|()\[\]\\√ⁿ¹²³⁰-⁹⁺⁻₀-₉₊₋ₙₖ⁄½⅓¼⅔¾]|≥|≤|≠|∞|ε|ϵ|±|∓|→|⇒|⇔|∀|∃|∈|∉/;

  const SUPER_CHAR_MAP = {
    '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
    '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
    '⁺': '+', '⁻': '-', 'ⁿ': 'n'
  };
  const SUB_CHAR_MAP = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '₊': '+', '₋': '-', 'ₙ': 'n', 'ₖ': 'k'
  };
  const VULGAR_FRAC_MAP = {
    '½': '1/2', '⅓': '1/3', '¼': '1/4', '⅔': '2/3', '¾': '3/4'
  };

  function expandUnicodeScripts(str) {
    return String(str || '')
      .replace(/[½⅓¼⅔¾]/g, ch => VULGAR_FRAC_MAP[ch] || ch)
      .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+)⁄([₀₁₂₃₄₅₆₇₈₉ₙₖ]+)/g, (_, num, den) => {
        const n = Array.from(num).map(c => SUPER_CHAR_MAP[c] || c).join('');
        const d = Array.from(den).map(c => SUB_CHAR_MAP[c] || c).join('');
        return `${n}/${d}`;
      })
      .replace(/⁄/g, '/')
      .replace(/ⁿ√/g, 'rootn')
      .replace(/ₙₖ/g, '_{n_k}')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ]+/g, m => {
        const inner = Array.from(m).map(ch => SUPER_CHAR_MAP[ch] || ch).join('');
        return `^{${inner}}`;
      })
      .replace(/[₀₁₂₃₄₅₆₇₈₉₊₋ₙₖ]+/g, m => {
        const inner = Array.from(m).map(ch => SUB_CHAR_MAP[ch] || ch).join('');
        return `_{${inner}}`;
      });
  }

  // Words that carry too little signal alone (used for label fallback & generic-input guard)
  const RAW_STOP_WORDS = [
    'של', 'על', 'עם', 'אם', 'אז', 'לכל', 'קיים', 'קיימת', 'קיימים',
    'הוא', 'היא', 'הם', 'הן', 'את', 'או', 'גם', 'לא', 'אין', 'יש',
    'תנאי', 'מקרה', 'משפט', 'הגדרת', 'הגדרה', 'סדרה', 'סדרות',
    'גבול', 'גבולות', 'תכונת', 'תכונה', 'עיקרון', 'עקרון', 'כלל',
    'טענה', 'מסקנה', 'למה', 'קבוצה', 'קבוצות', 'מספר', 'מספרים',
    'איבר', 'איברים', 'תהי', 'יהי', 'כך', 'כי', 'רק', 'כל', 'בין',
    'אל', 'עד', 'זה', 'זו', 'אלו', 'מתקיים', 'מתקיימת', 'נובע',
    'עבור', 'כאשר', 'אשר', 'אי'
  ];

  // Known antonym / distinct math concept pairs that must NOT fuzzy-match each other
  const RAW_CONFUSABLE_PAIRS = [
    ['מקסימום', 'מינימום'],
    ['מלעיל', 'מלרע'],
    ['גבול', 'גדול'],
    ['עולה', 'יורדת'],
    ['חיובית', 'שלילית'],
    ['limsup', 'liminf']
  ];

  // -----------------------------------------------------------------------
  // 1. Hebrew Normalization & Prefix Stripping
  // -----------------------------------------------------------------------

  const BIDI_CONTROLS_RE = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

  function stripBidiControls(str) {
    return String(str || '').replace(BIDI_CONTROLS_RE, '');
  }

  function normalizeHebrew(str) {
    if (str == null) return '';
    return stripBidiControls(str)
      .replace(HEBREW_NIQQUD_RE, '')
      .replace(FINAL_LETTER_RE, ch => FINAL_LETTER_MAP[ch])
      .replace(QUOTES_GERESH_RE, '')
      .replace(PUNCT_DASH_RE, ' ')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  const STOP_WORDS = new Set(RAW_STOP_WORDS.map(normalizeHebrew).filter(Boolean));

  const CONFUSABLE_MAP = new Map();
  for (const [aRaw, bRaw] of RAW_CONFUSABLE_PAIRS) {
    const a = normalizeHebrew(aRaw);
    const b = normalizeHebrew(bRaw);
    if (!CONFUSABLE_MAP.has(a)) CONFUSABLE_MAP.set(a, new Set());
    if (!CONFUSABLE_MAP.has(b)) CONFUSABLE_MAP.set(b, new Set());
    CONFUSABLE_MAP.get(a).add(b);
    CONFUSABLE_MAP.get(b).add(a);
  }

  function isConfusablePair(a, b) {
    const set = CONFUSABLE_MAP.get(a);
    return Boolean(set && set.has(b));
  }

  function stripHebrewPrefix(word) {
    const w = normalizeHebrew(word);
    if (!w) return [];
    const variants = new Set([w]);

    if (!PURE_HEBREW_RE.test(w) || w.length < 4) {
      return [w];
    }

    for (const p1 of HEBREW_PREFIXES_1) {
      if (w.startsWith(p1) && w.length - 1 >= 3) {
        variants.add(w.slice(1));
      }
    }

    if (w.length >= 5) {
      for (const p2 of HEBREW_PREFIXES_2) {
        if (w.startsWith(p2) && w.length - 2 >= 3) {
          variants.add(w.slice(2));
        }
      }
    }

    if (w.length >= 6) {
      for (const p3 of HEBREW_PREFIXES_3) {
        if (w.startsWith(p3) && w.length - 3 >= 3) {
          variants.add(w.slice(3));
        }
      }
    }

    return Array.from(variants);
  }

  function isStopWord(word) {
    if (!word) return true;
    if (STOP_WORDS.has(word)) return true;
    if (PURE_HEBREW_RE.test(word) && word.length >= 4) {
      for (const variant of stripHebrewPrefix(word)) {
        if (STOP_WORDS.has(variant)) return true;
      }
    }
    return false;
  }

  // -----------------------------------------------------------------------
  // 2. Math Normalization
  // -----------------------------------------------------------------------

  // Read a balanced `{...}` group starting at `openIdx` (which must be `{`).
  // Returns `{ content, nextIdx }` or null if unbalanced.
  function readBraceGroup(str, openIdx) {
    if (openIdx >= str.length || str[openIdx] !== '{') return null;
    let depth = 0;
    for (let i = openIdx; i < str.length; i++) {
      if (str[i] === '{') depth++;
      else if (str[i] === '}') {
        depth--;
        if (depth === 0) {
          return { content: str.slice(openIdx + 1, i), nextIdx: i + 1 };
        }
      }
    }
    return null;
  }

  // Read a balanced `[...]` group starting at `openIdx` (which must be `[`).
  function readBracketGroup(str, openIdx) {
    if (openIdx >= str.length || str[openIdx] !== '[') return null;
    let depth = 0;
    for (let i = openIdx; i < str.length; i++) {
      if (str[i] === '[') depth++;
      else if (str[i] === ']') {
        depth--;
        if (depth === 0) {
          return { content: str.slice(openIdx + 1, i), nextIdx: i + 1 };
        }
      }
    }
    return null;
  }

  function skipSpaces(str, idx) {
    while (idx < str.length && /\s/.test(str[idx])) idx++;
    return idx;
  }

  function expandLatexStructures(input) {
    let s = input;
    // Iterate to handle nested structures like \frac{1}{\sqrt{n}} or \text{...}
    for (let pass = 0; pass < 6; pass++) {
      let changed = false;

      // 1. Unwrap \text{...}, \mathrm{...}, \mathbf{...}, \mathbb{...}, \operatorname{...}
      const wrapperRe = /\\(?:text|mathrm|mathbf|mathbb|operatorname)(?![a-zA-Z])/g;
      let out = '';
      let last = 0;
      let m;
      while ((m = wrapperRe.exec(s)) !== null) {
        const argStart = skipSpaces(s, m.index + m[0].length);
        const grp = readBraceGroup(s, argStart);
        if (grp) {
          out += s.slice(last, m.index) + grp.content;
          last = grp.nextIdx;
          wrapperRe.lastIndex = last;
          changed = true;
        }
      }
      if (last > 0) {
        s = out + s.slice(last);
      }

      // 2. Replace \frac{a}{b} -> a/b
      const fracRe = /\\d?frac(?![a-zA-Z])/g;
      out = '';
      last = 0;
      while ((m = fracRe.exec(s)) !== null) {
        const g1Start = skipSpaces(s, m.index + m[0].length);
        const g1 = readBraceGroup(s, g1Start);
        if (g1) {
          const g2Start = skipSpaces(s, g1.nextIdx);
          const g2 = readBraceGroup(s, g2Start);
          if (g2) {
            out += s.slice(last, m.index) + g1.content + '/' + g2.content;
            last = g2.nextIdx;
            fracRe.lastIndex = last;
            changed = true;
          }
        }
      }
      if (last > 0) {
        s = out + s.slice(last);
      }

      // 3. Replace \sqrt[n]{x} -> rootn(x) and \sqrt{x} -> sqrt(x)
      const sqrtRe = /\\sqrt(?![a-zA-Z])/g;
      out = '';
      last = 0;
      while ((m = sqrtRe.exec(s)) !== null) {
        let cursor = skipSpaces(s, m.index + m[0].length);
        let deg = null;
        if (s[cursor] === '[') {
          const brk = readBracketGroup(s, cursor);
          if (brk) {
            deg = brk.content;
            cursor = skipSpaces(s, brk.nextIdx);
          }
        }
        const rad = readBraceGroup(s, cursor);
        if (rad) {
          const replacement = deg !== null
            ? `root${deg}(${rad.content})`
            : `sqrt(${rad.content})`;
          out += s.slice(last, m.index) + replacement;
          last = rad.nextIdx;
          sqrtRe.lastIndex = last;
          changed = true;
        }
      }
      if (last > 0) {
        s = out + s.slice(last);
      }

      if (!changed) break;
    }
    return s;
  }

  // Strip redundant outer parentheses ONLY if they match each other AND
  // do not enclose a top-level comma (preserving intervals/tuples like `(0,1)`).
  function stripRedundantOuterParens(str) {
    let s = str;
    while (s.length >= 2 && s[0] === '(' && s[s.length - 1] === ')') {
      let depth = 0;
      let wrapsWhole = true;
      let hasTopLevelComma = false;

      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth === 0 && i < s.length - 1) {
            wrapsWhole = false;
            break;
          }
        } else if (ch === ',' && depth === 1) {
          hasTopLevelComma = true;
        }
      }

      if (wrapsWhole && depth === 0 && !hasTopLevelComma) {
        s = s.slice(1, -1);
      } else {
        break;
      }
    }
    return s;
  }

  function normalizeMath(str) {
    if (str == null) return '';
    let s = stripBidiControls(str);

    // Strip $ delimiters and expand Unicode superscripts/subscripts (e.g. aₙ -> a_{n}, (-1)ⁿ -> (-1)^{n})
    s = expandUnicodeScripts(s.replace(/\$/g, ''));

    // Expand \text, \frac, \sqrt structurally
    s = expandLatexStructures(s);

    // Normalize absolute-value bars (\lvert, \rvert, \vert -> |)
    s = s.replace(/\\(?:lvert|rvert|vert)(?![a-zA-Z])/g, '|');

    // Strip LaTeX sizing, display, spacing, and multiplication-dot commands
    s = s.replace(
      /\\(?:displaystyle|textstyle|scriptstyle|left|right|Biggl|Biggr|biggl|biggr|Bigl|Bigr|bigl|bigr|Bigg|bigg|Big|big|qquad|quad|cdots|ldots|dots|cdot)(?![a-zA-Z])/g,
      ''
    );
    s = s.replace(/\\[;,:\!]/g, '');

    // Normalize Unicode & LaTeX mathematical operators/symbols
    s = s
      .replace(/\\(?:geq|ge)(?![a-zA-Z])|≥/g, '>=')
      .replace(/\\(?:leq|le)(?![a-zA-Z])|≤/g, '<=')
      .replace(/\\(?:neq|ne)(?![a-zA-Z])|≠/g, '!=')
      .replace(/\\infty(?![a-zA-Z])|∞|אינסוף/g, 'infty')
      .replace(/\\(?:varepsilon|epsilon)(?![a-zA-Z])|[εϵ]|אפסילון/g, 'eps')
      .replace(/ⁿ√/g, 'rootn')
      .replace(/√/g, 'sqrt')
      .replace(/שורש/g, 'sqrt')
      .replace(/\\pm(?![a-zA-Z])|±/g, '+-')
      .replace(/\\mp(?![a-zA-Z])|∓/g, '-+')
      .replace(/\\(?:longrightarrow|rightarrow|to)(?![a-zA-Z])|→/g, '->')
      .replace(/\\(?:implies|Rightarrow)(?![a-zA-Z])|⇒/g, '=>')
      .replace(/\\(?:iff|Leftrightarrow)(?![a-zA-Z])|⇔/g, '<=>')
      .replace(/\\forall(?![a-zA-Z])|∀/g, 'forall')
      .replace(/\\exists(?![a-zA-Z])|∃/g, 'exists')
      .replace(/\\notin(?![a-zA-Z])|∉/g, 'notin')
      .replace(/\\in(?![a-zA-Z])|∈/g, 'in')
      // Math functions (longer names before shorter prefixes)
      .replace(/\\limsup(?![a-zA-Z])/g, 'limsup')
      .replace(/\\liminf(?![a-zA-Z])/g, 'liminf')
      .replace(/\\lim(?![a-zA-Z])/g, 'lim')
      .replace(/\\sup(?![a-zA-Z])/g, 'sup')
      .replace(/\\inf(?![a-zA-Z])/g, 'inf')
      .replace(/\\max(?![a-zA-Z])/g, 'max')
      .replace(/\\min(?![a-zA-Z])/g, 'min')
      .replace(/\\(sin|cos|tan|ln|log|exp)(?![a-zA-Z])/g, '$1')
      // Normalize Unicode minus/dashes to ASCII hyphen-minus
      .replace(/[−–—]/g, '-');

    // Unwrap simple single-token superscript/subscript braces: `(-1)^{n}` -> `(-1)^n`, `a_{n}` -> `a_n`
    s = s.replace(/([_^])\{([a-zA-Z0-9+-]+)\}/g, '$1$2');

    // Lowercase and remove all whitespace
    s = s.toLowerCase().replace(/\s+/g, '');

    // Backward-compatible infinity aliases in expressions (`1^inf`, `1/inf`, `inf-inf`, `->inf`, `+-inf`)
    s = s
      .replace(/1\^inf(?![a-z])/g, '1^infty')
      .replace(/1\/inf(?![a-z])/g, '1/infty')
      .replace(/(?<![a-z])inf-inf(?![a-z])/g, 'infty-infty')
      .replace(/->([+-])?inf(?![a-z])/g, '->$1infty')
      .replace(/([+-]{1,2})inf(?![a-z])/g, '$1infty');

    // Remove redundant outer parentheses (preserving intervals like (0,1))
    s = stripRedundantOuterParens(s);

    return s;
  }

  // -----------------------------------------------------------------------
  // 3. Smart Multi-Input Splitting
  // -----------------------------------------------------------------------

  // Split string on a single-char separator at bracket-depth 0 (ignoring escaped `\;`).
  function splitTopLevel(str, separator) {
    const parts = [];
    let depthParen = 0;
    let depthBracket = 0;
    let depthBrace = 0;
    let start = 0;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '\\' && i + 1 < str.length) {
        // Skip escaped char (e.g. `\;`, `\{`, `\}`)
        i++;
        continue;
      }
      if (ch === '(') depthParen++;
      else if (ch === ')' && depthParen > 0) depthParen--;
      else if (ch === '[') depthBracket++;
      else if (ch === ']' && depthBracket > 0) depthBracket--;
      else if (ch === '{') depthBrace++;
      else if (ch === '}' && depthBrace > 0) depthBrace--;
      else if (
        ch === separator &&
        depthParen === 0 &&
        depthBracket === 0 &&
        depthBrace === 0
      ) {
        parts.push(str.slice(start, i));
        start = i + 1;
      }
    }
    parts.push(str.slice(start));
    return parts;
  }

  // Detect a bare math variable / list element like `x`, `y`, `a_n`, `x_1`, `...`
  function isBareMathVar(str) {
    const t = str.trim().replace(/^\$|\$$/g, '');
    return /^(?:[a-zA-Z](?:_\{?[a-zA-Z0-9]+\}?)?|\\dots|\\ldots|\.\.\.)$/.test(t);
  }

  // Split a chunk into lines/semicolon segments (before comma splitting).
  function splitLinesAndSemicolons(rawInput) {
    if (rawInput == null) return [];
    const lines = String(rawInput).split(/\r?\n/);
    const chunks = [];
    for (const line of lines) {
      const semiParts = splitTopLevel(line, ';');
      for (const part of semiParts) {
        const trimmed = part.trim();
        if (trimmed) chunks.push(trimmed);
      }
    }
    return chunks;
  }

  // Decide whether a top-level comma between `left` and `right` should be kept intact.
  function shouldKeepCommaTogether(left, right) {
    const l = left.trim();
    const r = right.trim();
    if (!l || !r) return false;

    // If both sides contain `=` (e.g. `a_n = n, b_n = -n`), keep together as one entry
    if (l.includes('=') && r.includes('=')) {
      return true;
    }

    // Keep math variable declarations together (e.g. `x, y > 0`, `a_n, b_n -> L`, `x_1, ..., x_n >= 0`)
    if (!HAS_HEBREW_RE.test(l) && isBareMathVar(l)) {
      return true;
    }
    if (!HAS_HEBREW_RE.test(r) && isBareMathVar(r) && !HAS_HEBREW_RE.test(l)) {
      return true;
    }

    return false;
  }

  function splitChunkOnCommas(chunk) {
    const rawParts = splitTopLevel(chunk, ',');
    if (rawParts.length <= 1) {
      const t = chunk.trim();
      return t ? [t] : [];
    }

    const merged = [];
    let current = rawParts[0];

    for (let i = 1; i < rawParts.length; i++) {
      const next = rawParts[i];
      if (shouldKeepCommaTogether(current, next)) {
        current = current + ',' + next;
      } else {
        const trimmed = current.trim();
        if (trimmed) merged.push(trimmed);
        current = next;
      }
    }
    const tail = current.trim();
    if (tail) merged.push(tail);
    return merged;
  }

  function splitMultiInput(rawInput) {
    const chunks = splitLinesAndSemicolons(rawInput);
    const result = [];
    for (const chunk of chunks) {
      const parts = splitChunkOnCommas(chunk);
      for (const p of parts) {
        result.push(p);
      }
    }
    return result;
  }

  // -----------------------------------------------------------------------
  // 4. Tokenization, Fuzzy Distance & Slot Matching
  // -----------------------------------------------------------------------

  function levenshtein(a, b, maxDist) {
    const m = a.length;
    const n = b.length;
    if (Math.abs(m - n) > maxDist) return maxDist + 1;
    if (a === b) return 0;

    let prev = new Array(n + 1);
    let curr = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;

    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      let rowMin = curr[0];
      const ca = a.charCodeAt(i - 1);

      for (let j = 1; j <= n; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        let val = prev[j] + 1;
        const ins = curr[j - 1] + 1;
        const sub = prev[j - 1] + cost;
        if (ins < val) val = ins;
        if (sub < val) val = sub;
        curr[j] = val;
        if (val < rowMin) rowMin = val;
      }

      if (rowMin > maxDist) return maxDist + 1;
      const tmp = prev;
      prev = curr;
      curr = tmp;
    }

    return prev[n];
  }

  function tokenizeWords(str) {
    const norm = normalizeHebrew(str);
    if (!norm) return [];
    return norm.split(' ').filter(Boolean);
  }

  // Match a single normalized keyword word against a single normalized segment word
  // using prefix stripping, substring match (len >= 4), and bounded Levenshtein distance.
  function wordMatches(kwWord, segWord) {
    if (!kwWord || !segWord) return false;
    if (kwWord === segWord) return true;

    const kwVariants = stripHebrewPrefix(kwWord);
    const segVariants = stripHebrewPrefix(segWord);

    for (const kv of kwVariants) {
      for (const sv of segVariants) {
        if (kv === sv) return true;

        // Substring match for tokens >= 4 chars (e.g. `מונוטונ` matches `מונוטונית`)
        if (kv.length >= 4 && sv.includes(kv)) return true;
        if (sv.length >= 4 && kv.startsWith(sv)) return true;

        // Fuzzy Levenshtein match: <= 1 for length 4-6, <= 2 for length >= 7
        if (kv.length >= 4 && sv.length >= 4 && !isConfusablePair(kv, sv)) {
          const maxDist = kv.length >= 7 ? 2 : 1;
          if (levenshtein(kv, sv, maxDist) <= maxDist) {
            return true;
          }
        }
      }
    }

    return false;
  }

  function phraseMatchesSegmentWords(phrase, segWords) {
    const kwWords = tokenizeWords(phrase);
    if (kwWords.length === 0 || segWords.length === 0) return false;

    return kwWords.every(kw => segWords.some(sw => wordMatches(kw, sw)));
  }

  // Math substring check with digit-boundary protection on trailing digits
  // (e.g. `x>-1` should not falsely match `x>-10`).
  function mathSubstringMatches(normKw, normSeg) {
    if (!normKw || !normSeg) return false;
    const endsWithDigit = /\d$/.test(normKw);
    let idx = normSeg.indexOf(normKw);
    while (idx !== -1) {
      if (!endsWithDigit) return true;
      const afterIdx = idx + normKw.length;
      if (afterIdx >= normSeg.length || !/\d/.test(normSeg[afterIdx])) {
        return true;
      }
      idx = normSeg.indexOf(normKw, idx + 1);
    }
    return false;
  }

  // Determine whether a keyword string uses `+` as an AND-combinator (e.g. `עולה+חסומ`)
  // versus arithmetic addition in a math expression (e.g. `(1+x)^n >= 1+nx`).
  function splitAndKeyword(kw) {
    if (!kw.includes('+')) return [kw];
    const parts = splitTopLevel(kw, '+');
    if (parts.length <= 1) return [kw];

    const trimmedParts = parts.map(p => p.trim());
    if (trimmedParts.some(p => !p)) return [kw];

    // If any part contains Hebrew, `+` at top level is an AND-combinator
    const hasHebrew = trimmedParts.some(p => HAS_HEBREW_RE.test(p));
    if (hasHebrew) return trimmedParts;

    // If none of the parts contain math operators/digits and all are 2+ letter words
    // (e.g. `sup+inf`, `am+gm`), treat as AND-combinator
    const allWordLike = trimmedParts.every(p => /^[a-zA-Z]{2,}$/.test(p));
    if (allWordLike) return trimmedParts;

    // Otherwise it's a mathematical expression containing `+`
    return [kw];
  }

  function singleKeywordPartMatches(part, segmentInfo) {
    const trimmed = part.trim();
    if (!trimmed) return false;

    const hasHebrew = HAS_HEBREW_RE.test(trimmed);
    const isMathLike = MATH_LIKE_RE.test(trimmed);

    // Pure math keyword (no Hebrew): normalized math substring match
    if (isMathLike && !hasHebrew) {
      const normKw = normalizeMath(trimmed);
      return mathSubstringMatches(normKw, segmentInfo.normMath);
    }

    // Pure Hebrew/English word or phrase keyword
    if (!isMathLike) {
      return phraseMatchesSegmentWords(trimmed, segmentInfo.words);
    }

    // Mixed Hebrew + math keyword: match Hebrew words AND math expression if both exist
    const hebrewOnly = trimmed
      .replace(/\$[^$]*\$/g, ' ')
      .replace(/[0-9^/<>=|()\[\]\\≥≤≠∞εϵ±∓→⇒⇔∀∃∈∉]+/g, ' ')
      .trim();
    const hebrewOk = !hebrewOnly || phraseMatchesSegmentWords(hebrewOnly, segmentInfo.words);
    const normMathPart = normalizeMath(trimmed.replace(/[\u05D0-\u05EA]+/g, ''));
    const mathOk = !normMathPart || mathSubstringMatches(normMathPart, segmentInfo.normMath);
    if (!hebrewOnly && !normMathPart) return false;
    return hebrewOk && mathOk;
  }

  function keywordMatchesSegment(keyword, segmentInfo) {
    if (!keyword || typeof keyword !== 'string') return false;
    const andParts = splitAndKeyword(keyword);
    return andParts.every(part => singleKeywordPartMatches(part, segmentInfo));
  }

  // Extract meaningful Hebrew/English tokens (>= 3 chars, excluding stop words & inline LaTeX)
  function extractMeaningfulTokens(str) {
    if (!str) return [];
    // Remove inline LaTeX `$...$` so LaTeX command names don't pollute prose tokens
    const prose = String(str).replace(/\$[^$]*\$/g, ' ').replace(/\\[a-zA-Z]+/g, ' ');
    const words = tokenizeWords(prose);
    const meaningful = [];
    const seen = new Set();

    for (const w of words) {
      if (w.length < 3) continue;
      if (/^\d+$/.test(w)) continue;
      if (isStopWord(w)) continue;
      if (!seen.has(w)) {
        seen.add(w);
        meaningful.push(w);
      }
    }
    return meaningful;
  }

  function buildSegmentInfo(segment) {
    const trimmed = String(segment || '').trim();
    const words = tokenizeWords(trimmed);
    const meaningfulWords = extractMeaningfulTokens(trimmed);
    const normMath = normalizeMath(trimmed);
    const hasMathContent = MATH_LIKE_RE.test(trimmed);
    const isSingleChar = trimmed.length === 1;

    // Guard against empty or single generic-word inputs (e.g. "גבול", "סדרה")
    // Note: 1-char inputs are allowed through here so exact 1-char keywords (e.g. 'e', '2') can match.
    const isTooShortOrGeneric =
      trimmed.length === 0 ||
      (!hasMathContent && words.length === 1 && trimmed.length >= 2 && isStopWord(words[0]));

    return {
      raw: trimmed,
      words,
      meaningfulWords,
      normMath,
      hasMathContent,
      isSingleChar,
      isTooShortOrGeneric
    };
  }

  function matchesSlotByKeywords(slot, segInfo) {
    if (!Array.isArray(slot.keywords) || slot.keywords.length === 0) return false;
    return slot.keywords.some(kw => keywordMatchesSegment(kw, segInfo));
  }

  function extractSlotMathExpressions(slot) {
    const exprs = [];
    if (slot.eq) exprs.push(slot.eq);
    if (slot.text) {
      const re = /\$([^$]+)\$/g;
      let m;
      while ((m = re.exec(String(slot.text))) !== null) {
        if (m[1]) exprs.push(m[1]);
      }
    }
    return exprs;
  }

  function matchesSlotByFormulaFallback(slot, segInfo) {
    if (!segInfo.hasMathContent || segInfo.normMath.length < 4) return false;
    const exprs = extractSlotMathExpressions(slot);
    if (exprs.length === 0) return false;

    for (const expr of exprs) {
      const normExpr = normalizeMath(expr);
      if (!normExpr || normExpr.length < 3) continue;
      if (segInfo.normMath === normExpr) return true;
      if (segInfo.normMath.length >= 5 && mathSubstringMatches(segInfo.normMath, normExpr)) return true;
      if (normExpr.length >= 5 && mathSubstringMatches(normExpr, segInfo.normMath)) return true;
    }
    return false;
  }

  function matchesSlotByLabelFallback(slot, segInfo) {
    if (!slot.label || segInfo.meaningfulWords.length === 0) return false;
    const labelTokens = extractMeaningfulTokens(slot.label);
    if (labelTokens.length === 0) return false;

    let matchCount = 0;
    for (const lt of labelTokens) {
      if (segInfo.meaningfulWords.some(sw => wordMatches(lt, sw))) {
        matchCount++;
      }
    }

    if (matchCount === 0) return false;
    const ratio = matchCount / labelTokens.length;
    return ratio >= 0.6 || matchCount >= 2;
  }

  // Match a single segment against all slots; returns array of matched slot ids.
  function matchSegmentAgainstSlots(segment, slots) {
    const segInfo = buildSegmentInfo(segment);
    if (segInfo.isTooShortOrGeneric) return [];

    // 1-char inputs ONLY match explicit exact 1-char keywords (e.g. 'e', '2')
    if (segInfo.isSingleChar) {
      const target = segInfo.raw.toLowerCase();
      const singleHits = [];
      for (const slot of slots) {
        if (!Array.isArray(slot.keywords)) continue;
        if (slot.keywords.some(kw => typeof kw === 'string' && kw.trim().toLowerCase() === target)) {
          singleHits.push(slot.id);
        }
      }
      return singleHits;
    }

    const matchedIds = [];
    const matchedSet = new Set();

    // Pass 1: Explicit slot.keywords (highest precision)
    for (const slot of slots) {
      if (matchesSlotByKeywords(slot, segInfo)) {
        if (!matchedSet.has(slot.id)) {
          matchedSet.add(slot.id);
          matchedIds.push(slot.id);
        }
      }
    }

    const hadKeywordMatch = matchedIds.length > 0;

    // Pass 2: Auto-fallback from slot.label or slot.eq / inline math in slot.text
    // Always evaluate slots without curated keywords; evaluate slots with curated
    // keywords only when Pass 1 produced no matches for this segment.
    for (const slot of slots) {
      if (matchedSet.has(slot.id)) continue;
      const hasKeywords = Array.isArray(slot.keywords) && slot.keywords.length > 0;
      if (hasKeywords && hadKeywordMatch) continue;

      if (matchesSlotByLabelFallback(slot, segInfo) || matchesSlotByFormulaFallback(slot, segInfo)) {
        matchedSet.add(slot.id);
        matchedIds.push(slot.id);
      }
    }

    return matchedIds;
  }

  function matchRecallInput(rawInput, slots, alreadyUnlockedSet) {
    const result = {
      matchedIds: [],
      alreadyMatchedIds: [],
      unmatchedSegments: []
    };

    const cleanInput = stripBidiControls(rawInput);
    if (!cleanInput || !Array.isArray(slots) || slots.length === 0) {
      return result;
    }

    const unlocked = alreadyUnlockedSet instanceof Set
      ? alreadyUnlockedSet
      : new Set(alreadyUnlockedSet || []);

    const matchedNewSet = new Set();
    const alreadyMatchedSet = new Set();

    function recordSlotMatches(ids) {
      for (const id of ids) {
        if (unlocked.has(id)) {
          if (!alreadyMatchedSet.has(id)) {
            alreadyMatchedSet.add(id);
            result.alreadyMatchedIds.push(id);
          }
        } else if (!matchedNewSet.has(id)) {
          matchedNewSet.add(id);
          result.matchedIds.push(id);
        }
      }
    }

    // Process line/semicolon chunks so we can handle both comma-separated items
    // AND comma-containing single phrases (e.g. `עולה, חסומה` or `a_n = n, b_n = -n`).
    const chunks = splitLinesAndSemicolons(cleanInput);

    for (const chunk of chunks) {
      const segments = splitChunkOnCommas(chunk);
      const chunkUnmatched = [];

      for (const seg of segments) {
        let hits = matchSegmentAgainstSlots(seg, slots);

        // If a segment kept top-level commas (e.g. `a_n = n, b_n = -n`), also test
        // its individual comma-parts so either combined or split slots can match.
        const rawSubParts = splitTopLevel(seg, ',').map(s => s.trim()).filter(Boolean);
        if (rawSubParts.length > 1) {
          const combinedHits = new Set(hits);
          for (const sub of rawSubParts) {
            for (const id of matchSegmentAgainstSlots(sub, slots)) {
              combinedHits.add(id);
            }
          }
          hits = Array.from(combinedHits);
        }

        if (hits.length > 0) {
          recordSlotMatches(hits);
        } else {
          chunkUnmatched.push(seg);
        }
      }

      // If a comma-split chunk had unmatched pieces (e.g. `עולה, חסומה מלעיל`),
      // test the whole unsplit chunk as a fallback for AND-combo keywords.
      if (segments.length > 1 && chunkUnmatched.length > 0) {
        const wholeHits = matchSegmentAgainstSlots(chunk, slots);
        const novelWholeHits = wholeHits.filter(
          id => !matchedNewSet.has(id) && !alreadyMatchedSet.has(id)
        );
        if (novelWholeHits.length > 0) {
          recordSlotMatches(novelWholeHits);
          chunkUnmatched.length = 0;
        } else if (wholeHits.length > 0 && chunkUnmatched.length === segments.length) {
          chunkUnmatched.length = 0;
        }
      }

      for (const u of chunkUnmatched) {
        result.unmatchedSegments.push(u);
      }
    }

    return result;
  }

  // -----------------------------------------------------------------------
  // Public API
  // -----------------------------------------------------------------------

  const api = {
    normalizeHebrew,
    stripHebrewPrefix,
    normalizeMath,
    splitMultiInput,
    matchRecallInput
  };

  if (typeof root !== 'undefined') {
    root.CalcRecallMatcher = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
