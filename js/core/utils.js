// =========================================================================
// Shared UI & Math Utilities (KaTeX, Theme, Font, Toast, Swipe, Popovers)
// =========================================================================
(function () {
  'use strict';

  const { STORAGE_KEYS, StorageAdapter } = window.CalcStorage;

  let toastTimer = null;
  let currentFontScale = parseFloat(StorageAdapter.getString(STORAGE_KEYS.FONT, '1')) || 1;
  let currentTheme = StorageAdapter.getString(STORAGE_KEYS.THEME, 'light');

  function showToast(msg) {
    const toast = document.getElementById('toastEl');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function applyFontScale(scale) {
    if (typeof scale === 'number') {
      currentFontScale = Math.max(0.85, Math.min(1.25, Math.round(scale * 100) / 100));
      StorageAdapter.setString(STORAGE_KEYS.FONT, currentFontScale.toFixed(2));
    }
    document.documentElement.style.setProperty('--card-scale', currentFontScale.toFixed(2));
    return currentFontScale;
  }

  function changeFontScale(delta) {
    const next = applyFontScale(currentFontScale + delta);
    showToast(`גודל גופן: ${Math.round(next * 100)}%`);
  }

  function applyTheme(theme) {
    if (theme) {
      currentTheme = theme;
      StorageAdapter.setString(STORAGE_KEYS.THEME, currentTheme);
    }
    document.documentElement.setAttribute('data-theme', currentTheme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      const iconName = currentTheme === 'dark' ? 'sun' : 'moon';
      const label = currentTheme === 'dark' ? 'עבור למצב בהיר' : 'עבור למצב כהה';
      btn.innerHTML = window.CalcIcons
        ? `<span class="icon-slot">${window.CalcIcons.svg(iconName, { size: 16 })}</span>`
        : '';
      btn.title = label;
      btn.setAttribute('aria-label', label);
    }
    return currentTheme;
  }

  function toggleTheme() {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  }

  function renderKaTeX(element) {
    if (!element) return;
    if (typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(element, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false },
            { left: '\\[', right: '\\]', display: true }
          ],
          throwOnError: false,
          strict: false
        });
        element.querySelectorAll('.katex').forEach(k => {
          k.setAttribute('dir', 'ltr');
          if (k.closest('.katex-display, .math-parens')) return;
          const prev = k.previousSibling;
          const next = k.nextSibling;
          if (
            prev && prev.nodeType === Node.TEXT_NODE && prev.nodeValue.endsWith('(') &&
            next && next.nodeType === Node.TEXT_NODE && next.nodeValue.startsWith(')')
          ) {
            prev.nodeValue = prev.nodeValue.slice(0, -1);
            next.nodeValue = next.nodeValue.slice(1);
            const wrap = document.createElement('span');
            wrap.className = 'math-parens';
            k.parentNode.insertBefore(wrap, k);
            wrap.appendChild(document.createTextNode('('));
            wrap.appendChild(k);
            wrap.appendChild(document.createTextNode(')'));
          } else {
            if (prev && prev.nodeType === Node.TEXT_NODE && /(\(|[\u0590-\u05FF]-)$/.test(prev.nodeValue)) {
              prev.nodeValue = prev.nodeValue + '\u200F';
            }
            if (next && next.nodeType === Node.TEXT_NODE && /^\)/.test(next.nodeValue)) {
              next.nodeValue = '\u200F' + next.nodeValue;
            }
          }
        });
      } catch (e) {
        console.warn('KaTeX render error:', e);
      }
    }
  }

  function scrollCardIntoViewIfNeeded() {
    const stage = document.getElementById('cardStage');
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.top < 0 || rect.top > 180) {
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function bindSwipe(el, onPrev, onNext) {
    if (!el) return;
    let startX = 0;
    let startY = 0;
    let tracking = false;

    el.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) return;
      if (e.target.closest('.stmt-eq, .eq-block, .katex-display, .formula-box, .prompt-math-box')) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    el.addEventListener('touchend', e => {
      if (!tracking) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        // RTL: swipe right -> next, swipe left -> prev
        if (dx > 0) onNext();
        else onPrev();
      }
    }, { passive: true });
  }

  function closeAllPopovers() {
    document.querySelectorAll('.filter-popover.open').forEach(p => p.classList.remove('open'));
    document.querySelectorAll('[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  }

  function createTabPill(container, activeSelector) {
    if (!container) return { update: () => {} };
    let pill = container.querySelector(':scope > .tab-pill-indicator');
    if (!pill) {
      pill = document.createElement('span');
      pill.className = 'tab-pill-indicator';
      pill.setAttribute('aria-hidden', 'true');
      container.prepend(pill);
    }
    container.classList.add('has-pill');

    let initialized = false;

    function update(instant = false) {
      const active = container.querySelector(activeSelector);
      if (!active || active.offsetWidth === 0 || active.offsetHeight === 0) return;

      const snap = instant || !initialized;
      if (snap) pill.classList.add('is-instant');

      pill.style.width = `${active.offsetWidth}px`;
      pill.style.height = `${active.offsetHeight}px`;
      pill.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
      pill.classList.add('is-ready');

      if (snap) {
        void pill.offsetHeight;
        pill.classList.remove('is-instant');
        initialized = true;
      }
    }

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => update(true));
      ro.observe(container);
    }
    window.addEventListener('resize', () => update(true), { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => update(true));
    }

    return { update };
  }

  function triggerEnterAnimation(el, className) {
    if (!el || !className) return;
    el.classList.remove('view-enter', 'card-enter-next', 'card-enter-prev', 'card-enter-fade');
    void el.offsetWidth;
    el.classList.add(className);
  }

  function escapeAttr(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function truncateSafeMath(str, maxLen) {
    const s = String(str || '').trim();
    if (s.length <= maxLen) return s;
    let cut = s.slice(0, maxLen);
    // Avoid slicing inside an inline $...$ formula
    const dollarCount = (cut.match(/\$/g) || []).length;
    if (dollarCount % 2 === 1) {
      const nextDollar = s.indexOf('$', maxLen);
      if (nextDollar !== -1 && nextDollar - maxLen <= 35) {
        cut = s.slice(0, nextDollar + 1);
      } else {
        const lastDollar = cut.lastIndexOf('$');
        if (lastDollar > 20) cut = cut.slice(0, lastDollar).trimEnd();
      }
    }
    return cut.trimEnd() + '...';
  }

  window.CalcUtils = {
    showToast,
    shuffleArray,
    applyFontScale,
    changeFontScale,
    applyTheme,
    toggleTheme,
    renderKaTeX,
    scrollCardIntoViewIfNeeded,
    bindSwipe,
    closeAllPopovers,
    createTabPill,
    triggerEnterAnimation,
    escapeAttr,
    truncateSafeMath
  };
})();
