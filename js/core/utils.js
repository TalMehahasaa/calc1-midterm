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
      const next = Math.max(0.85, Math.min(1.25, Math.round(scale * 100) / 100));
      if (next !== currentFontScale) {
        currentFontScale = next;
        StorageAdapter.setString(STORAGE_KEYS.FONT, currentFontScale.toFixed(2));
      }
    } else {
      const stored = parseFloat(StorageAdapter.getString(STORAGE_KEYS.FONT, '1'));
      currentFontScale = Number.isFinite(stored) ? Math.max(0.85, Math.min(1.25, stored)) : 1;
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
      if (theme !== currentTheme) {
        currentTheme = theme;
        StorageAdapter.setString(STORAGE_KEYS.THEME, currentTheme);
      }
    } else {
      currentTheme = StorageAdapter.getString(STORAGE_KEYS.THEME, 'light');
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
    const dailyView = document.getElementById('dailyView');
    const stage = (dailyView && !dailyView.classList.contains('hidden'))
      ? document.getElementById('dailyCardStage')
      : document.getElementById('cardStage');
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    // Only scroll if the card top is above the viewport (e.g. after scrolling a tall card)
    // or if the card starts below the main visible fold (e.g. > 65% down the viewport).
    if (rect.top < 0) {
      window.scrollTo({
        top: Math.max(0, window.scrollY + rect.top - 16),
        behavior: 'smooth'
      });
    } else if (rect.top > window.innerHeight * 0.65) {
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function bindSwipe(el, onPrev, onNext) {
    if (!el) return;
    let startX = 0;
    let startY = 0;
    let tracking = false;

    el.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) {
        tracking = false;
        return;
      }
      if (e.target.closest('.stmt-eq, .eq-block, .katex-display, .formula-box, .prompt-math-box')) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    el.addEventListener('touchcancel', () => {
      tracking = false;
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
    document.querySelectorAll('.dropdown-wrap [aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  }

  function createTabPill(container, activeSelector) {
    if (!container) return { update: () => {}, destroy: () => {} };
    if (typeof container._tabPillCleanup === 'function') {
      container._tabPillCleanup();
    }
    let pill = container.querySelector(':scope > .tab-pill-indicator');
    if (!pill) {
      pill = document.createElement('span');
      pill.className = 'tab-pill-indicator';
      pill.setAttribute('aria-hidden', 'true');
      container.prepend(pill);
    }
    container.classList.add('has-pill');

    let initialized = false;
    let destroyed = false;

    function update(instant = false) {
      if (destroyed) return;
      const active = container.querySelector(activeSelector);
      if (!active || active.offsetWidth === 0 || active.offsetHeight === 0) {
        pill.classList.remove('is-ready');
        return;
      }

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

    let ro = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(() => update(true));
      ro.observe(container);
    }
    const onResize = () => update(true);
    window.addEventListener('resize', onResize, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => update(true));
    }

    const destroy = () => {
      if (destroyed) return;
      destroyed = true;
      if (ro) ro.disconnect();
      window.removeEventListener('resize', onResize);
      if (container._tabPillCleanup === destroy) {
        delete container._tabPillCleanup;
      }
    };
    container._tabPillCleanup = destroy;

    return { update, destroy };
  }

  function triggerEnterAnimation(el, className) {
    if (!el || !className) return;
    if (el._enterCleanupTimer) {
      clearTimeout(el._enterCleanupTimer);
      el._enterCleanupTimer = null;
    }
    el.classList.remove('view-enter', 'card-enter-next', 'card-enter-prev', 'card-enter-fade');
    void el.offsetWidth;
    el.classList.add(className);
    const cleanup = () => {
      el.classList.remove(className);
      if (el._enterCleanupTimer) {
        clearTimeout(el._enterCleanupTimer);
        el._enterCleanupTimer = null;
      }
    };
    el.addEventListener('animationend', cleanup, { once: true });
    el._enterCleanupTimer = setTimeout(cleanup, 260);
  }

  function escapeAttr(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function truncateSafeMath(str, maxLen) {
    const s = String(str || '').trim();
    if (s.length <= maxLen) return s;

    // Track open $ or $$ delimiter state up to maxLen
    let inMath = null; // null | '$' | '$$'
    let openIdx = -1;
    let i = 0;
    while (i < maxLen && i < s.length) {
      if (s[i] === '\\' && i + 1 < s.length && s[i + 1] === '$') {
        i += 2;
        continue;
      }
      if (s[i] === '$') {
        const isDouble = s[i + 1] === '$';
        const delim = isDouble ? '$$' : '$';
        if (!inMath) {
          inMath = delim;
          openIdx = i;
          i += delim.length;
          continue;
        } else if (inMath === delim) {
          inMath = null;
          openIdx = -1;
          i += delim.length;
          continue;
        }
      }
      i++;
    }

    let cut = s.slice(0, maxLen);
    // If cut split a '$$' right down the middle (last char of cut is '$' and next char is '$')
    if (inMath === '$' && openIdx === maxLen - 1 && s[maxLen] === '$') {
      inMath = '$$';
    }

    if (inMath) {
      const searchFrom = Math.max(maxLen, openIdx + inMath.length);
      const closeIdx = s.indexOf(inMath, searchFrom);
      if (closeIdx !== -1 && closeIdx - maxLen <= 35) {
        cut = s.slice(0, closeIdx + inMath.length);
      } else if (openIdx >= 0) {
        cut = s.slice(0, openIdx).trimEnd();
      }
    }
    return cut.trimEnd() + '...';
  }

  // =========================================================================
  // Shared Modal Controller (Focus Trap, Restore, Escape, aria-hidden)
  // =========================================================================
  const openModalStack = [];
  let modalKeydownBound = false;

  function isCoarsePointer() {
    return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  }

  function getModalFocusables(modalEl) {
    return Array.from(modalEl.querySelectorAll(
      'button:not([disabled]):not(.hidden), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    )).filter(el => el.offsetParent !== null);
  }

  function bindGlobalModalKeydown() {
    if (modalKeydownBound) return;
    modalKeydownBound = true;
    document.addEventListener('keydown', e => {
      if (openModalStack.length === 0) return;
      const topEntry = openModalStack[openModalStack.length - 1];
      const modalEl = topEntry && topEntry.modalEl;
      if (!modalEl || !modalEl.classList.contains('open')) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeModal(modalEl);
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getModalFocusables(modalEl);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !modalEl.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !modalEl.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    }, true);
  }

  function openModal(modalEl, options) {
    if (!modalEl) return;
    const opts = options || {};
    bindGlobalModalKeydown();

    const existingIdx = openModalStack.findIndex(item => item.modalEl === modalEl);
    if (existingIdx !== -1) {
      openModalStack.splice(existingIdx, 1);
    }

    const opener = (document.activeElement && document.activeElement !== document.body)
      ? document.activeElement
      : null;

    openModalStack.push({
      modalEl,
      opener,
      onClose: typeof opts.onClose === 'function' ? opts.onClose : null
    });

    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');

    if (!isCoarsePointer() || opts.focusAlways) {
      setTimeout(() => {
        if (!modalEl.classList.contains('open')) return;
        const target = opts.initialFocusEl || getModalFocusables(modalEl)[0];
        if (target && typeof target.focus === 'function') {
          try { target.focus(); } catch (err) { /* ignore */ }
        }
      }, 40);
    }
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    const idx = openModalStack.findIndex(item => item.modalEl === modalEl);
    const entry = idx !== -1 ? openModalStack.splice(idx, 1)[0] : null;

    if (modalEl.contains(document.activeElement)) {
      try { document.activeElement.blur(); } catch (err) { /* ignore */ }
    }

    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');

    if (entry && entry.onClose) {
      try { entry.onClose(); } catch (err) { /* ignore */ }
    }

    if (entry && entry.opener && typeof entry.opener.focus === 'function' && document.contains(entry.opener)) {
      try { entry.opener.focus(); } catch (err) { /* ignore */ }
    }
  }

  function isAnyModalOpen() {
    return Boolean(document.querySelector('.modal-backdrop.open'));
  }

  function confirmDialog(options) {
    const opts = options || {};
    const modalEl = document.getElementById('confirmModal');
    const titleEl = document.getElementById('confirmModalTitle');
    const msgEl = document.getElementById('confirmModalMsg');
    const okBtn = document.getElementById('confirmOkBtn');
    const cancelBtn = document.getElementById('confirmCancelBtn');
    const closeBtn = document.getElementById('closeConfirmBtn');

    if (!modalEl || !msgEl || !okBtn || !cancelBtn) {
      return Promise.resolve(false);
    }

    return new Promise(resolve => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        cleanup();
        closeModal(modalEl);
        resolve(result);
      };

      const onOk = () => finish(true);
      const onCancel = () => finish(false);
      const onBackdrop = (e) => {
        if (e.target === modalEl) finish(false);
      };

      const cleanup = () => {
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        if (closeBtn) closeBtn.removeEventListener('click', onCancel);
        modalEl.removeEventListener('click', onBackdrop);
      };

      if (titleEl) titleEl.textContent = opts.title || 'אישור פעולה';
      msgEl.textContent = opts.message || '';
      okBtn.textContent = opts.confirmLabel || 'אישור';
      cancelBtn.textContent = opts.cancelLabel || 'ביטול';
      okBtn.classList.toggle('is-danger', Boolean(opts.danger));

      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
      if (closeBtn) closeBtn.addEventListener('click', onCancel);
      modalEl.addEventListener('click', onBackdrop);

      openModal(modalEl, {
        initialFocusEl: opts.danger ? cancelBtn : okBtn,
        onClose: () => {
          if (!settled) {
            settled = true;
            cleanup();
            resolve(false);
          }
        }
      });
    });
  }

  function formatDuration(totalSec) {
    const seconds = Math.max(0, Math.floor(totalSec));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    const remainder = seconds % 60;
    const parts = [];
    if (hours) parts.push(hours === 1 ? 'שעה' : `${hours} שעות`);
    if (minutes) parts.push(minutes === 1 ? 'דקה' : `${minutes} דקות`);
    if (remainder || !parts.length) parts.push(remainder === 1 ? 'שנייה' : `${remainder} שניות`);
    const last = parts.pop();
    return parts.length ? `${parts.join(', ')} ו־${last}` : last;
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
    truncateSafeMath,
    formatDuration,
    openModal,
    closeModal,
    isAnyModalOpen,
    confirmDialog
  };
})();
