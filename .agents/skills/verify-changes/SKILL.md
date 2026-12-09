---
name: verify-changes
description: Pre-completion verification checklist for JS syntax, cache-busting query params, CSP compliance, RTL/KaTeX rules, and forbidden UI patterns.
---

# Verification Checklist

Run these checks before finishing any code or content change in this repository.

## 1. JavaScript Syntax
Run `node --check` on every modified `.js` file:
```bash
node --check <modified-file.js>
```

## 2. Cache-Busting (`?v=N`)
- Confirm that for every edited `.js` or `.css` file, its `?v=N` query parameter was incremented in `index.html` (and in `admin.html` if loaded there).

## 3. Architecture & CSP Compliance
- Confirm no ES module `import` or `export` statements were introduced.
- Confirm no inline `<script>` tags or unapproved external CDN URLs were added to `index.html` or `admin.html` without updating `<meta http-equiv="Content-Security-Policy">`.
- If any synced `localStorage` key was added or renamed, confirm it is registered in `ALLOWED_SYNC_KEYS` in `js/core/sync.js` and compatible with `firestore.rules`.

## 4. Content, RTL & Icon Rules
Check the git diff of modified files to verify none of the following were introduced:
- The word `"זכירה"` in UI strings.
- Lecture-number references (e.g., `הרצאה 1`..`הרצאה 7`) in UI/cards/hints/explanations.
- UI emojis (must use Lucide icons via `js/core/icons.js` with `aria-label` for icon-only controls).
- `\left|` or `\right|` (must use `\lvert` / `\rvert`).
- LaTeX commands in JS strings outside `String.raw\`...\``.
- `dir="ltr"` or `direction: ltr` on elements containing Hebrew text.
