---
name: content-authoring
description: Workflow for adding or editing theorems, open questions, multiple-choice items, hints, or counterexamples in js/data/data-a.js, js/data/data-b.js, and js/data/data-c.js.
---

# Content Authoring Workflow

Follow this workflow whenever adding or editing mathematical content in `js/data/data-a.js`, `js/data/data-b.js`, or `js/data/data-c.js`.

## 1. Verify Scope & Course Terminology
- Confirm the item belongs strictly to lectures 1–7 of חדו״א 1ת (real numbers and sequences up to $\limsup/\liminf$ and Cauchy criterion). Never include functions, continuity, derivatives, or infinite series beyond partial sums.
- Cross-check definitions, theorem phrasing, and preconditions against `docs/sources/` and `docs/משפטים.md` (e.g., "הערכים המועמדים לגבול", explicit induction base/hypothesis/step, preconditions like $a_n > 0$ or boundedness).
- Use only canonical topic names from `window.CalcTopics.CANONICAL_TOPICS` in `js/core/topics.js`.
- **Forbidden text in UI/cards/hints/explanations:**
  - Never mention lecture numbers (e.g. "הרצאה 3", "מהרצאה 7").
  - Never use the word "זכירה" in UI text.
  - Never use UI emojis.

## 2. Format LaTeX & RTL Safely
- Wrap every JS string containing LaTeX commands (`\to`, `\pm`, `\frac`, `\exists`, `\neq`, `\infty`, etc.) in `String.raw\`...\``.
- Use `\lvert` and `\rvert` for absolute value — never `\left|` or `\right|`.
- Never put Hebrew words inside `\text{...}`, `$...$`, or `$$...$$`.
- Keep pure-LaTeX fields (such as `eq`) free of `$` delimiters, and mixed-text fields (such as `text`, `hint1`, `hint2`) with `$...$` only around math segments. Never double-wrap `$...$`.

## 3. Align Active Recall Keywords (`data-a.js`)
- When editing or adding items in `js/data/data-a.js`, ensure `keywords` match the normalization rules in `js/core/recall-matcher.js` (Hebrew final letters, common prefixes, and math symbol forms).

## 4. Finalize
- Bump the `?v=N` cache-buster query parameter for each edited `data-*.js` file in `index.html`.
- Run `node --check` on every modified JS file.
